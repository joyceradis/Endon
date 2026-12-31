import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  calculateEgfrCkdEpi2021,
  evaluateDiabetesSus,
  evaluateThyroidSus,
  evaluateBoneSus,
  evaluateObesitySus,
  evaluateLipidsSus
} from "../core/clinical.js";
import { pmaeTransversalOcis } from "../evidence/catalog.js";

test("motor clínico puro não depende de DOM, rede ou storage", () => {
  const src = readFileSync("core/clinical.js", "utf8");
  assert.doesNotMatch(src, /\b(document|window|fetch|localStorage|sessionStorage)\b/);
});

test("catálogo PMAE inclui OCIs transversais da Nota Técnica 1/2025", () => {
  assert.equal(pmaeTransversalOcis.diabeticRetinopathy.code, "09.05.01.004-3");
  assert.equal(pmaeTransversalOcis.neuroOphthalmology.code, "09.05.01.006-0");
  assert.equal(pmaeTransversalOcis.chronicCoronaryInitial.code, "09.02.01.003-4");
  assert.equal(pmaeTransversalOcis.heartFailure.code, "09.02.01.006-9");
  assert.equal(pmaeTransversalOcis.surgicalRisk.code, "09.02.01.001-8");
});

test("CKD-EPI 2021 preserva ausência como null e calcula estágio G3b corretamente", () => {
  assert.equal(calculateEgfrCkdEpi2021({ creatinineMgDl: null, ageYears: 71, sex: "F" }), null);
  const egfr = calculateEgfrCkdEpi2021({ creatinineMgDl: 1.45, ageYears: 71, sex: "F" });
  assert.ok(egfr >= 35 && egfr <= 44);
});

test("diabetes trava metformina/glibenclamida na DRC, detecta sobreinsulinização e gera OCI de retinopatia", () => {
  const res = evaluateDiabetesSus({
    ageYears: 71,
    sex: "F",
    frail: true,
    weightKg: 60,
    a1c: 8.5,
    creatinineMgDl: 2.1,
    metforminDoseMg: 2000,
    onGlibenclamide: true,
    nphMorning: 24,
    nphNight: 16,
    nphNightAt22h: false,
    retinopathyPending: true,
    suspectedHeartFailureOrCad: true,
    glucoseMap: [
      { slot: "jejum", status: "recorded", value: 210 },
      { slot: "madrugada", status: "recorded", value: 52 }
    ]
  });
  assert.ok(res.egfr < 30);
  assert.ok(res.alerts.some((a) => a.includes("SUSPENDER Metformina")));
  assert.ok(res.alerts.some((a) => a.includes("Glibenclamida")));
  assert.ok(res.alerts.some((a) => a.includes("HIPOGLICEMIA NÍVEL 2")));
  assert.ok(res.alerts.some((a) => a.includes("Sobreinsulinização")));
  assert.ok(res.ociReferrals.some((o) => o.includes("09.05.01.004-3")));
  assert.ok(res.ociReferrals.some((o) => o.includes("09.02.01.006-9")));
});

test("ACR TI-RADS 2017 classifica espongiforme como TR1, TR5 >= 1.0 cm para PAAF e aciona OCI Neuro-Oftalmo", () => {
  const tr1 = evaluateThyroidSus({ composition: "spongiform", echogenicity: "very_hypo", maxDiameterCm: 3.0 });
  assert.equal(tr1.trLevel, "TR1");
  assert.equal(tr1.points, 0);

  const tr5 = evaluateThyroidSus({
    composition: "solid",
    echogenicity: "very_hypo",
    shape: "taller",
    margin: "smooth_ill",
    foci: ["punctate"],
    maxDiameterCm: 1.2,
    ageYears: 70,
    gravesOrbitopathyThreat: true
  });
  assert.equal(tr5.trLevel, "TR5");
  assert.ok(tr5.noduleAction.includes("INDICAR PAAF"));
  assert.ok(tr5.lt4Plan.includes("12,5 a 25 mcg"));
  assert.ok(tr5.ociNote.includes("09.05.01.006-0"));
});

test("metabolismo ósseo corrige cálcio pela albumina e aciona trava renal de bisfosfonatos", () => {
  const res = evaluateBoneSus({
    totalCalciumMgDl: 9.8,
    albuminGDl: 3.0,
    pthPgMl: 95,
    creatinineMgDl: 1.9,
    ageYears: 74,
    sex: "F",
    lowestTScore: -2.9,
    fragilityFracture: true
  });
  assert.equal(res.correctedCalcium, 10.6);
  assert.ok(res.egfr < 35);
  assert.ok(res.alerts.some((a) => a.includes("TRAVA RENAL")));
  assert.ok(res.lmeNotes.length >= 1);
});

test("dislipidemia invalida Friedewald quando TG >= 400 e alerta pancreatite em TG >= 500", () => {
  const res = evaluateLipidsSus({ totalChol: 280, hdl: 38, triglycerides: 560, riskCategory: "muito_alto" });
  assert.equal(res.calculatedLdl, null);
  assert.equal(res.nonHdl, 242);
  assert.ok(res.alerts.some((a) => a.includes("HIPERTRIGLICERIDEMIA GRAVE")));
});

test("obesidade verifica elegibilidade à linha bariátrica SUS e sugere OCI de risco cirúrgico", () => {
  const res = evaluateObesitySus({
    weightKg: 112,
    heightCm: 165,
    yearsClinicalFollowUp: 2.5,
    comorbidities: ["DM2", "Osteoartrose"]
  });
  assert.ok(res.bmi >= 40);
  assert.ok(res.susBariatricStatus.includes("Elegível"));
  assert.ok(res.ociSupport.includes("09.02.01.001-8"));
  assert.ok(res.ociSupport.includes("09.03.01.001-1"));
});
