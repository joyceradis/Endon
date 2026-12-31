import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { evaluateGlargineSwitchSus, formatGlargineLmeBlock } from "../core/glargine.js";

test("core/glargine.js é puro e não usa DOM, rede ou storage", () => {
  const src = readFileSync("core/glargine.js", "utf8");
  assert.doesNotMatch(src, /\b(document|window|fetch|localStorage|sessionStorage)\b/);
});

test("idoso >= 70 anos tem via direta UBS e reduz 20% quando usava NPH >= 2x/dia (excluindo Regular)", () => {
  const res = evaluateGlargineSwitchSus({
    ageYears: 74,
    dmType: "DM2",
    nphMorning: 20,
    nphNight: 10,
    regularTotal: 12,
    nphNightAt22h: true,
    lipohypertrophyChecked: true,
    homogenizationChecked: true
  });
  assert.equal(res.accessCategory, "ubs_direta");
  assert.equal(res.totalNph, 30);
  assert.equal(res.recommendedGlargineUi, 24);
  assert.equal(res.safetyPendencies.length, 0);
});

test("adulto 18-69 anos com NPH 1x/dia segue via LME Farmácia Cidadã e aciona travas pendentes", () => {
  const res = evaluateGlargineSwitchSus({
    ageYears: 52,
    dmType: "DM2",
    nphNight: 20,
    nphNightAt22h: false,
    onGlibenclamide: true,
    weeklyHypoCount30d: 3,
    lipohypertrophyChecked: false,
    homogenizationChecked: false
  });
  assert.equal(res.accessCategory, "ceaf_lme");
  assert.equal(res.meetsCeafHypoRule, true);
  assert.equal(res.recommendedGlargineUi, 20);
  assert.ok(res.prudentRangeUi.includes("16 a 18 UI"));
  assert.equal(res.safetyPendencies.length, 4);
  const txt = formatGlargineLmeBlock({ dmType: "DM2" }, res);
  assert.ok(txt.includes("Portaria SESA-ES"));
});

test("criança/adolescente 2 a < 18 anos com DM1 entra na via direta UBS sem LME estadual", () => {
  const res = evaluateGlargineSwitchSus({
    ageYears: 12,
    dmType: "DM1",
    nphMorning: 10,
    nphNight: 5
  });
  assert.equal(res.accessCategory, "ubs_direta");
  assert.equal(res.recommendedGlargineUi, 12);
});
