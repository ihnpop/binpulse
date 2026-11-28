/**
 * BinPulse — Interactive Waste Diversion & MRF Contamination Telemetry Controller.
 */

import { BIN_STREAMS, classifyWasteItem, WASTE_CATALOG } from "./warm-db.js";
import { AUDIT_SCENARIOS, buildAuditCsv, evaluateWasteAudit, remediateAudit } from "./audit-engine.js";

const state = {
  scenarioId: "campus_dining",
  facility: AUDIT_SCENARIOS.campus_dining.facility,
  rawEntries: structuredClone(AUDIT_SCENARIOS.campus_dining.entries),
  entries: structuredClone(AUDIT_SCENARIOS.campus_dining.entries),
  baselineAudit: null,
  remediated: false
};

function esc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderClassifier(query) {
  const container = document.getElementById("classifier-results");
  const matches = query.trim() ? classifyWasteItem(query) : WASTE_CATALOG.slice(0, 3);
  if (!matches.length) {
    container.innerHTML = `<div class="item-card bin-landfill"><p style="margin:0">No exact match for "${esc(query)}". Try generic terms like <code>pizza box</code>, <code>plastic bag</code>, <code>battery</code>, or <code>coffee cup</code>.</p></div>`;
    return;
  }

  container.innerHTML = matches
    .slice(0, 4)
    .map((item) => {
      const stream = BIN_STREAMS[item.bin];
      return `
        <div class="item-card bin-${item.bin}">
          <div class="item-head">
            <strong>${esc(item.name)}</strong>
            <span class="bin-badge badge-${item.bin}">${esc(stream.label)}</span>
          </div>
          <div style="font-size:0.83rem">${esc(item.prep)}</div>
          ${item.trapWarning ? `<div class="trap-note">${esc(item.trapWarning)}</div>` : ""}
          <div class="item-meta">
            <span class="mono">Avg ${item.avgKg} kg · ${item.co2PerKg} kg CO₂e/kg · ${esc(item.epaRef)}</span>
            <button type="button" class="btn-outline btn-log-item" data-log-id="${esc(item.id)}">+ Log 5 to Audit</button>
          </div>
        </div>
      `;
    })
    .join("");

  container.querySelectorAll(".btn-log-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-log-id");
      const item = WASTE_CATALOG.find((x) => x.id === id);
      if (!item) return;
      state.entries.push({ itemId: item.id, qty: 5, actualBin: item.bin });
      renderAudit();
    });
  });
}

