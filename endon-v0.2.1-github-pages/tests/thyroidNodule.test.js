import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { evaluateThyroidNoduleSus, formatThyroidNoduleSusOutputs } from "../core/thyroidNodule.js";

test("core/thyroidNodule.js é puro e não usa DOM, rede, storage ou relógio implícito", () => {
  const src = readFileSync("core/thyroidNodule.js", "utf8");
  assert.doesNotMatch(src, /\b(document|window|fetch|localStorage|sessionStorage)\b/);
  assert.doesNotMatch(src, /new\s+Date\s*\(/);
});

test("ACR TI-RADS 2017: nódulo cístico ou espongiforme (composição 0) zera pontuação para TR1", () => {
  const res = evaluateThyroidNoduleSus({
    hasUsg: true,
    composition: 0,
    echogenicity: 2,
    shape: 3,
    margin: 2,
    fociPunctate: true,
    diameterCm: 3.2,
    tshStatus: "normal",
    bethesda: "none",
    pmaeRegime: "bpa_sla",
    cycleStartDate: "2026-12-01",
    todayIso: "2026-12-10"
  });
  assert.equal(res.tirads.points, 0);
  assert.equal(res.tirads.category, "TR1");
  assert.equal(res.finalFnaIndicated, false);
});

test("Regra do TSH suprimido bloqueia PAAF na ausência de sinais de alerta e solicita cintilografia", () => {
  const res = evaluateThyroidNoduleSus({
    hasUsg: true,
    composition: 2,
    echogenicity: 2,
    shape: 0,
    margin: 0,
    diameterCm: 2.0,
    tshStatus: "suprimido",
    tshValue: 0.08,
    bethesda: "none",
    pmaeRegime: "bpa_sla",
    cycleStartDate: "2026-12-01",
    todayIso: "2026-12-05"
  });
  assert.equal(res.tirads.category, "TR4");
  assert.equal(res.finalFnaIndicated, false);
  assert.equal(res.suggestedCid, "E05.1");
  assert.ok(res.alerts.some((a) => a.includes("cintilografia")));
});

test("Bethesda VI define CID C73, rota 30d, OCI 09.02.01.001-8 e faturamento BPA-I coerente com NT 1/2025", () => {
  const input = {
    hasUsg: true,
    composition: 2,
    echogenicity: 3,
    shape: 3,
    margin: 0,
    fociPunctate: true,
    diameterCm: 1.4,
    tshStatus: "normal",
    bethesda: "VI",
    pmaeRegime: "bpa_sla",
    routeDays: 30,
    cycleStartDate: "2026-12-01",
    todayIso: "2026-12-27",
    outcome: "alta_complexidade",
    ubsOrigin: "araguaia",
    cpfCheckedExternal: true,
    raceColorCheckedExternal: true
  };
  const res = evaluateThyroidNoduleSus(input);
  assert.equal(res.tirads.category, "TR5");
  assert.equal(res.suggestedCid, "C73");
  assert.equal(res.sla.daysElapsed, 26);
  assert.equal(res.sla.status, "vermelho");
  assert.ok(res.transversalOcis.some((o) => o.includes("09.02.01.001-8")));
  const texts = formatThyroidNoduleSusOutputs(input, res);
  assert.ok(texts.prontuario.includes("BPA-I Individualizado"));
  assert.ok(texts.contrarreferencia.includes("UBS Araguaia"));
});
