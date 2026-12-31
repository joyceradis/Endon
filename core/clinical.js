import { clinicalParameters, pmaeTransversalOcis } from "../evidence/catalog.js";

const isPos = (v) => typeof v === "number" && Number.isFinite(v) && v > 0;
const isNonNeg = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0;

export function calculateEgfrCkdEpi2021({ creatinineMgDl, ageYears, sex }) {
  if (!isPos(creatinineMgDl) || !isPos(ageYears) || ageYears < 18) return null;
  if (sex !== "F" && sex !== "M") return null;
  const fem = sex === "F";
  const r = creatinineMgDl / (fem ? 0.7 : 0.9);
  return Math.round(
    142 * Math.pow(Math.min(r, 1), fem ? -0.241 : -0.302) * Math.pow(Math.max(r, 1), -1.2) * Math.pow(0.9938, ageYears) * (fem ? 1.012 : 1)
  );
}

export function classifyKdigoStage(egfr) {
  if (!isNonNeg(egfr)) return null;
  if (egfr >= 90) return "G1 (>= 90 mL/min)";
  if (egfr >= 60) return "G2 (60-89 mL/min)";
  if (egfr >= 45) return "G3a (45-59 mL/min)";
  if (egfr >= 30) return "G3b (30-44 mL/min)";
  if (egfr >= 15) return "G4 (15-29 mL/min)";
  return "G5 (< 15 mL/min)";
}

export function calculateBmi({ weightKg, heightCm }) {
  if (!isPos(weightKg) || !isPos(heightCm) || heightCm < 80) return null;
  const m = heightCm / 100;
  return Number((weightKg / (m * m)).toFixed(1));
}

export const clinicalGlucoseSlots = Object.freeze([
  { id: "jejum", label: "Jejum" },
  { id: "pos-cafe", label: "Pós-café (2h)" },
  { id: "pre-almoco", label: "Pré-almoço" },
  { id: "pos-almoco", label: "Pós-almoço (2h)" },
  { id: "pre-jantar", label: "Pré-jantar" },
  { id: "pos-jantar", label: "Pós-jantar (2h)" },
  { id: "madrugada", label: "Madrugada (03h)" }
]);

