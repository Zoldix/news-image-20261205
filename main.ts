// main.ts — validator dan penyalin entry.png (news-image-20261205).
//
// Membaca entry.png yang berada satu folder dengan file ini, memeriksa
// semua gerbang di bawah, lalu menyalinnya ke <outDir>/entry.png.
// outDir diambil dari environment variable MAKEFUN_OUTPUT_DIR, atau
// "/output" bila variabel itu tidak diset. Direktori output dibuat
// bila belum ada.
//
// Gerbang penolakan (satu saja gagal -> pesan ke stderr, exit 1,
// tanpa file output ditulis):
//   1. ukuran file paling banyak 1.048.576 byte;
//   2. signature PNG 8 byte yang benar, diikuti chunk IHDR (panjang
//      13 byte) sebagai chunk pertama, dengan lebar dan tinggi
//      masing-masing 1..1024 piksel;
//   3. seluruh chunk muat di dalam file, chunk terakhir adalah IEND
//      dengan CRC yang benar, dan tidak ada byte tersisa setelah IEND.
//
// Bila semua gerbang lolos, satu baris dicetak ke stdout:
//   <path tujuan> <ukuran byte> <LEBARxTINGGI> <sha256 hex>
//
// Node 22+, standard library saja, tanpa network.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BATAS_BYTE = 1_048_576;
const BATAS_DIMENSI = 1024;

// Delapan byte pembuka setiap file PNG.
const TANDA_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

// CRC-32 (IEEE) dari empat byte ASCII "IEND": nilai baku chunk IEND.
const CRC_IEND_BAKU = 0xae426082;

// Tabel CRC-32, dibangun sekali saat modul dimuat.
const TABEL_CRC: number[] = (() => {
  const tabel: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tabel.push(c >>> 0);
  }
  return tabel;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (const b of buf) {
    crc = TABEL_CRC[(crc ^ b) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Menolak entri: alasan spesifik ke stderr, lalu berhenti dengan kode 1.
function tolak(alasan: string): never {
  console.error(`entry.png ditolak: ${alasan}`);
  process.exit(1);
}

function bacaEntri(jalur: string): Buffer {
  try {
    return readFileSync(jalur);
  } catch {
    tolak(`tidak bisa membaca ${jalur}`);
  }
}

function periksaPng(data: Buffer): { lebar: number; tinggi: number } {
  // Gerbang 1: ukuran.
  if (data.length > BATAS_BYTE) {
    tolak(
      `ukuran berlebih: ${data.length} byte melebihi batas ${BATAS_BYTE} byte`,
    );
  }

  // Gerbang 2a: signature.
  if (data.length < TANDA_PNG.length || !data.subarray(0, 8).equals(TANDA_PNG)) {
    tolak("signature PNG salah (8 byte pembuka bukan signature PNG)");
  }

  // Gerbang 2b + 3: telusuri semua chunk dari offset 8 sampai akhir.
  let pos = TANDA_PNG.length;
  let chunkPertama = true;
  let lebar = 0;
  let tinggi = 0;

  while (pos < data.length) {
    // Header chunk butuh 8 byte (panjang 4 byte + tipe 4 byte).
    if (pos + 8 > data.length) {
      tolak("chunk terpotong: header chunk melewati akhir file");
    }
    const panjang = data.readUInt32BE(pos);
    const tipe = data.toString("ascii", pos + 4, pos + 8);
    const awalIsi = pos + 8;
    const akhirIsi = awalIsi + panjang;
    const akhirChunk = akhirIsi + 4; // +4 byte CRC

    // Gerbang 3a: chunk harus muat sepenuhnya di dalam file.
    if (akhirChunk > data.length) {
      tolak(`chunk ${tipe} melewati akhir file (panjang ${panjang} byte)`);
    }

    if (chunkPertama) {
      // Gerbang 2b: chunk pertama wajib IHDR sepanjang 13 byte.
      if (tipe !== "IHDR" || panjang !== 13) {
        tolak(
          "tanpa IHDR sebagai chunk pertama " +
            `(chunk pertama adalah ${tipe} sepanjang ${panjang} byte, ` +
            "seharusnya IHDR 13 byte)",
        );
      }
      lebar = data.readUInt32BE(awalIsi);
      tinggi = data.readUInt32BE(awalIsi + 4);
      if (
        lebar < 1 ||
        lebar > BATAS_DIMENSI ||
        tinggi < 1 ||
        tinggi > BATAS_DIMENSI
      ) {
        tolak(
          `dimensi ${lebar}x${tinggi} di luar batas 1..${BATAS_DIMENSI} piksel`,
        );
      }
      chunkPertama = false;
    }

    if (tipe === "IEND") {
      // Gerbang 3b: IEND harus kosong dan CRC-nya harus benar.
      if (panjang !== 0) {
        tolak(`chunk IEND harus kosong, panjangnya ${panjang} byte`);
      }
      const crcTersimpan = data.readUInt32BE(akhirIsi);
      const crcHitung = crc32(data.subarray(pos + 4, akhirIsi));
      if (crcTersimpan !== CRC_IEND_BAKU || crcTersimpan !== crcHitung) {
        tolak(
          "CRC IEND salah " +
            `(tersimpan 0x${crcTersimpan.toString(16).padStart(8, "0")}, ` +
            `seharusnya 0x${CRC_IEND_BAKU.toString(16)})`,
        );
      }
      // Gerbang 3c: tidak boleh ada byte tersisa setelah IEND.
      if (akhirChunk !== data.length) {
        tolak(
          `byte tersisa setelah IEND: ${data.length - akhirChunk} byte`,
        );
      }
      return { lebar, tinggi };
    }

    pos = akhirChunk;
  }

  // Perulangan habis tanpa menemukan IEND.
  if (chunkPertama) {
    tolak("tanpa IHDR (file hanya berisi signature PNG)");
  }
  tolak("tanpa IEND (chunk terakhir bukan IEND)");
}

function main(): void {
  const folder = dirname(fileURLToPath(import.meta.url));
  const sumber = join(folder, "entry.png");

  const data = bacaEntri(sumber);
  const { lebar, tinggi } = periksaPng(data);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const tujuan = join(outDir, "entry.png");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(tujuan, data);

  const sha = createHash("sha256").update(data).digest("hex");
  console.log(`${tujuan} ${data.length} ${lebar}x${tinggi} ${sha}`);
}

try {
  main();
} catch (err) {
  const pesan = err instanceof Error ? err.message : String(err);
  console.error(`entry.png ditolak: kesalahan tak terduga (${pesan})`);
  process.exit(1);
}
