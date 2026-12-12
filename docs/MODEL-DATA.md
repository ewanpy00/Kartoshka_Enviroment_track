# Model Data & Sources

Every number the simulator runs on, with where it came from and how much to
trust it. Anything marked **UNSOURCED** is currently invented and should not be
quoted in a pitch until it is replaced.

Researched 2026-12-11.

**EC → TDS conversion used throughout:** `TDS (mg/L) ≈ EC (dS/m) × 640`. This is
the standard agronomic approximation and is only accurate to about ±15%; it
drifts higher (×800) in very saline water. Where a source gave EC, both are shown.

---

## 1. The headline finding

**The salinity scale in `constants.js` is wrong by one to two orders of
magnitude, and the stage multipliers do not describe how brine actually
concentrates.**

| Stage | Real operating window | App models | Off by |
|---|---|---|---|
| Brackish well water | 2,000–8,000 ppm | 400–2,500 ppm | ~3× low |
| Date palms | damage above ~2,560 ppm | receives well water | — |
| Salicornia | **12,800–19,200 ppm** optimum | ≤3,250 ppm | ~5× low |
| Brine shrimp (Artemia) | **70,000–100,000 ppm** | ≤4,000 ppm | **~25× low** |
| Solar salt pans | **~260,000 ppm** (25°Bé) | ≤5,000 ppm | **~50× low** |

The model concentrates brine with fixed multipliers (×1.1 → ×2.0). Real
concentration is driven by *evaporation removing water*, which over a full
cascade is more like **×30–100**, not ×2. The current chain cannot physically
reach the salinity at which Artemia live or salt crystallises.

This is the reason the revenue slider does nothing: the whole range sits inside
a band where, biologically, almost nothing changes.

---

## 2. Water source