export function evaluateDiabetesSus(input = {}) {
  const {
    ageYears = null,
    sex = "F",
    frail = false,
    weightKg = null,
    a1c = null,
    creatinineMgDl = null,
    metforminDoseMg = 0,
    onGlibenclamide = false,
    nphMorning = 0,
    nphLunch = 0,
    nphNight = 0,
    nphNightAt22h = true,
    regularTotal = 0,
    hasEstablishedCvd = false,
    retinopathyPending = true,
    suspectedHeartFailureOrCad = false,
    glucoseMap = []
  } = input;

  const targets = frail ? clinicalParameters.glycemicTargets.frailElderly : clinicalParameters.glycemicTargets.standardAdult;
  const egfr = calculateEgfrCkdEpi2021({ creatinineMgDl, ageYears, sex });
  const kdigo = classifyKdigoStage(egfr);

  const recorded = glucoseMap.filter((o) => o && o.status === "recorded" && isNonNeg(o.value));
  const missing = glucoseMap.filter((o) => o && o.status === "missing").length;
  const unreadable = glucoseMap.filter((o) => o && o.status === "unreadable").length;

  const alerts = [];
  const lmeChecklist = [];
  const ociReferrals = [];

  const h2 = recorded.filter((o) => o.value < clinicalParameters.hypoglycemia.level2Critical);
  const h1 = recorded.filter((o) => o.value >= clinicalParameters.hypoglycemia.level2Critical && o.value < clinicalParameters.hypoglycemia.level1);

  if (h2.length) alerts.push(`HIPOGLICEMIA NÍVEL 2 (< 54 mg/dL) em ${h2.map((o) => `${o.slot}: ${o.value}`).join(", ")}. Reduzir secretagogo/insulina antes de intensificar metas.`);
  else if (h1.length) alerts.push(`Alerta de hipoglicemia (< 70 mg/dL) em ${h1.map((o) => `${o.slot}: ${o.value}`).join(", ")}. Revisar refeição e dose anterior.`);

  const fast = recorded.find((o) => o.slot === "jejum");
  const dawn = recorded.find((o) => o.slot === "madrugada");
  if (fast && fast.value > targets.fastingMax && nphNight > 0 && !nphNightAt22h) {
    alerts.push(`Jejum elevado (${fast.value} mg/dL) com NPH noturna no jantar: transferir NPH para 22h (ao deitar) e aferir glicemia às 03h.`);
  }
  if (dawn && dawn.value < 70 && fast && fast.value > targets.fastingMax) {
    alerts.push(`Hipoglicemia às 03h (${dawn.value} mg/dL) seguida de jejum elevado (${fast.value} mg/dL): provável excesso de NPH noturna — reduzir dose da noite.`);
  }
  if (isPos(a1c) && a1c >= 8.0 && !recorded.some((o) => String(o.slot).startsWith("pos-"))) {
    alerts.push(`HbA1c em ${a1c}% sem medidas pós-prandiais: solicitar leituras 2h após refeições na UBS.`);
  }
  if (unreadable > 0) alerts.push(`${unreadable} registro(s) ilegível(is) no mapa glicêmico: reforçar anotação padronizada com a UBS.`);

  const rt = clinicalParameters.renalThresholds;
  if (egfr !== null) {
    if (metforminDoseMg > 0 && egfr < rt.metforminStop) alerts.push(`SUSPENDER Metformina: TFGe ${egfr} mL/min (< 30, risco de acidose láctica).`);
    else if (metforminDoseMg > 1000 && egfr < rt.metforminReduceMax1000) alerts.push(`REDUZIR Metformina (${metforminDoseMg} mg/dia) para máx. 1.000 mg/dia (TFGe ${egfr} mL/min, G3b).`);
    if (onGlibenclamide && (egfr < rt.sulfonylureaStopOrAvoid || (isPos(ageYears) && ageYears >= 65) || frail)) {
      alerts.push(`Suspender Glibenclamida por completo (risco de hipoglicemia prolongada; TFGe ${egfr} mL/min / perfil etário).`);
    }
  } else if (onGlibenclamide && ((isPos(ageYears) && ageYears >= 65) || frail)) {
    alerts.push("Suspender Glibenclamida em idoso/frágil pelo risco de hipoglicemia grave prolongada.");
  }

  const totalBasal = (isPos(nphMorning) ? nphMorning : 0) + (isPos(nphLunch) ? nphLunch : 0) + (isPos(nphNight) ? nphNight : 0);
  const totalRegular = isPos(regularTotal) ? regularTotal : 0;
  const totalInsulin = totalBasal + totalRegular;
  let tdiPerKg = null;
  let basalPerKg = null;

  if (isPos(weightKg) && totalInsulin > 0) {
    tdiPerKg = Number((totalInsulin / weightKg).toFixed(2));
    basalPerKg = Number((totalBasal / weightKg).toFixed(2));
    if (basalPerKg > clinicalParameters.insulin.overbasalizationUiPerKg && (!isPos(a1c) || a1c > 7.5)) {
      alerts.push(`Sobreinsulinização basal provável (NPH ${totalBasal} UI = ${basalPerKg} UI/kg/dia > 0,5): checar lipo-hipertrofia, homogeneização da NPH e pós-prandiais.`);
    }
  }

  if (
    ((hasEstablishedCvd && isPos(ageYears) && ageYears >= 40) || (isPos(ageYears) && ageYears >= 65) || (egfr !== null && egfr >= rt.dapagliflozinCardioRenalMin && egfr < 60)) &&
    (egfr === null || egfr >= rt.dapagliflozinCardioRenalMin)
  ) {
    lmeChecklist.push("Avaliar Dapagliflozina 10 mg (LME / Farmácia Cidadã ES): documentar uso prévio de Metformina (ou intolerância), DCV/DRC/faixa etária e TFGe compatível com o PCDT MS vigente.");
  }

  if (retinopathyPending && pmaeTransversalOcis?.diabeticRetinopathy) {
    const r = pmaeTransversalOcis.diabeticRetinopathy;
    ociReferrals.push(`${r.code} — ${r.name} (consulta oftalmo + mapeamento de retina + retinografia binocular + biomicroscopia + tonometria).`);
  }
  if (suspectedHeartFailureOrCad && pmaeTransversalOcis?.chronicCoronaryInitial) {
    ociReferrals.push(`OCIs Cardiologia PMAE: ${pmaeTransversalOcis.chronicCoronaryInitial.code} (DAC crônica inicial) ou ${pmaeTransversalOcis.heartFailure.code} (IC com BNP/NT-proBNP + Holter + ECG).`);
  }

  return { egfr, kdigo, targets, totalBasal, totalRegular, totalInsulin, tdiPerKg, basalPerKg, stats: { recorded: recorded.length, missing, unreadable }, alerts, lmeChecklist, ociReferrals };
}

