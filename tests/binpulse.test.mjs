import test from "node:test";
import assert from "node:assert/strict";

import { classifyWasteItem, WASTE_CATALOG } from "../js/warm-db.js";
import { AUDIT_SCENARIOS, buildAuditCsv, evaluateWasteAudit, remediateAudit } from "../js/audit-engine.js";

test("1. Waste classifier catches top MRF contamination traps accurately", () => {
  assert.equal(classifyWasteItem("greasy pizza box")[0].bin, "compost");
  assert.equal(classifyWasteItem("plastic bag")[0].bin, "dropoff");
  assert.equal(classifyWasteItem("lithium battery")[0].bin, "ewaste");
  assert.equal(classifyWasteItem("soda can")[0].bin, "recycle");
  assert.equal(classifyWasteItem("starbucks cup")[0].bin, "landfill");
  assert.ok(WASTE_CATALOG.length >= 18);
});

test("2. Campus Dining raw audit triggers MRF rejection (>15% contamination)", () => {
  const audit = evaluateWasteAudit(AUDIT_SCENARIOS.campus_dining.entries);
  assert.equal(audit.mrfLoadRejected, true);
  assert.ok(audit.contaminationRatePct > 15);
  assert.ok(audit.issues.length >= 4);
});

test("3. Office Floor raw audit detects lithium battery fire hazard in recycling", () => {
  const audit = evaluateWasteAudit(AUDIT_SCENARIOS.office_floor.entries);
  assert.equal(audit.mrfLoadRejected, true);
  assert.ok(audit.fireHazards >= 4);
  assert.equal(audit.issues[0].severity, "HAZARD");
});

test("4. Auto-remediation drops contamination to 0% and flips MRF verdict to ACCEPTED with higher CO2e", () => {
  const before = evaluateWasteAudit(AUDIT_SCENARIOS.campus_dining.entries);
  const fixedEntries = remediateAudit(AUDIT_SCENARIOS.campus_dining.entries);
  const after = evaluateWasteAudit(fixedEntries);

  assert.equal(after.contaminationRatePct, 0);
  assert.equal(after.mrfLoadRejected, false);
  assert.equal(after.issues.length, 0);
  assert.ok(after.co2AvoidedKg > before.co2AvoidedKg);
  assert.ok(after.diversionRatePct > before.diversionRatePct);
});

test("5. CSV audit export produces valid header and row metrics", () => {
  const audit = evaluateWasteAudit(AUDIT_SCENARIOS.apartment_room.entries);
  const csv = buildAuditCsv(audit, "Residence Hall");
  const lines = csv.split("\n");
  assert.equal(lines.length, AUDIT_SCENARIOS.apartment_room.entries.length + 1);
  assert.ok(lines[0].includes("co2e_kg_epa_warm"));
});