| Parameter | Value | Confidence | Source |
|---|---|---|---|
| Abu Dhabi groundwater, fresh / brackish / saline split | 3% / 18% / 79% | High | [EPIC UAE](https://epicuae.org/papers/desalinated-state.pdf) |
| Farm-zone groundwater TDS | 2,000–8,000 ppm | Medium–High | [Mazraty UAE](https://mazratyuae.com/en/blog/farm-water-treatment-filtration-uae) |
| Eastern Abu Dhabi district TDS | 3,990–16,100 ppm | High | [Groundwater Quality, Eastern District](https://www.academia.edu/113473387/Evaluation_of_Groundwater_Quality_in_the_Eastern_District_of_Abu_Dhabi_Emirate_UAE) |
| Brackish classification | 1,501–10,000 mg/L | High | standard (Freeze & Cherry) |
| RO reject concentration factor | ~3.3× feed at 70% recovery | High | mass balance; confirmed in UAE BWRO studies |

**Implication:** a farm on 5,000 ppm well water produces reject brine at roughly
**16,500 ppm** — which lands squarely in Salicornia's optimum band. That is the
real feedstock for stage 2, and it is the number the simulator should start from.

---

## 3. Date palms (stage 1)

| Parameter | Value | Confidence | Source |
|---|---|---|---|
| Yield threshold | **4 dS/m** (≈2,560 ppm) | High | [Salinity problems in date palm production](https://www.academia.edu/17264919/Salinity_problems_and_their_management_in_date_palm_production) |
| Yield loss above threshold | **3.6% per dS/m** | High | same |
| 50% yield loss | 10–12 dS/m (6,400–7,700 ppm), cultivar dependent | High | [Long-term assessment, 18 varieties](https://www.sciencedirect.com/science/article/abs/pii/S037837742200230X) |
| Tolerant cultivars | Lulu, Barhi (50% loss at 12 dS/m) | High | same |
| Sensitive cultivars | Khisab, Sukkari, Jabri, Shahla (50% loss at 10 dS/m) | High | same |
| Commercially impractical | 8–12 dS/m sustained | High | same |

**This gives a real dose-response curve**, which is exactly what the model needs:

```
relativeYield = 1 − 0.036 × max(0, EC_dS − 4)
```

It also means the control rule is backwards in an important way: palms should get
the *freshest* water available, and the existing threshold of 500 ppm is far more
conservative than the agronomy requires — palms tolerate up to ~2,560 ppm before
any loss at all.

---

## 4. Salicornia (stage 2)

| Parameter | Value | Confidence | Source |
|---|---|---|---|
| Optimum salinity | **20–30 dS/m** (12,800–19,200 ppm) | High | [Salicornia under wastewater irrigation (review)](https://www.mdpi.com/2071-1050/18/14/7417) |
| Biomass vs suboptimal/supraoptimal | **2× higher** at optimum than at ~10 dS/m or >50 dS/m | High | same |
| Declines below | ~10 dS/m (osmotic regulation) | High | same |
| Declines above | >50 dS/m (32,000 ppm) | High | same |
| Fresh shoot yield, aquaculture effluent, UAE | **23.7 t/ha** | High | [ICBA](https://www.biosaline.org/news/2018-05-10-6466) |
| Green biomass, ICBA-10, UAE field | 10.9 kg/m² | High | [Germplasm evaluation, Egypt & UAE](https://doi.org/10.3390/plants11192653) |
| Seed yield | 3 t/ha (aquaculture water) | High | ICBA |
| Oil content | up to 38% | Medium | ICBA |

**Note the ICBA result is the project's own thesis already proven:** the best
Salicornia yields came from *aquaculture effluent*, not plain seawater. That is
the strongest external evidence the integrated loop works.

---

## 5. Brine shrimp / Artemia (stage 3)

| Parameter | Value | Confidence | Source |
|---|---|---|---|
| Optimum pond salinity | **80–100 g/L** (80,000–100,000 ppm) | High | [FAO Artemia manual](https://users.ugent.be/~psorgelo/A4BreportClosingMayJune2024/FAO%20Artemia%20Manual%202024.pdf) |
| Practical minimum | 70 g/L | High | same |
| Predator exclusion | >80–90 g/L | High | same |
| Lethal | >250 g/L | High | same |
| Cyst yield | ~50 kg raw cysts/ha/season | Medium | [Artemia pond culture, Bangladesh](https://users.ugent.be/~psorgelo/A4B_report_Sorgeloos_JanMay2023/A4B%20article%20WA%202023%20.pdf) |
| Feeder pond for algae | 20–35 g/L green water required | High | FAO manual |

**Two things the current model misses entirely:**

1. Artemia need **70–100 g/L**. The simulator's maximum brine is 4 g/L. There is
   no salinity setting at which this stage is biologically possible.
2. Artemia ponds need a **separate low-salinity algae feeder pond** (20–35 g/L).
   The loop as drawn has no such stage, and it is not optional — it is where the
   shrimp's food comes from.

---

## 6. Solar salt (stage 4)

| Parameter | Value | Confidence | Source |
|---|---|---|---|
| Halite crystallisation begins | **25°Bé** (SG 1.21, ~260,000 ppm) | High | [Halite crystallization, Sfax salterns](https://pmc.ncbi.nlm.nih.gov/articles/PMC13712413) |
| Crystallisation continues to | 27°Bé | High | same |
| Pure halite dominates above | 300‰ (300,000 ppm) | High | same |
| Gypsum/carbonate drop out first | before halite | High | same |
| Harvest must stop before | Mg salts contaminate | High | same |

**Implication for product quality:** salt purity depends on *stopping* at the
right density, not just evaporating. A model that reports "kg of salt" without a
density window overstates saleable yield.

---

## 7. Prices — the weakest area

| Parameter | App value | Researched | Confidence | Source |
|---|---|---|---|---|
| Salicornia | 5 AED/kg | **120 AED/kg retail UAE** (imported, Netherlands) | Low for farmgate | [FreshLeaf UAE](https://freshleafuae.com/sea-asparagus-netherlands-per-kg/), [Gulf Fruits](https://gulffruits.com/products/sea-asparagus-netherlands-holland) |
| Brine shrimp | 25 AED/kg | not found for UAE | **UNSOURCED** | — |
| Solar salt | 2 AED/kg | not found for UAE | **UNSOURCED** | — |

**The Salicornia price gap is the single biggest economic question in the
project.** Retail imported sea asparagus sells at ~120 AED/kg in the UAE; the
model assumes 5 AED/kg. Those describe two completely different businesses:

- **As animal feed** (what the README says) — low value, ~5 AED/kg is plausible,
  and the economics depend on volume.
- **As a food vegetable** — the UAE already *imports* this from the Netherlands
  at 120 AED/kg retail. Local production displacing an import at that price is a
  far stronger case.

Farmgate is typically 15–40% of retail, so food-grade local Salicornia might
realistically fetch **20–50 AED/kg** — still 4–10× the model's assumption. This
needs a real quote from a UAE buyer before it goes in a pitch.

---

## 8. Still unsourced

These remain invented and are flagged in the code as such:

- **All per-farm daily yields** (10 kg Salicornia, 2 kg shrimp, 5 kg salt per
  farm per day) — no basis found; should be derived from the t/ha figures above
  plus an actual plot area.
- **Soil salt removal: 50 kg/farm/day** — no source; depends on leaching
  fraction, soil type and irrigation volume.
- **Every cost.** No capex, opex, energy, labour, or water cost has been
  researched or modelled. Revenue figures are gross product value, not profit.
- **Shrimp and salt prices.**
- **Plot areas** for each stage — needed to convert yields per hectare into
  yields per farm.

---

## 9. What this means for the model

1. **Rescale salinity** to 2,000–300,000 ppm (log scale, since it spans two
   orders of magnitude).
2. **Replace fixed multipliers with an evaporation model** — concentration
   factor = volume in / volume out, driven by the sun-hours input that already
   exists.
3. **Add dose-response curves** for palms (linear above threshold), Salicornia
   (peaked at 20–30 dS/m), Artemia (window 70–100 g/L, lethal above 250), salt
   (step at 25°Bé).
4. **Add the algae feeder pond** or acknowledge the loop is incomplete.
5. **Resolve the Salicornia price question** — it changes the business case more
   than anything else on this page.