export function formatDiabetesSusOutputs(input, res) {
  const head = [
    input.dmType || null,
    isPos(input.ageYears) ? `Idade: ${input.ageYears}a (${input.sex || "F"})` : null,
    input.frail ? "Idoso frágil" : null,
    isPos(input.weightKg) ? `Peso: ${input.weightKg} kg` : null,
    isPos(input.a1c) ? `HbA1c: ${input.a1c}%` : null,
    isPos(input.creatinineMgDl) ? `Cr: ${input.creatinineMgDl} mg/dL (TFGe: ${res.egfr ?? "—"} mL/min${res.kdigo ? ` · ${res.kdigo}` : ""})` : null,
    res.totalInsulin > 0 ? `NPH ${input.nphMorning || 0}-${input.nphLunch || 0}-${input.nphNight || 0} UI (${input.nphNightAt22h ? "22h" : "jantar"}) + Reg ${res.totalRegular} UI/d${res.tdiPerKg ? ` [${res.tdiPerKg} UI/kg/d]` : ""}` : null
  ].filter(Boolean).join(" | ");

  const mapLine = (input.glucoseMap || [])
    .map((o) => (o.status === "recorded" ? `${o.slot}: ${o.value} mg/dL` : o.status === "unreadable" ? `${o.slot}: ilegível` : null))
    .filter(Boolean).join(" · ");

  return {
    prontuario: [
      "ENDOCRINOLOGIA SUS — AVALIAÇÃO DE DIABETES (03.01.01.007-2 / 03.01.01.030-7)",
      `Dados objetivos: ${head || "Não informados"}`,
      `Mapa glicêmico (${res.stats.recorded} medidos, ${res.stats.missing} ausentes, ${res.stats.unreadable} ilegíveis): ${mapLine || "sem leituras numéricas"}`,
      `Metas: HbA1c ${res.targets.a1cLabel} | Pré ${res.targets.fastingMin}-${res.targets.fastingMax} mg/dL | Pós < ${res.targets.postPrandialMax} mg/dL`,
      `Segurança e titulação:\n${res.alerts.length ? res.alerts.map((a) => `- ${a}`).join("\n") : "- Sem alertas críticos imediatos."}`,
      `Checklist LME / Farmácia Cidadã ES:\n${res.lmeChecklist.length ? res.lmeChecklist.map((l) => `- ${l}`).join("\n") : "- Sem gatilho adicional imediato."}`,
      `OCIs PMAE (NT 1/2025):\n${res.ociReferrals.length ? res.ociReferrals.map((o) => `- ${o}`).join("\n") : "- Nenhuma OCI transversal assinalada."}`
    ].join("\n\n"),
    contrarreferencia: [
      "CONTRARREFERÊNCIA ARFT-ES — PLANO COMPARTILHADO COM APS / UBS",
      `1. Síntese: ${head || "Em avaliação"}`,
      `2. Alvos: HbA1c ${res.targets.a1cLabel}; pré-prandial ${res.targets.fastingMin}-${res.targets.fastingMax} mg/dL; pós-prandial < ${res.targets.postPrandialMax} mg/dL.`,
      "3. Seguimento UBS: revisar técnica de aplicação/rodízio, insumos AMG, exame anual dos pés, rastreio de retinopatia via OCI 09.05.01.004-3 quando pendente e renovar HbA1c, Creatinina e RAC a cada 3-6 meses.",
      "4. Reencaminhar se: hipoglicemias < 54 mg/dL ou noturnas recorrentes, TFGe < 30 mL/min ou refratariedade com adesão validada."
    ].join("\n")
  };
}

