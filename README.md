# Saturday 5 December 2026: 38 stories, 7 regions

[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/Zoldix/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/Zoldix/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

Entry for the [make.fun](https://make.fun/bounty/news-image-20261205)
`news-image-20261205` bounty: sum up 5 December 2026's world news in
one image. The entry is a program (`main.ts`, Node 22, standard
library only, no network) that writes the image to `/output/entry.png`.

## The image

A one-day newspaper front page, 1024x1024, 38 stories across
7 regions and 11 topics:

- **Leads** — Russia strikes Kyiv, Kaniv dam (12 killed across
  Ukraine; 2 of them in Kyiv) · Reko Diq siege ends, 8 dead
  (3 of them foreigners; ~950 rescued) · Bitcoin crashes 13.8%
  (falls to $41,400; lowest since Jan 2024).
- **Cards 4–31** — Hasan executed by firing squad, Gaza rains flood
  11,130 tents, Houthis threaten Riyadh towers, Hezbollah vows
  endless protest, IRGC claims US drone boat seized, Gambia votes
  for president, Ebola cases pass 12,515, Chelsea thrash Liverpool
  3-0, Man Utd end winless run, Barca beat Celta 4-1, Gaia maps
  2.8 billion objects, China samples asteroid, Sixers win WBBL
  title, Kopylov beats Adesanya, Waltz named press secretary,
  Trump renames forest John Wayne, Singapore-Malaysia chip pact,
  Machado convoy attacked, Costa Rica passes $27.9B budget, Ceuta
  report names 62 agents, Rome marches for Palestine, Hawks reach
  NBA Cup semis, Spurs reach NBA Cup semis, Doha: Iran offers
  interim deal, Guterres: Hormuz deal possible, Al-Sharaa: 3M
  refugees returned, Plateau toll rises to 62, Villa rally to
  draw 3-3.
- **More stories 32–38** — Hakimi vote margin 307, Japan reach
  table tennis final, Leeds beat Ipswich 2-1, Hull end Bournemouth
  run, wildfire smoke hits Bogota, Brazil pauses glyphosate,
  Rallycross World Cup opens.
- **Date check** — six 4 Dec UTC items, each dated in its own text.
- **Timeline** — five UTC times; **Upcoming** — Abu Dhabi GP
  6 Dec 13:00 UTC, G20 Miami Dec 14-15.

## Verification

- Every story happened or was first reported on 5 December 2026
  (UTC); the six Date Check items are 4 December 2026. Sources are
  major outlets (AP, Reuters, CNN, WSJ, BBC, ESA, CNSA); labels
  are OFFICIAL (an authority's own record), CONFIRMED
  (2+ outlets), REPORTED (1 outlet) or CLAIM
  (one side, unverified). Derived numbers were recalculated; see
  `work/research.md` in the build folder for sources and arithmetic.
- One number, one place: Bitcoin appears as a single Reuters
  snapshot ($41,400, -13.8% at 13:05 GMT); the Numbers band carries
  secondary figures only, each appearing nowhere else in the entry.
- The renderer enforces the layout: 38 stories, font floor 12px,
  no text overflow, image 1024x1024 and under 1 MiB.
