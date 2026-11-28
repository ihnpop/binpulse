# BinPulse

> **Circular Waste Diversion, MRF Contamination & U.S. EPA WARM v16 Carbon Telemetry Engine**  
> Built for **Arbiter Hacks V1 — Rethinking Waste Theme Track**

[![Live App](https://img.shields.io/badge/Live_Demo-GitHub_Pages-2F6F4E?style=flat-square)](https://ihnpop.github.io/binpulse/)
[![Video Demo](https://img.shields.io/badge/YouTube-Demo_Video-DC2626?style=flat-square)](https://youtu.be/gp8FsOTEQG4)
[![License](https://img.shields.io/badge/License-MIT-1D4ED8?style=flat-square)](./LICENSE)

![BinPulse Cover](./docs/cover.png)

---

## The Specific Waste Problem & How We Measure It
Across U.S. campuses, offices, and apartment buildings, **over 25% of single-stream recycling loads are rejected to landfills** because of *"wish-cycling"* contamination—plastic film bags jamming Material Recovery Facility (MRF) rotating screens, grease-soaked pizza boxes spoiling paper pulp, PE-lined coffee cups, compostable PLA cups contaminating PET plastic resin, and lithium batteries causing garbage-truck and MRF fires.

**BinPulse** makes everyday waste sorting and facility-level contamination **quantitatively measurable**, right inside the browser with zero server dependencies:
1. **Curbside Contamination Rate (%) & MRF Rejection Verdict:** Measures contaminated mass inside the curbside recycling stream against the industry **15% single-stream contamination rejection threshold** plus a **zero-tolerance lithium-battery fire hazard exclusion**.
2. **Avoided Carbon Emissions (`kg CO₂e`):** Computes exact avoided greenhouse gas emissions using **U.S. EPA Waste Reduction Model (WARM v16)** net emission factors (e.g., Aluminum Cans `9.13 kg CO₂e/kg`, Corrugated Cardboard `3.14 kg CO₂e/kg`, Office Paper `2.86 kg CO₂e/kg`, PET `#1` `1.04 kg CO₂e/kg`, Composted Food Scraps `0.65 kg CO₂e/kg`, E-Waste `3.95–4.80 kg CO₂e/kg`).
3. **True Diversion Rate (%) & Annual Tipping-Fee Savings (`$/yr`):** Penalizes rejected MRF loads realistically until contaminants are removed from the recycling stream, then quantifies annualized landfill tipping-fee and contamination-fine savings.
4. **One-Click Clean-Sort Remediation Simulator:** Demonstrates the exact measurable delta across three real facility waste audits (**University Dining Hall**, **Tech Office Floor**, and **Residence Recycling Bay**)—for example dropping dining-hall contamination from `35.6% → 0%`, lifting True Diversion from `41.1% → 96.2%`, and quadrupling avoided carbon from `11.61 kg → 49.91 kg CO₂e` per audit (`$45/yr → $1,545/yr` saved).
5. **Instant Material Classifier & CSV Audit Export:** Fuzzy-matches 18 high-impact household/campus items with MRF trap warnings and exports timestamped CSV audit logs for facility managers.

## Architecture
- `index.html` & `styles/main.css` — Tactile light/dark industrial telemetry workbench (zero frameworks, zero external runtime APIs).
- `js/warm-db.js` — 18-material U.S. EPA WARM v16 catalog, stream routing rules, MRF tangler/fire-hazard flags, and fuzzy `classifyWasteItem()`.
- `js/audit-engine.js` — Pure deterministic MRF inspection, diversion & CO₂e accounting, clean-sort remediation simulator, and CSV audit generator.
- `js/app.js` — Interactive ledger re-sorting, instant item classifier, stream mass chart, and dark/light theme persistence.
- `tests/binpulse.test.mjs` — Automated `node:test` verification suite (5/5 passing).

## Run Locally & Test
```bash
node --test tests/binpulse.test.mjs
python -m http.server 8098
```