export function evaluateThyroidSus(input = {}) {
  const { composition = "solid", echogenicity = "hypo", shape = "wider", margin = "smooth_ill", foci = [], maxDiameterCm = null, bethesda = "none", tsh = null, freeT4 = null, weightKg = null, ageYears = null, coronaryDisease = false, pregnant = false, gravesOrbitopathyThreat = false } = input;
  let points = 0;
  let trLevel = "TR1";
  if (composition !== "cystic" && composition !== "spongiform") {
    const compPts = { mixed: 1, solid: 2 }[composition] ?? 0;
    const echoPts = { anechoic: 0, iso_hyper: 1, hypo: 2, very_hypo: 3 }[echogenicity] ?? 0;
    const shapePts = { wider: 0, taller: 3 }[shape] ?? 0;
    const marginPts = { smooth_ill: 0, lobulated_irregular: 2, extrathyroidal: 3 }[margin] ?? 0;
    const fociMap = { none_comet: 0, macro: 1, rim: 2, punctate: 3 };
    const fociPts = [...new Set(Array.isArray(foci) ? foci : [])].reduce((s, f) => s + (fociMap[f] ?? 0), 0);
    points = compPts + echoPts + shapePts + marginPts + fociPts;
    trLevel = points <= 1 ? "TR1" : points === 2 ? "TR2" : points === 3 ? "TR3" : points <= 6 ? "TR4" : "TR5";
  }

  let noduleAction = "Nódulo benigno/não suspeito (TR1/TR2): sem indicação de PAAF por critério ecográfico.";
  if (trLevel === "TR3" || trLevel === "TR4" || trLevel === "TR5") {
    const rule = clinicalParameters.tiRadsCutoffsCm[trLevel];
    noduleAction = !isPos(maxDiameterCm)
      ? `${trLevel} (${points} pts): informe o diâmetro (cm) para definir PAAF (>= ${rule.fna} cm) vs. seguimento (>= ${rule.followUp} cm).`
      : maxDiameterCm >= rule.fna
        ? `INDICAR PAAF GUIADA POR USG (solicitação SIGTAP avulsa): ${trLevel} (${points} pts) com ${maxDiameterCm} cm (>= ${rule.fna} cm).`
        : maxDiameterCm >= rule.followUp
          ? `Sem PAAF atual (${trLevel}, ${maxDiameterCm} cm < ${rule.fna} cm). Seguimento ecográfico em ${rule.schedule}.`
          : `${trLevel} (${maxDiameterCm} cm < ${rule.followUp} cm): abaixo do corte habitual de PAAF/seguimento estrito.`;
  }
  if (isPos(tsh) && tsh < 0.4 && isPos(maxDiameterCm) && maxDiameterCm >= 1.0) noduleAction += " TSH suprimido (< 0,4 mUI/L): considerar cintilografia antes de PAAF.";

  const bethMap = {
    I: "Bethesda I: repetir PAAF guiada por USG.",
    II: "Bethesda II (Benigno): seguimento clínico/ecográfico compartilhado com UBS se sem compressão.",
    III: "Bethesda III (AUS): repetir PAAF ou individualizar conforme TI-RADS.",
    IV: "Bethesda IV: encaminhar à Cirurgia de Cabeça e Pescoço (pré-op via OCI 09.02.01.001-8 se indicado).",
    V: "Bethesda V: encaminhar à Cirurgia de Cabeça e Pescoço (pré-op via OCI 09.02.01.001-8 se indicado).",
    VI: "Bethesda VI: encaminhar à Cirurgia de Cabeça e Pescoço com estadiamento cervical."
  };
  const bethesdaGuidance = bethMap[bethesda] ?? null;

  let lt4Plan = null;
  if (coronaryDisease || (isPos(ageYears) && ageYears >= 65)) lt4Plan = "Idoso (>= 65a) ou cardiopata: iniciar Levotiroxina com 12,5 a 25 mcg/dia em jejum e titular a cada 4-6 semanas.";
  else if (pregnant) lt4Plan = "Gestante em uso de LT4: elevar dose semanal em ~20-30% imediatamente e monitorar TSH a cada 4 semanas.";
  else if (isPos(weightKg)) {
    const full = Math.round((weightKg * 1.6) / 12.5) * 12.5;
    lt4Plan = isPos(tsh) && tsh >= 4.5 && tsh < 10 && (!isPos(freeT4) || freeT4 >= 0.7)
      ? `Hipotireoidismo subclínico (TSH ${tsh}): se tratar, iniciar 25-50 mcg/dia (reposição plena estimada: ${full} mcg/dia).`
      : `Dose plena estimada (~1,6 mcg/kg): ~${full} mcg/dia em jejum, reavaliando TSH em 6-8 semanas.`;
  }

  const ociNote = gravesOrbitopathyThreat ? "09.05.01.006-0 — OCI Avaliação Diagnóstica em Neuro-Oftalmologia (campimetria + visão de cores + tonometria + fundo de olho)." : null;
  return { points, trLevel, noduleAction, bethesdaGuidance, lt4Plan, ociNote };
}