function renderAudit() {
  const audit = evaluateWasteAudit(state.entries);
  if (!state.remediated) state.baselineAudit = audit;

  const panel = document.getElementById("mrf-panel");
  const pill = document.getElementById("mrf-verdict-pill");
  panel.classList.toggle("accepted", !audit.mrfLoadRejected);
  pill.textContent = audit.mrfLoadRejected
    ? audit.fireHazards > 0
      ? "REJECTED · FIRE HAZARD"
      : "REJECTED (>15% CONTAM)"
    : "MRF LOAD ACCEPTED";

  document.getElementById("kpi-contam").textContent = `${audit.contaminationRatePct}%`;
  document.getElementById("kpi-diversion").textContent = `${audit.diversionRatePct}%`;
  document.getElementById("kpi-mass").textContent = `${audit.totalMassKg} kg audited`;
  document.getElementById("kpi-co2").textContent = `${audit.co2AvoidedKg} kg`;
  document.getElementById("kpi-annual-co2").textContent = `${audit.annualCo2MetricTons} t CO₂e/yr`;
  document.getElementById("kpi-savings").textContent = `$${audit.annualSavingsUsd}/yr`;
  document.getElementById("facility-name").textContent = state.facility;

  // Delta banner
  const banner = document.getElementById("delta-banner");
  const resetBtn = document.getElementById("btn-reset-audit");
  if (state.remediated && state.baselineAudit) {
    banner.hidden = false;
    resetBtn.hidden = false;
    document.getElementById("delta-summary").textContent =
      `Contamination dropped from ${state.baselineAudit.contaminationRatePct}% → ${audit.contaminationRatePct}%; True Diversion rose from ${state.baselineAudit.diversionRatePct}% → ${audit.diversionRatePct}%; CO₂e avoided jumped from ${state.baselineAudit.co2AvoidedKg} kg → ${audit.co2AvoidedKg} kg per audit.`;
  } else {
    banner.hidden = true;
    resetBtn.hidden = true;
  }

  // Issues list
  const badge = document.getElementById("issue-count-badge");
  badge.textContent = `${audit.issues.length} issue${audit.issues.length === 1 ? "" : "s"}`;
  badge.classList.toggle("clean", audit.issues.length === 0);

  const issuesEl = document.getElementById("issues-list");
  if (!audit.issues.length) {
    issuesEl.innerHTML = `<div class="item-card bin-compost"><strong>Zero contamination traps detected.</strong> Curbside recycling passes MRF inspection with full EPA WARM carbon recovery.</div>`;
  } else {
    issuesEl.innerHTML = audit.issues
      .map(
        (iss) => `
          <div class="item-card bin-${iss.severity === "HAZARD" ? "ewaste" : "dropoff"}">
            <div class="item-head">
              <strong>${esc(iss.itemName)} (×${iss.qty} · ${iss.massKg} kg)</strong>
              <span class="bin-badge badge-${iss.correctBin}">Move: ${esc(iss.placedIn)} → ${esc(iss.correctBin)}</span>
            </div>
            <div style="font-size:0.82rem">${esc(iss.reason)}</div>
            <div class="item-meta">
              <span class="mono">Recoverable: +${iss.recoverableCo2Kg} kg CO₂e</span>
              <button type="button" class="btn-outline btn-fix-one" data-fix-idx="${iss.entryIndex}">Move to ${esc(BIN_STREAMS[iss.correctBin].short)}</button>
            </div>
          </div>
        `
      )
      .join("");

    issuesEl.querySelectorAll(".btn-fix-one").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-fix-idx"));
        const target = state.entries[idx];
        const cat = WASTE_CATALOG.find((x) => x.id === target?.itemId);
        if (target && cat) {
          target.actualBin = cat.bin;
          state.remediated = true;
          renderAudit();
        }
      });
    });
  }

  // Stream mass bar chart
  const chart = document.getElementById("stream-chart");
  const maxMass = Math.max(1, ...Object.values(audit.streamMass));
  chart.innerHTML = Object.values(BIN_STREAMS)
    .map((s) => {
      const val = audit.streamMass[s.id] || 0;
      const pct = Math.max(2, Math.round((val / maxMass) * 100));
      return `
        <div class="bar-row">
          <span>${esc(s.label)}</span>
          <div class="bar-bg"><div class="bar-val" style="width:${pct}%;background:${s.color}"></div></div>
          <strong class="mono" style="text-align:right">${val.toFixed(2)} kg</strong>
        </div>
      `;
    })
    .join("");

  // Audit table
  const tbody = document.getElementById("audit-tbody");
  tbody.innerHTML = audit.entries
    .map((e) => {
      const opts = Object.values(BIN_STREAMS)
        .map((s) => `<option value="${s.id}" ${s.id === e.actualBin ? "selected" : ""}>${esc(s.short)}</option>`)
        .join("");
      return `
        <tr>
          <td><strong>${esc(e.item.name)}</strong></td>
          <td class="mono">${e.qty}</td>
          <td class="mono">${e.massKg} kg</td>
          <td><select class="bin-select" data-row-idx="${e.idx}" aria-label="Bin for ${esc(e.item.name)}">${opts}</select></td>
          <td><span class="bin-badge ${e.isCorrectBin ? "badge-compost" : "badge-ewaste"}">${e.isCorrectBin ? "Clean" : `Need ${esc(e.correctBin)}`}</span></td>
          <td class="mono">${e.co2Kg} kg</td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll(".bin-select").forEach((sel) => {
    sel.addEventListener("change", () => {
      const idx = Number(sel.getAttribute("data-row-idx"));
      state.entries[idx].actualBin = sel.value;
      state.remediated = true;
      renderAudit();
    });
  });
}

function init() {
  const searchEl = document.getElementById("item-search");
  searchEl.addEventListener("input", () => renderClassifier(searchEl.value));

  document.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const q = btn.getAttribute("data-query");
      searchEl.value = q;
      renderClassifier(q);
    });
  });

  document.querySelectorAll("[data-scenario]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-scenario");
      const sc = AUDIT_SCENARIOS[id];
      if (!sc) return;
      state.scenarioId = id;
      state.facility = sc.facility;
      state.rawEntries = structuredClone(sc.entries);
      state.entries = structuredClone(sc.entries);
      state.remediated = false;
      document.querySelectorAll("[data-scenario]").forEach((b) => b.classList.toggle("active", b === btn));
      renderAudit();
    });
  });

  document.getElementById("btn-fix-all").addEventListener("click", () => {
    state.entries = remediateAudit(state.entries);
    state.remediated = true;
    renderAudit();
  });

  document.getElementById("btn-reset-audit").addEventListener("click", () => {
    state.entries = structuredClone(state.rawEntries);
    state.remediated = false;
    renderAudit();
  });

  document.getElementById("btn-export-csv").addEventListener("click", () => {
    const audit = evaluateWasteAudit(state.entries);
    const csv = buildAuditCsv(audit, state.facility);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `binpulse-audit-${state.scenarioId}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  document.getElementById("btn-theme").addEventListener("click", () => {
    const html = document.documentElement;
    html.setAttribute("data-theme", html.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  renderClassifier("pizza box");
  renderAudit();
}

init();
