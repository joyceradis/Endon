import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  evaluateThyroidNoduleSus,
  formatThyroidNoduleSusOutputs
} from "../core/thyroidNodule.js";

const input = (overrides = {}) => ({
  todayIso: "2025-01-31",
  cycleStartDate: "2025-01-01",
  pmaeRegime: "bpa_i",
  routeDays: 60,
  outcome: "aberto",
  hasUsg: true,
  composition: 2,
  echogenicity: 0,
  shape: 0,
  margin: 0,
  fociMacro: false,
  fociPeripheral: false,
  fociPunctate: false,
  diameterCm: 1,
  tshStatus: "normal",
  tshValue: null,
  bethesda: "none",
  fnaAttempt: 1,
  goiterPattern: "unico",
  flagFastGrowth: false,
  flagHardFixed: false,
  flagHoarseness: false,
  flagLymphNode: false,
  flagRadiation: false,
  flagMtcFamily: false,
  neckStagingRequested: false,
  gravesOrbitopathyThreat: false,
  cpfCheckedExternal: true,
  raceColorCheckedExternal: true,
  thirdPartyProvider: false,
  ...overrides
});

test("domínio puro: sem DOM, rede, storage ou relógio implícito", () => {
  const source = readFileSync(new URL("../core/thyroidNodule.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /\b(document|window|fetch|localStorage|sessionStorage)\b/);
  assert.doesNotMatch(source, /\bnew\s+Date\b/);
  assert.match(source, /Date\.UTC/);
});

test("composição cística/espongiforme encerra TI-RADS em TR1 sem somar outros pontos", () => {
  const result = evaluateThyroidNoduleSus(input({
    composition: "0",
    echogenicity: 3,
    shape: 3,
    margin: 2,
    fociMacro: true,
    fociPeripheral: true,
    fociPunctate: true
  }));
  assert.equal(result.tirads.points, 0);
  assert.equal(result.tirads.category, "TR1");
  assert.equal(result.tirads.fnaIndicated, false);
});

test("ACR TI-RADS mapeia até 1 ponto para TR1 e exatamente 2 para TR2", () => {
  assert.equal(evaluateThyroidNoduleSus(input({ composition: 1 })).tirads.category, "TR1");
  const twoPoints = evaluateThyroidNoduleSus(input({ composition: 1, echogenicity: 1 }));
  assert.equal(twoPoints.tirads.points, 2);
  assert.equal(twoPoints.tirads.category, "TR2");
});

test("ACR TI-RADS distingue PAAF e seguimento nos cortes de tamanho TR4 e TR5", () => {
  const tr4Puncture = evaluateThyroidNoduleSus(input({
    composition: 2,
    echogenicity: 2,
    diameterCm: 1.8
  }));
  const tr4FollowUp = evaluateThyroidNoduleSus(input({
    composition: 2,
    echogenicity: 2,
    diameterCm: 1.2
  }));
  const tr5Puncture = evaluateThyroidNoduleSus(input({
    composition: 2,
    echogenicity: 3,
    shape: 3,
    fociPunctate: true,
    diameterCm: 1
  }));

  assert.equal(tr4Puncture.tirads.category, "TR4");
  assert.equal(tr4Puncture.finalFnaIndicated, true);
  assert.equal(tr4FollowUp.tirads.category, "TR4");
  assert.equal(tr4FollowUp.finalFnaIndicated, false);
  assert.equal(tr5Puncture.tirads.category, "TR5");
  assert.equal(tr5Puncture.finalFnaIndicated, true);
});

test("TSH suprimido prioriza avaliação funcional antes da PAAF", () => {
  const result = evaluateThyroidNoduleSus(input({
    echogenicity: 3,
    shape: 3,
    fociPunctate: true,
    diameterCm: 2,
    tshValue: 0.2
  }));
  assert.equal(result.tshSuppressed, true);
  assert.equal(result.finalFnaIndicated, false);
  assert.ok(result.alerts.some((alert) => alert.includes("REGRA DO TSH SUPRIMIDO")));
  assert.equal(result.suggestedCid, "E05.1");
  assert.ok(result.complementaryExams.some((exam) => exam.includes("Cintilografia")));
  assert.ok(result.complementaryExams.some((exam) => exam.includes("T4 Livre")));
});

test("Bethesda II preserva CID E04.1 e Bethesda III recorrente sugere D44.0", () => {
  const benign = evaluateThyroidNoduleSus(input({
    bethesda: "II",
    goiterPattern: "unico"
  }));
  const recurringAtypia = evaluateThyroidNoduleSus(input({
    bethesda: "III",
    fnaAttempt: 2
  }));

  assert.equal(benign.suggestedCid, "E04.1");
  assert.equal(benign.bethesda.suggestedOutcome, "alta_ubs");
  assert.equal(recurringAtypia.suggestedCid, "D44.0");
  assert.match(recurringAtypia.bethesdaNote, /2ª PAAF/);
});

test("Bethesda VI sugere CID C73 e OCI transversal de risco cirúrgico", () => {
  const result = evaluateThyroidNoduleSus(input({
    bethesda: "VI",
    outcome: "alta_complexidade",
    gravesOrbitopathyThreat: true
  }));
  assert.equal(result.suggestedCid, "C73");
  assert.ok(result.complementaryExams.some((exam) => exam.includes("09.02.01.001-8")));
  assert.ok(result.complementaryExams.some((exam) => exam.includes("09.05.01.006-0")));
});

test("prazo BPA-I calcula dias por UTC e apresenta solicitações SIGTAP avulsas", () => {
  const inputData = input({
    todayIso: "2024-03-01",
    cycleStartDate: "2024-02-28"
  });
  const result = evaluateThyroidNoduleSus(inputData);
  assert.equal(result.sla.daysElapsed, 2);
  assert.match(result.sla.label, /BPA-I/);
});

test("suspeita oncológica com rota de 60 dias recomenda prazo de 30 dias", () => {
  const result = evaluateThyroidNoduleSus(input({
    composition: 2,
    echogenicity: 3,
    shape: 3,
    fociPunctate: true,
    diameterCm: 1.2,
    routeDays: 60
  }));

  assert.equal(result.recommendedRouteDays, 30);
  assert.equal(result.sla.limitDays, 30);
  assert.ok(result.alerts.some((alert) => alert.includes("aplicar prazo de 30 dias")));
});

test("BPA-I é faturamento padrão e OCI futura gera alerta anti-glosa", () => {
  const bpaInput = input({ pmaeRegime: "bpa_i" });
  const bpaResult = evaluateThyroidNoduleSus(bpaInput);
  const bpaOutput = formatThyroidNoduleSusOutputs(bpaInput, bpaResult);
  const ociInput = input({ pmaeRegime: "oci" });
  const ociResult = evaluateThyroidNoduleSus(ociInput);

  assert.match(bpaOutput.prontuario, /BPA-I \+ solicitações SIGTAP avulsas/);
  assert.ok(ociResult.alerts.some((alert) => alert.includes("APAC OCI é apenas opção futura")));
  assert.ok(ociResult.safetyPendencies.some((pendency) => pendency.includes("validação da matriz")));
});

test("data de início ausente deixa o prazo indeterminado em vez de assumir dia zero", () => {
  const result = evaluateThyroidNoduleSus(input({ cycleStartDate: "" }));
  assert.equal(result.sla.active, false);
  assert.equal(result.sla.daysElapsed, null);
  assert.equal(result.sla.status, "data_incompleta");
  assert.ok(result.alerts.some((alert) => alert.includes("prazo Lei 30/60 dias não calculado")));
});