export function formatThyroidSusOutputs(input, res) {
  return {
    prontuario: [
      "ENDOCRINOLOGIA SUS — TIREOIDE E NÓDULOS",
      `Função: TSH ${input.tsh ?? "—"} mUI/L | T4L ${input.freeT4 ?? "—"} ng/dL`,
      `ACR TI-RADS: ${res.trLevel} (${res.points} pts) · Diâmetro: ${input.maxDiameterCm ?? "—"} cm -> ${res.noduleAction}`,
      res.bethesdaGuidance,
      res.lt4Plan ? `Plano LT4: ${res.lt4Plan}` : null,
      res.ociNote ? `OCI PMAE: ${res.ociNote}` : null
    ].filter(Boolean).join("\n\n"),
    contrarreferencia: [
      "CONTRARREFERÊNCIA ARFT-ES — UBS",
      `1. Nódulo: ${res.trLevel} — ${res.noduleAction}`,
      `2. Função: ${res.lt4Plan || "manter vigilância de TSH."}`,
      "3. UBS: garantir LT4 em jejum com água (4h longe de cálcio, ferro e omeprazol); reencaminhar se crescimento nodular significativo, compressão ou Bethesda III-VI."
    ].join("\n")
  };
}

export function evaluateBoneSus(input = {}) {
  const { totalCalciumMgDl = null, albuminGDl = 4.0, pthPgMl = null, vitD25NgMl = null, creatinineMgDl = null, ageYears = null, sex = "F", lowestTScore = null, fragilityFracture = false, alendronateFailureOrIntolerance = false } = input;
  const egfr = calculateEgfrCkdEpi2021({ creatinineMgDl, ageYears, sex });
  const correctedCalcium = isPos(totalCalciumMgDl) && isPos(albuminGDl) ? Number((totalCalciumMgDl + 0.8 * (4.0 - albuminGDl)).toFixed(2)) : null;

  let mineralPattern = "Informe Cálcio total, Albumina e PTH para análise do eixo mineral.";
  if (correctedCalcium !== null && isPos(pthPgMl)) {
    if (correctedCalcium > 10.2 && pthPgMl > 65) mineralPattern = "Hipercalcemia PTH-dependente: investigar Hiperparatireoidismo Primário (calciúria 24h; pré-op via OCI 09.02.01.001-8 se cirúrgico).";
    else if (correctedCalcium >= 8.5 && correctedCalcium <= 10.2 && pthPgMl > 65) mineralPattern = "PTH elevado com normocalcemia: afastar causas secundárias (25-OH-VitD < 30, DRC, diurético de alça/lítio) antes de hiperpara primário.";
    else if (correctedCalcium > 10.2 && pthPgMl < 20) mineralPattern = "Hipercalcemia PTH-independente (PTH suprimido): investigar malignidade, intoxicação por VitD ou granulomatose.";
    else if (correctedCalcium < 8.5 && pthPgMl < 20) mineralPattern = "Hipocalcemia com PTH baixo/inapropriado: Hipoparatireoidismo (checar Mg e P; elegível a Calcitriol via LME/CEAF).";
    else mineralPattern = "Eixo Ca/PTH sem desvio primário extremo; correlacionar com 25-OH-VitD e TFGe.";
  }

  const alerts = [];
  if (isPos(vitD25NgMl) && vitD25NgMl < 30) alerts.push(`25-OH-Vitamina D em ${vitD25NgMl} ng/mL (< 30): repor colecalciferol antes de antirreabsortivo potente.`);
  if (egfr !== null && egfr < clinicalParameters.renalThresholds.bisphosphonateStop) alerts.push(`TRAVA RENAL (TFGe ${egfr} mL/min < 35): Alendronato e Zoledronato contraindicados.`);

  let boneDiagnosis = "Sem critério densitométrico/fratura informado.";
  if (fragilityFracture) boneDiagnosis = "Osteoporose estabelecida (fratura por fragilidade).";
  else if (typeof lowestTScore === "number" && Number.isFinite(lowestTScore)) {
    boneDiagnosis = lowestTScore <= -2.5 ? `Osteoporose densitométrica (T-score ${lowestTScore}).` : lowestTScore < -1.0 ? `Osteopenia (T-score ${lowestTScore}) — estratificar FRAX.` : `Densitometria sem osteoporose (T-score ${lowestTScore}).`;
  }

  const lmeNotes = [];
  if (alendronateFailureOrIntolerance || (egfr !== null && egfr < 35 && (fragilityFracture || (typeof lowestTScore === "number" && lowestTScore <= -2.5)))) {
    lmeNotes.push("Instruir LME de 2ª linha na Farmácia Cidadã ES anexando DXA/fratura, reposição de Ca/VitD e falha ou impedimento formal ao Alendronato da UBS.");
  }
  return { egfr, correctedCalcium, mineralPattern, boneDiagnosis, alerts, lmeNotes };
}

