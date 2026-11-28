/**
 * BinPulse — Quantitative Waste Audit, Contamination Risk & EPA WARM Carbon Telemetry Engine.
 * Explicitly measures:
 *  - Total mass audited (kg)
 *  - True Diversion Rate (%) vs Nominal Bin Rate
 *  - Curbside Recycling Contamination Rate (%) & MRF Load Rejection Risk (>15% threshold)
 *  - Avoided CO2e emissions (kg CO2e) via EPA WARM v16 factors
 *  - Avoided municipal landfill tipping fees ($65/ton standard US average) & MRF rejection surcharges ($120/load)
 */

import { WASTE_CATALOG } from "./warm-db.js";

const TIPPING_FEE_PER_KG = 0.072; // ~$65 / metric ton municipal landfill tipping fee
const MRF_CONTAMINATION_THRESHOLD_PCT = 15.0;

export const AUDIT_SCENARIOS = {
  campus_dining: {
    id: "campus_dining",
    name: "University Dining Hall — Evening Shift Audit",
    facility: "West Commons Student Dining (1,400 meals/day)",
    tippingNote: "Demonstrates wish-cycling contamination pushing curbside recycling over the 15% MRF rejection threshold.",
    entries: [
      { itemId: "aluminum_can", qty: 85, actualBin: "recycle" },
      { itemId: "pet_bottle", qty: 60, actualBin: "recycle" },
      { itemId: "corrugated_cardboard", qty: 18, actualBin: "recycle" },
      { itemId: "greasy_pizza_box", qty: 14, actualBin: "recycle" },
      { itemId: "plastic_grocery_bag", qty: 26, actualBin: "recycle" },
      { itemId: "coffee_cup_paper", qty: 42, actualBin: "recycle" },
      { itemId: "compostable_pla_cup", qty: 35, actualBin: "recycle" },
      { itemId: "food_scraps", qty: 24, actualBin: "compost" },
      { itemId: "styrofoam_clamshell", qty: 16, actualBin: "landfill" }
    ]
  },
  office_floor: {
    id: "office_floor",
    name: "Tech Office Floor — Weekly Waste Bin Audit",
    facility: "Engineering Wing (120 seats · 5-day sprint)",
    tippingNote: "Exposes hidden lithium battery fire hazards and foil snack bags mixed into office paper recycling.",
    entries: [
      { itemId: "office_paper", qty: 22, actualBin: "recycle" },
      { itemId: "aluminum_can", qty: 110, actualBin: "recycle" },
      { itemId: "corrugated_cardboard", qty: 12, actualBin: "recycle" },
      { itemId: "coffee_cup_paper", qty: 65, actualBin: "recycle" },
      { itemId: "chip_bag_foil", qty: 38, actualBin: "recycle" },
      { itemId: "lithium_battery", qty: 4, actualBin: "recycle" },
      { itemId: "laptop_charger_cables", qty: 6, actualBin: "landfill" },
      { itemId: "food_scraps", qty: 15, actualBin: "landfill" }
    ]
  },
  apartment_room: {
    id: "apartment_room",
    name: "Student Apartment Complex — Recycling Room",
    facility: "180-Unit Residence Hall Recycling Bay",
    tippingNote: "High plastic-film & textile tangler contamination causing recurring $120 hauler contamination fines.",
    entries: [
      { itemId: "corrugated_cardboard", qty: 40, actualBin: "recycle" },
      { itemId: "glass_bottle", qty: 28, actualBin: "recycle" },
      { itemId: "hdpe_jug", qty: 18, actualBin: "recycle" },
      { itemId: "steel_tin_can", qty: 25, actualBin: "recycle" },
      { itemId: "plastic_grocery_bag", qty: 55, actualBin: "recycle" },
      { itemId: "textile_cotton_shirt", qty: 9, actualBin: "recycle" },
      { itemId: "greasy_pizza_box", qty: 20, actualBin: "recycle" },
      { itemId: "lithium_battery", qty: 3, actualBin: "landfill" }
    ]
  }
};

export function findCatalogItem(itemId) {
  return WASTE_CATALOG.find((x) => x.id === itemId) || null;
}

/**
 * Evaluate a full waste audit ledger quantitatively.
 */
