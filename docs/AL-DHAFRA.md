# Al Dhafra — the local case

Researched 2026-12-12. Numbers for Phase 3, chosen because the judges are
expected to know the region: a local figure lands harder than a national one.

---

## The sentence that does the most work

> "Irrigation is causing salt to build up in the soil, **with no means of
> removing it.**"
> — [The National, on Abu Dhabi soil surveys](https://www.thenationalnews.com/uae/environment/soil-samples-indicate-land-degradation-1.547441)

That is the problem statement, written by someone else. The project's entire
claim is that it *is* a means of removing it — as product rather than waste.

---

## Scale of the problem

| Figure | Value | Confidence | Source |
|---|---|---|---|
| Irrigated land in Abu Dhabi affected by salinity | **more than 80%** | High | [EAD Soil Salinity Management Plan](https://www.ead.gov.ae/-/media/Project/EAD/EAD/Documents/Resources/Soil-Salinity-Management-Plan.pdf) |
| Farmland salinized | **69,348 of 76,858 ha** (≈90%) | High | [Reclamation of Degraded Farms, Abu Dhabi](https://www.salineagrimap.com/projects/reclamation-of-degraded-agricultural-farms-in-abu-dhabi-emirate) |
| Farms **abandoned** because of salinity | **6,000+** (one source says close to 10,000) | Medium–High | same |
| Farms near Al Ain with salinity problems | ~90% | High | [The National](https://www.thenationalnews.com/uae/environment/soil-samples-indicate-land-degradation-1.547441) |
| Farms whose well water is **> 8,000 ppm** | **68%** | High | same |
| Agriculture share of Abu Dhabi groundwater use | **84%** | High | [Fanack Water](https://water.fanack.com/managed-aquifer-recharge-mena/) |

**6,000 abandoned farms is the strongest number on this page.** It is a
completed loss, locally, caused by exactly the mechanism this project
interrupts.

Note the 68% figure: most farms already sit **above** the model's default
5,000 ppm. The simulator's range (2,000–16,000 ppm) covers the real spread.

---

## Scale of the opportunity in Al Dhafra

| Figure | Value | Confidence | Source |
|---|---|---|---|
| Farms along the Mirfa–Liwa route, Al Dhafra | **~8,000** | Medium–High | [Fanack Water](https://water.fanack.com/managed-aquifer-recharge-mena/) |
| Farms pumping saline groundwater and desalinating with **small RO units** | "many" — practice is widespread | High | same |
| Liwa Strategic Water Reserve, stored desalinated water | 26 million m³, ~315 recovery wells | High | same |
| Mirfa–Liwa water transmission scheme | ~$775 m, retendered | High | [GEISD](https://www.geisd.com/en/news/abudhabi-mirfa-liwa-dbo-retender-2026) |

**Use 8,000, not 1,200.** The README currently says "about 1,200 small farms in
Abu Dhabi run desalination units". The Al Dhafra figure is both larger and
local to the audience. The 1,200 may refer to a narrower count — worth keeping
both and being precise about which is which, rather than quietly swapping.

The Liwa Strategic Water Reserve is useful context for a different reason: the
emirate already stores desalinated water *under Liwa*. Water infrastructure at
scale is normal here. This project is not asking anyone to imagine something
exotic.

---

## What is still missing

- **Brine volume per farm.** No source found for litres of reject brine per RO
  unit per day in Al Dhafra. Without it we cannot state a regional total.
  Best available substitute: reject is ~3.3× feed concentration at 70%
  recovery (see MODEL-DATA.md §2), so brine volume ≈ 30% of water pumped.
- **A photograph.** Needed: an Al Dhafra / Liwa farm, salt-crusted soil, or a
  farm RO unit. Mariam to supply — see below.

---

## Suggested Phase 3 framing

Three beats, roughly 60–90 seconds:

1. **Here** — Al Dhafra, 8,000 farms, 84% of groundwater goes to agriculture.
2. **The loss** — 90% of farmland salinized, 6,000 farms already abandoned,
   "no means of removing it".
3. **The scale-up** — one farm earns X AED/day; the simulator's farm-count
   slider already runs to 20. Show what the loop does across a cluster.

Beat 3 is the one the site can already demonstrate live, since farm count is a
control the audience watches move.