export function formatBoneSusOutputs(input, res) {
  return {
    prontuario: [
      "ENDOCRINOLOGIA SUS — METABOLISMO ÓSSEO E MINERAL",
      `Ca corrigido: ${res.correctedCalcium ?? "—"} mg/dL | PTH: ${input.pthPgMl ?? "—"} pg/mL | 25-OH-VitD: ${input.vitD25NgMl ?? "—"} ng/mL | TFGe: ${res.egfr ?? "—"} mL/min`,
      `Eixo mineral: ${res.mineralPattern}`,
      `Diagnóstico ósseo: ${res.boneDiagnosis}`,
      `Alertas:\n${res.alerts.length ? res.alerts.map((a) => `- ${a}`).join("\n") : "- Sem travas renais agudas."}`,
      `RENAME / LME:\n${res.lmeNotes.length ? res.lmeNotes.map((l) => `- ${l}`).join("\n") : "- 1ª linha UBS: Alendronato 70 mg/sem (se TFGe >= 35) + Ca/VitD."}`
    ].join("\n\n"),
    contrarreferencia: [
      "CONTRARREFERÊNCIA ARFT-ES — SAÚDE ÓSSEA NA UBS",
      `1. Quadro: ${res.boneDiagnosis}`,
      "2. UBS: revisar psicotrópicos/quedas, orientar tomada do Alendronato em jejum com água permanecendo ereto por 30-60 min e reencaminhar se nova fratura ou TFGe < 35 mL/min."
    ].join("\n")
  };
}

export function evaluateObesitySus(input = {}) {
  const { weightKg = null, heightCm = null, waistCm = null, yearsClinicalFollowUp = 0, comorbidities = [] } = input;
  const bmi = calculateBmi({ weightKg, heightCm });
  const whr = isPos(waistCm) && isPos(heightCm) ? Number((waistCm / heightCm).toFixed(2)) : null;
  let bmiClass = "Informe peso e estatura válidos.";
  if (bmi !== null) bmiClass = bmi < 25 ? `IMC ${bmi} (Eutrofia)` : bmi < 30 ? `IMC ${bmi} (Sobrepeso)` : bmi < 35 ? `IMC ${bmi} (Obesidade I)` : bmi < 40 ? `IMC ${bmi} (Obesidade II)` : `IMC ${bmi} (Obesidade III)`;

  const hasCom = Array.isArray(comorbidities) && comorbidities.length > 0;
  let susBariatricStatus = "Abaixo dos critérios habituais de cirurgia bariátrica pelo IMC atual.";
  let ociSupport = null;
  if (bmi !== null) {
    if (bmi >= 50 || (bmi >= 40 && yearsClinicalFollowUp >= 2) || (bmi >= 35 && hasCom && yearsClinicalFollowUp >= 2)) {
      susBariatricStatus = `Elegível à Linha de Cirurgia Bariátrica SUS (${bmiClass}).`;
      ociSupport = "Pré-operatório elegível à OCI 09.02.01.001-8 (Avaliação de Risco Cirúrgico).";
    } else if (bmi >= 35) {
      susBariatricStatus = `${bmiClass}: manter registro longitudinal com APS/eMulti até completar >= 2 anos documentados no SUS (atual: ${yearsClinicalFollowUp}a).`;
    }
  }
  if (Array.isArray(comorbidities) && comorbidities.includes("Osteoartrose")) {
    ociSupport = (ociSupport ? ociSupport + " " : "") + "Artropatia de carga: considerar OCI Ortopedia 09.03.01.001-1 ou 09.03.01.002-0.";
  }
  return { bmi, whr, bmiClass, susBariatricStatus, ociSupport };
}