export function evaluateWasteAudit(entries) {
  let totalMassKg = 0;
  let totalItems = 0;
  let curbsideMassKg = 0;
  let curbsideContamMassKg = 0;
  let curbsideContamItems = 0;
  let correctlyDivertedMassKg = 0;
  let co2AvoidedKg = 0;
  let potentialExtraCo2Kg = 0;
  let fireHazards = 0;

  const streamMass = { recycle: 0, compost: 0, dropoff: 0, ewaste: 0, landfill: 0 };
  const contaminationIssues = [];

  const enriched = (entries || []).map((entry, idx) => {
    const item = findCatalogItem(entry.itemId);
    if (!item) return null;
    const qty = Math.max(1, Number(entry.qty) || 1);
    const massKg = Number((item.avgKg * qty).toFixed(3));
    const isCorrectBin = entry.actualBin === item.bin;

    totalMassKg += massKg;
    totalItems += qty;
    streamMass[entry.actualBin] = (streamMass[entry.actualBin] || 0) + massKg;

    if (entry.actualBin === "recycle") {
      curbsideMassKg += massKg;
      if (!isCorrectBin) {
        curbsideContamMassKg += massKg;
        curbsideContamItems += qty;
      }
    }

    if (item.bin === "ewaste" && entry.actualBin !== "ewaste") {
      fireHazards += qty;
    }

    const itemCo2 = Number((massKg * item.co2PerKg).toFixed(2));
    if (isCorrectBin && item.bin !== "landfill") {
      correctlyDivertedMassKg += massKg;
      co2AvoidedKg += itemCo2;
    } else if (!isCorrectBin && item.bin !== "landfill") {
      potentialExtraCo2Kg += itemCo2;
    }

    if (!isCorrectBin) {
      contaminationIssues.push({
        entryIndex: idx,
        itemId: item.id,
        itemName: item.name,
        qty,
        massKg,
        placedIn: entry.actualBin,
        correctBin: item.bin,
        severity: item.bin === "ewaste" ? "HAZARD" : entry.actualBin === "recycle" ? "CONTAMINANT" : "MISSED_DIVERSION",
        reason: item.trapWarning || `Belongs in ${item.bin} instead of ${entry.actualBin}.`,
        recoverableCo2Kg: itemCo2
      });
    }

    return {
      idx,
      item,
      qty,
      massKg,
      actualBin: entry.actualBin,
      correctBin: item.bin,
      isCorrectBin,
      co2Kg: itemCo2
    };
  }).filter(Boolean);

  const contaminationRatePct = curbsideMassKg > 0
    ? Number(((curbsideContamMassKg / curbsideMassKg) * 100).toFixed(1))
    : 0;

  // If curbside recycling contamination exceeds 15%, MRFs reject the entire load to landfill!
  const mrfLoadRejected = contaminationRatePct > MRF_CONTAMINATION_THRESHOLD_PCT || fireHazards > 0;
  const effectiveDivertedKg = mrfLoadRejected
    ? Math.max(0, correctlyDivertedMassKg - (curbsideMassKg - curbsideContamMassKg))
    : correctlyDivertedMassKg;

  const effectiveCo2AvoidedKg = mrfLoadRejected
    ? Number((co2AvoidedKg * 0.25).toFixed(2))
    : Number(co2AvoidedKg.toFixed(2));

  const diversionRatePct = totalMassKg > 0
    ? Number(((effectiveDivertedKg / totalMassKg) * 100).toFixed(1))
    : 0;

  const weeklyTippingSavingsUsd = Number((effectiveDivertedKg * TIPPING_FEE_PER_KG).toFixed(2));
  const annualCo2MetricTons = Number(((effectiveCo2AvoidedKg * 52) / 1000).toFixed(2));
  const annualSavingsUsd = Number((weeklyTippingSavingsUsd * 52 + (mrfLoadRejected ? 0 : 120 * 12)).toFixed(0));

  contaminationIssues.sort((a, b) => {
    const rank = { HAZARD: 0, CONTAMINANT: 1, MISSED_DIVERSION: 2 };
    return (rank[a.severity] ?? 9) - (rank[b.severity] ?? 9);
  });

  return {
    auditedAt: new Date().toISOString(),
    totalItems,
    totalMassKg: Number(totalMassKg.toFixed(2)),
    curbsideMassKg: Number(curbsideMassKg.toFixed(2)),
    contaminationRatePct,
    curbsideContamItems,
    mrfLoadRejected,
    fireHazards,
    diversionRatePct,
    effectiveDivertedKg: Number(effectiveDivertedKg.toFixed(2)),
    co2AvoidedKg: effectiveCo2AvoidedKg,
    potentialExtraCo2Kg: Number((potentialExtraCo2Kg + (mrfLoadRejected ? co2AvoidedKg * 0.75 : 0)).toFixed(2)),
    annualCo2MetricTons,
    annualSavingsUsd,
    streamMass: Object.fromEntries(Object.entries(streamMass).map(([k, v]) => [k, Number(v.toFixed(2))])),
    entries: enriched,
    issues: contaminationIssues
  };
}

/**
 * Auto-remediate every mis-sorted item into its correct circular stream to measure exact delta.
 */
export function remediateAudit(entries) {
  return (entries || []).map((e) => {
    const item = findCatalogItem(e.itemId);
    return item ? { ...e, actualBin: item.bin } : { ...e };
  });
}

/**
 * Generate a downloadable CSV measurement log for campus/facility sustainability teams.
 */
export function buildAuditCsv(audit, facilityName = "Facility") {
  const header = "facility,item_name,quantity,mass_kg,placed_bin,correct_bin,status,co2e_kg_epa_warm,epa_source";
  const rows = audit.entries.map((e) =>
    [
      `"${facilityName.replace(/"/g, '""')}"`,
      `"${e.item.name.replace(/"/g, '""')}"`,
      e.qty,
      e.massKg,
      e.actualBin,
      e.correctBin,
      e.isCorrectBin ? "CORRECT" : "MIS_SORTED",
      e.co2Kg,
      `"${e.item.epaRef}"`
    ].join(",")
  );
  return [header, ...rows].join("\n");
}