export function formatObesitySusOutputs(input, res) {
  const com = Array.isArray(input.comorbidities) && input.comorbidities.length ? input.comorbidities.join(", ") : "nenhuma";
  return {
    prontuario: [
      "ENDOCRINOLOGIA SUS — OBESIDADE",
      `${res.bmiClass}${res.whr ? ` | Cintura/estatura: ${res.whr}` : ""} | Comorbidades: ${com}`,
      `Linha Bariátrica SUS: ${res.susBariatricStatus}`,
      res.ociSupport ? `OCIs PMAE: ${res.ociSupport}` : null
    ].filter(Boolean).join("\n\n"),
    contrarreferencia: [
      "CONTRARREFERÊNCIA ARFT-ES — UBS / eMulti",
      `1. Status: ${res.susBariatricStatus}`,
      "2. UBS/eMulti: manter registro antropométrico e nutricional periódico em prontuário (comprovação longitudinal SUS) e rastrear apneia/MASLD."
    ].join("\n")
  };
}

export function evaluateLipidsSus(input = {}) {
  const { totalChol = null, hdl = null, triglycerides = null, directLdl = null, riskCategory = "alto" } = input;
  const target = clinicalParameters.lipidTargets[riskCategory] || clinicalParameters.lipidTargets.alto;
  const nonHdl = isPos(totalChol) && isPos(hdl) && totalChol > hdl ? Math.round(totalChol - hdl) : null;
  const calculatedLdl = isPos(directLdl) ? Math.round(directLdl) : isPos(totalChol) && isPos(hdl) && isPos(triglycerides) && triglycerides < 400 ? Math.round(totalChol - hdl - triglycerides / 5) : null;

  const alerts = [];
  if (isPos(triglycerides) && triglycerides >= 500) alerts.push(`HIPERTRIGLICERIDEMIA GRAVE (${triglycerides} mg/dL >= 500): risco de pancreatite — iniciar fibrato (evitar Genfibrozila com estatina) e compensar DM.`);
  else if (isPos(triglycerides) && triglycerides >= 400 && !isPos(directLdl)) alerts.push(`TG >= 400 (${triglycerides}): Friedewald inválido — guiar pelo Não-HDL (< ${target.nonHdl} mg/dL).`);
  if (calculatedLdl !== null) alerts.push(calculatedLdl > target.ldl ? `LDL-c (${calculatedLdl} mg/dL) acima da meta (< ${target.ldl}): otimizar estatina de alta potência (Atorvastatina RENAME/CEAF).` : `LDL-c (${calculatedLdl} mg/dL) na meta (< ${target.ldl}).`);
  if (riskCategory === "muito_alto" || riskCategory === "alto") alerts.push("Se equivalente isquêmico a esclarecer: utilizar OCI 09.02.01.003-4 (Síndrome Coronariana Crônica Inicial).");
  return { target, calculatedLdl, nonHdl, alerts };
}

export function formatLipidsSusOutputs(input, res) {
  return {
    prontuario: [
      "ENDOCRINOLOGIA SUS — DISLIPIDEMIAS",
      `${res.target.label} | LDL-c: ${res.calculatedLdl ?? "TG >= 400"} mg/dL (Meta < ${res.target.ldl}) | Não-HDL: ${res.nonHdl ?? "—"} mg/dL (Meta < ${res.target.nonHdl})`,
      res.alerts.map((a) => `- ${a}`).join("\n")
    ].join("\n\n"),
    contrarreferencia: [
      "CONTRARREFERÊNCIA ARFT-ES — UBS",
      `Alvos: LDL-c < ${res.target.ldl} mg/dL e Não-HDL < ${res.target.nonHdl} mg/dL; repetir perfil em 8-12 semanas após ajuste.`
    ].join("\n")
  };
}
