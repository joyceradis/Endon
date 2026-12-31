import { clinicalParameters, pmaeTransversalOcis } from "../evidence/catalog.js";

function isPositiveNumber(val) {
  return typeof val === "number" && Number.isFinite(val) && val > 0;
}

function isNonNegativeNumber(val) {
  return typeof val === "number" && Number.isFinite(val) && val >= 0;
}

export function calculateEgfrCkdEpi2021({ creatinineMgDl, ageYears, sex }) {
  if (!isPositiveNumber(creatinineMgDl) || !isPositiveNumber(ageYears) || ageYears < 18) {
    return null;
  }
  if (sex !== "F" && sex !== "M") return null;
  const isFemale = sex === "F";
  const kappa = isFemale ? 0.7 : 0.9;
  const alpha = isFemale ? -0.241 : -0.302;
  const sexMult = isFemale ? 1.012 : 1.0;
  const ratio = creatinineMgDl / kappa;
  const egfr =
    142 *
    Math.pow(Math.min(ratio, 1), alpha) *
    Math.pow(Math.max(ratio, 1), -1.2) *
    Math.pow(0.9938, ageYears) *
    sexMult;
  return Math.round(egfr);
}

export function classifyKdigoStage(egfr) {
  if (!isNonNegativeNumber(egfr)) return null;
  if (egfr >= 90) return "G1 (>= 90 mL/min)";
  if (egfr >= 60) return "G2 (60-89 mL/min)";
  if (egfr >= 45) return "G3a (45-59 mL/min)";
  if (egfr >= 30) return "G3b (30-44 mL/min)";
  if (egfr >= 15) return "G4 (15-29 mL/min)";
  return "G5 (< 15 mL/min)";
}

export function calculateBmi({ weightKg, heightCm }) {
  if (!isPositiveNumber(weightKg) || !isPositiveNumber(heightCm) || heightCm < 80) {
    return null;
  }
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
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

/**
 * 1. MOTOR DE DIABETES AMBULATORIAL SUS / SESA-ES + OCIs PMAE (NT 1/2025)
 */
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

  const targets = frail
    ? clinicalParameters.glycemicTargets.frailElderly
    : clinicalParameters.glycemicTargets.standardAdult;

  const egfr = calculateEgfrCkdEpi2021({ creatinineMgDl, ageYears, sex });
  const kdigo = classifyKdigoStage(egfr);

  const recorded = glucoseMap.filter((o) => o && o.status === "recorded" && isNonNegativeNumber(o.value));
  const missing = glucoseMap.filter((o) => o && o.status === "missing").length;
  const unreadable = glucoseMap.filter((o) => o && o.status === "unreadable").length;

  const alerts = [];
  const lmeChecklist = [];
  const ociReferrals = [];

  const hyposL2 = recorded.filter((o) => o.value < clinicalParameters.hypoglycemia.level2Critical);
  const hyposL1 = recorded.filter(
    (o) =>
      o.value >= clinicalParameters.hypoglycemia.level2Critical &&
      o.value < clinicalParameters.hypoglycemia.level1
  );

  if (hyposL2.length > 0) {
    alerts.push(
      `HIPOGLICEMIA NÍVEL 2 (< 54 mg/dL) em ${hyposL2.map((o) => `${o.slot}: ${o.value}`).join(", ")}. Priorizar redução de secretagogo/insulina antes de intensificar metas.`
    );
  } else if (hyposL1.length > 0) {
    alerts.push(
      `Alerta de hipoglicemia (< 70 mg/dL) em ${hyposL1.map((o) => `${o.slot}: ${o.value}`).join(", ")}. Revisar horários de refeição e dose prévia.`
    );
  }

  const fasting = recorded.find((o) => o.slot === "jejum");
  const dawn = recorded.find((o) => o.slot === "madrugada");

  if (fasting && fasting.value > targets.fastingMax && nphNight > 0 && !nphNightAt22h) {
    alerts.push(
      `Jejum elevado (${fasting.value} mg/dL) com NPH noturna aplicada no jantar: transferir NPH noturna para 22h (ao deitar) e solicitar glicemia às 03h para excluir hipoglicemia noturna.`
    );
  }
  if (dawn && dawn.value < 70 && fasting && fasting.value > targets.fastingMax) {
    alerts.push(
      `Hipoglicemia às 03h (${dawn.value} mg/dL) com hiperglicemia de jejum (${fasting.value} mg/dL): provável excesso de NPH noturna — reduzir dose da noite.`
    );
  }

  if (isPositiveNumber(a1c) && a1c >= 8.0 && recorded.filter((o) => String(o.slot).startsWith("pos-")).length === 0) {
    alerts.push(
      `HbA1c em ${a1c}% sem leituras pós-prandiais registradas: orientar mapa com medidas 2h após principais refeições na UBS.`
    );
  }
  if (unreadable > 0) {
    alerts.push(
      `${unreadable} registro(s) ilegível(is) no caderninho: reforçar padronização da anotação com equipe da UBS/família.`
    );
  }

  const rThresh = clinicalParameters.renalThresholds;
  if (egfr !== null) {
    if (metforminDoseMg > 0 && egfr < rThresh.metforminStop) {
      alerts.push(`SUSPENDER Metformina: TFGe ${egfr} mL/min (< 30, risco de acidose láctica).`);
    } else if (metforminDoseMg > 1000 && egfr < rThresh.metforminReduceMax1000) {
      alerts.push(
        `REDUZIR Metformina de ${metforminDoseMg} mg/dia para máx. 1.000 mg/dia (TFGe ${egfr} mL/min em estágio G3b).`
      );
    }
    if (onGlibenclamide && (egfr < rThresh.sulfonylureaStopOrAvoid || (isPositiveNumber(ageYears) && ageYears >= 65) || frail)) {
      alerts.push(
        `Suspender Glibenclamida: risco elevado de hipoglicemia grave prolongada (TFGe ${egfr} mL/min / perfil etário).`
      );
    }
  } else if (onGlibenclamide && ((isPositiveNumber(ageYears) && ageYears >= 65) || frail)) {
    alerts.push("Suspender Glibenclamida em idoso/frágil pelo risco de hipoglicemia prolongada.");
  }

  const totalBasal =
    (isPositiveNumber(nphMorning) ? nphMorning : 0) +
    (isPositiveNumber(nphLunch) ? nphLunch : 0) +
    (isPositiveNumber(nphNight) ? nphNight : 0);
  const totalRegular = isPositiveNumber(regularTotal) ? regularTotal : 0;
  const totalInsulin = totalBasal + totalRegular;

  let tdiPerKg = null;
  let basalPerKg = null;
  if (isPositiveNumber(weightKg) && totalInsulin > 0) {
    tdiPerKg = Number((totalInsulin / weightKg).toFixed(2));
    basalPerKg = Number((totalBasal / weightKg).toFixed(2));
    if (
      basalPerKg > clinicalParameters.insulin.overbasalizationUiPerKg &&
      (!isPositiveNumber(a1c) || a1c > 7.5)
    ) {
      alerts.push(
        `Sobreinsulinização basal provável (NPH ${totalBasal} UI = ${basalPerKg} UI/kg/dia > 0,5 UI/kg/dia): inspecionar lipodistrofia, homogeneização da NPH e cobertura prandial antes de elevar basal.`
      );
    }
  }

  // Pré-checagem LME Farmácia Cidadã ES / PCDT MS
  if (
    (hasEstablishedCvd && isPositiveNumber(ageYears) && ageYears >= 40) ||
    (isPositiveNumber(ageYears) && ageYears >= 65) ||
    (egfr !== null && egfr >= rThresh.dapagliflozinCardioRenalMin && egfr < 60)
  ) {
    const renalOk = egfr === null || egfr >= rThresh.dapagliflozinCardioRenalMin;
    if (renalOk) {
      lmeChecklist.push(
        "Elegibilidade potencial a Dapagliflozina 10 mg (CEAF/Farmácia Cidadã): registrar uso prévio otimizado de Metformina (ou intolerância), presença de DCV estabelecida/DRC/faixa etária e TFGe compatível com o PCDT MS vigente."
      );
    }
  }

  if ((hyposL2.length > 0 || (dawn && dawn.value < 70)) && totalBasal > 0 && nphNightAt22h) {
    lmeChecklist.push(
      "Critério potencial para Análogo de Insulina (Farmácia Cidadã ES): registrar tempo de uso otimizado de NPH às 22h, exclusão de lipodistrofia/erro técnico, episódios de hipoglicemia grave/noturna e mapa de automonitorização."
    );
  }

  // Integração PMAE / OCIs (Nota Técnica nº 1/2025-DAET/SAES/MS)
  if (retinopathyPending) {
    const ret = pmaeTransversalOcis.diabeticRetinopathy;
    ociReferrals.push(
      `${ret.code} — ${ret.name}: pacote único obrigatório com consulta oftalmológica + mapeamento de retina + retinografia colorida binocular + biomicroscopia de fundo de olho + tonometria.`
    );
  }
  if (suspectedHeartFailureOrCad) {
    const scc = pmaeTransversalOcis.chronicCoronaryInitial;
    const hf = pmaeTransversalOcis.heartFailure;
    ociReferrals.push(
      `Investigação cardiológica PMAE: considerar ${scc.code} (${scc.name}) se suspeita isquêmica, ou ${hf.code} (${hf.name}, inclui BNP/NT-proBNP + Holter + ECG; Eco opcional) se suspeita de IC.`
    );
  }

  return {
    egfr,
    kdigo,
    targets,
    totalBasal,
    totalRegular,
    totalInsulin,
    tdiPerKg,
    basalPerKg,
    stats: { recorded: recorded.length, missing, unreadable },
    alerts,
    lmeChecklist,
    ociReferrals
  };
}

export function formatDiabetesSusOutputs(input, res) {
  const header = [
    isPositiveNumber(input.ageYears) ? `Idade: ${input.ageYears}a (${input.sex || "F"})` : null,
    input.frail ? "Perfil: idoso frágil" : null,
    isPositiveNumber(input.weightKg) ? `Peso: ${input.weightKg} kg` : null,
    isPositiveNumber(input.a1c) ? `HbA1c: ${input.a1c}%` : null,
    isPositiveNumber(input.creatinineMgDl)
      ? `Cr: ${input.creatinineMgDl} mg/dL (TFGe CKD-EPI: ${res.egfr ?? "—"} mL/min${res.kdigo ? ` · ${res.kdigo}` : ""})`
      : null,
    res.totalInsulin > 0
      ? `Insulina: NPH ${input.nphMorning || 0}-${input.nphLunch || 0}-${input.nphNight || 0} UI (${input.nphNightAt22h ? "22h" : "jantar"}) + Reg ${res.totalRegular} UI/d${res.tdiPerKg ? ` [${res.tdiPerKg} UI/kg/d]` : ""}`
      : null
  ]
    .filter(Boolean)
    .join(" | ");

  const mapLine = (input.glucoseMap || [])
    .map((o) => {
      if (o.status === "recorded") return `${o.slot}: ${o.value} mg/dL`;
      if (o.status === "unreadable") return `${o.slot}: ilegível`;
      return null;
    })
    .filter(Boolean)
    .join(" · ");

  const alertText = res.alerts.length
    ? res.alerts.map((a) => `- ${a}`).join("
")
    : "- Sem alertas críticos de hipoglicemia ou ajuste renal imediato pelos dados informados.";

  const lmeText = res.lmeChecklist.length
    ? res.lmeChecklist.map((l) => `- ${l}`).join("
")
    : "- Sem gatilho adicional imediato de LME pelos campos informados.";

  const ociText = res.ociReferrals.length
    ? res.ociReferrals.map((o) => `- ${o}`).join("
")
    : "- Sem encaminhamento transversal OCI/PMAE assinalado nesta sessão.";

  return {
    prontuario: [
      "ENDOCRINOLOGIA SUS — AVALIAÇÃO ESTRUTURADA DE DIABETES (03.01.01.007-2 / 03.01.01.030-7)",
      `Dados objetivos: ${header || "Não informados"}`,
      `Mapa glicêmico (${res.stats.recorded} medidos, ${res.stats.missing} ausentes, ${res.stats.unreadable} ilegíveis): ${mapLine || "sem leituras numéricas"}`,
      `Metas pactuadas: HbA1c ${res.targets.a1cLabel} | Jejum/pré ${res.targets.fastingMin}-${res.targets.fastingMax} mg/dL | Pós-prandial < ${res.targets.postPrandialMax} mg/dL`,
      `Segurança e titulação:
${alertText}`,
      `Pré-auditoria LME / Farmácia Cidadã ES:
${lmeText}`,
      `Ofertas de Cuidados Integrados (PMAE / NT 1/2025):
${ociText}`
    ].join("

"),

    contrarreferencia: [
      "CONTRARREFERÊNCIA ARFT-ES — PLANO COMPARTILHADO COM APS / UBS",
      `1. Síntese clínica: ${header || "Em avaliação"}`,
      `2. Alvos terapêuticos: HbA1c ${res.targets.a1cLabel}; glicemia pré-prandial ${res.targets.fastingMin}-${res.targets.fastingMax} mg/dL; pós-prandial < ${res.targets.postPrandialMax} mg/dL.`,
      "3. Seguimento na UBS: revisar técnica de aplicação (homogeneização suave da NPH e rodízio de sítios), garantir insumos de automonitorização, exame anual dos pés, regulação de retinopatia via OCI 09.05.01.004-3 quando pendente e renovar HbA1c, Creatinina e RAC a cada 3-6 meses.",
      "4. Critérios de retorno/prioridade: hipoglicemias < 54 mg/dL ou noturnas recorrentes, queda de TFGe < 30 mL/min ou descontrole persistente apesar de adesão validada."
    ].join("
")
  };
}

/**
 * 2. MOTOR DE TIREOIDE SUS (ACR TI-RADS 2017 + BETHESDA + LEVOTIROXINA + OCIs TRANSVERSAIS)
 */
export function evaluateThyroidSus(input = {}) {
  const {
    composition = "solid",
    echogenicity = "hypo",
    shape = "wider",
    margin = "smooth_ill",
    foci = [],
    maxDiameterCm = null,
    bethesda = "none",
    tsh = null,
    freeT4 = null,
    weightKg = null,
    ageYears = null,
    coronaryDisease = false,
    pregnant = false,
    gravesOrbitopathyThreat = false
  } = input;

  let points = 0;
  let trLevel = "TR1";
  if (composition === "cystic" || composition === "spongiform") {
    points = 0;
    trLevel = "TR1";
  } else {
    const compPts = { mixed: 1, solid: 2 }[composition] ?? 0;
    const echoPts = { anechoic: 0, iso_hyper: 1, hypo: 2, very_hypo: 3 }[echogenicity] ?? 0;
    const shapePts = { wider: 0, taller: 3 }[shape] ?? 0;
    const marginPts = { smooth_ill: 0, lobulated_irregular: 2, extrathyroidal: 3 }[margin] ?? 0;
    const fociMap = { none_comet: 0, macro: 1, rim: 2, punctate: 3 };
    const uniqueFoci = [...new Set(Array.isArray(foci) ? foci : [])];
    const fociPts = uniqueFoci.reduce((acc, f) => acc + (fociMap[f] ?? 0), 0);
    points = compPts + echoPts + shapePts + marginPts + fociPts;

    if (points <= 1) trLevel = "TR1";
    else if (points === 2) trLevel = "TR2";
    else if (points === 3) trLevel = "TR3";
    else if (points <= 6) trLevel = "TR4";
    else trLevel = "TR5";
  }

  let noduleAction = "Nódulo benigno/não suspeito (TR1/TR2): sem indicação de PAAF por critério ecográfico.";
  if (trLevel === "TR3" || trLevel === "TR4" || trLevel === "TR5") {
    const rule = clinicalParameters.tiRadsCutoffsCm[trLevel];
    if (!isPositiveNumber(maxDiameterCm)) {
      noduleAction = `${trLevel} (${points} pts): informe o maior diâmetro (cm) para definir PAAF (>= ${rule.fna} cm) vs. seguimento (>= ${rule.followUp} cm).`;
    } else if (maxDiameterCm >= rule.fna) {
      noduleAction = `INDICAR PAAF GUIADA POR USG (procedimento avulso SIGTAP, pois a 1ª etapa PMAE/NT 1/2025 não inclui OCI própria de tiroide): ${trLevel} (${points} pts) com diâmetro ${maxDiameterCm} cm (>= ${rule.fna} cm).`;
    } else if (maxDiameterCm >= rule.followUp) {
      noduleAction = `Sem indicação de PAAF atual (${trLevel}, ${maxDiameterCm} cm < ${rule.fna} cm). Seguimento ecográfico sugerido em ${rule.schedule}.`;
    } else {
      noduleAction = `${trLevel} (${maxDiameterCm} cm < ${rule.followUp} cm): abaixo do limiar habitual de PAAF e de vigilância estrita; individualizar se alto risco clínico.`;
    }
  }

  if (isPositiveNumber(tsh) && tsh < 0.4 && isPositiveNumber(maxDiameterCm) && maxDiameterCm >= 1.0) {
    noduleAction += " Atenção: TSH suprimido (< 0,4 mUI/L) — considerar cintilografia antes de PAAF para afastar nódulo autônomo hiperfuncionante.";
  }

  const bethesdaMap = {
    none: null,
    I: "Bethesda I (Não diagnóstico/insatisfatório): repetir PAAF guiada por USG (habitualmente após 4-12 semanas).",
    II: "Bethesda II (Benigno): seguimento clínico/ecográfico; passível de acompanhamento compartilhado com a UBS se sem sintomas compressivos.",
    III: "Bethesda III (AUS): repetir PAAF ou individualizar conforme risco ecográfico (TI-RADS) e clínico.",
    IV: "Bethesda IV (Neoplasia folicular): encaminhar à Cirurgia de Cabeça e Pescoço (considerar OCI 09.02.01.001-8 Avaliação de Risco Cirúrgico no pré-operatório).",
    V: "Bethesda V (Suspeito para malignidade): encaminhar à Cirurgia de Cabeça e Pescoço (pré-operatório via OCI 09.02.01.001-8 se indicado).",
    VI: "Bethesda VI (Maligno): encaminhar à Cirurgia de Cabeça e Pescoço com estadiamento cervical ecográfico (pré-operatório via OCI 09.02.01.001-8 se indicado)."
  };
  const bethesdaGuidance = bethesdaMap[bethesda] ?? null;

  let lt4Plan = null;
  if (coronaryDisease || (isPositiveNumber(ageYears) && ageYears >= 65)) {
    lt4Plan =
      "Idoso (>= 65a) ou cardiopatia coronariana: iniciar Levotiroxina em dose baixa (12,5 a 25 mcg/dia em jejum) e titular lentamente a cada 4-6 semanas.";
  } else if (pregnant) {
    lt4Plan =
      "Gestação: se já usa Levotiroxina, elevar dose total semanal em ~20-30% (ex.: +2 comprimidos/semana) imediatamente e monitorar TSH a cada 4 semanas até metade da gestação.";
  } else if (isPositiveNumber(weightKg)) {
    const fullDose = Math.round((weightKg * 1.6) / 12.5) * 12.5;
    if (isPositiveNumber(tsh) && tsh >= 4.5 && tsh < 10 && (!isPositiveNumber(freeT4) || freeT4 >= 0.7)) {
      lt4Plan = `Hipotireoidismo subclínico (TSH ${tsh} mUI/L < 10): avaliar sintomas, anti-TPO, risco CV ou desejo gestacional; se tratar, dose inicial parcial (25-50 mcg/dia) é geralmente preferível à reposição plena (${fullDose} mcg/dia).`;
    } else {
      lt4Plan = `Dose de reposição plena estimada (~1,6 mcg/kg para ${weightKg} kg): ~${fullDose} mcg/dia em jejum (30-60 min antes do café), reavaliando TSH em 6-8 semanas.`;
    }
  }

  let ociNote = null;
  if (gravesOrbitopathyThreat) {
    const neuro = pmaeTransversalOcis.neuroOphthalmology;
    ociNote = `${neuro.code} — ${neuro.name}: indicada para avaliação de neuropatia óptica distireoidiana (inclui campimetria, teste de visão de cores, tonometria e fundo de olho).`;
  }

  return {
    points,
    trLevel,
    noduleAction,
    bethesdaGuidance,
    lt4Plan,
    ociNote
  };
}

export function formatThyroidSusOutputs(input, res) {
  return {
    prontuario: [
      "ENDOCRINOLOGIA SUS — AVALIAÇÃO ESTRUTURADA (EIXO TIREOIDIANO / NÓDULOS)",
      `Função hormonal: TSH ${input.tsh ?? "—"} mUI/L | T4L ${input.freeT4 ?? "—"} ng/dL`,
      `Classificação ecográfica (ACR TI-RADS 2017): ${res.trLevel} (${res.points} pontos) · Maior diâmetro: ${input.maxDiameterCm ?? "—"} cm`,
      `Conduta nodular: ${res.noduleAction}`,
      res.bethesdaGuidance ? `Citologia prévia: ${res.bethesdaGuidance}` : null,
      res.lt4Plan ? `Plano de Levotiroxina: ${res.lt4Plan}` : null,
      res.ociNote ? `Encaminhamento OCI/PMAE: ${res.ociNote}` : null
    ]
      .filter(Boolean)
      .join("

"),

    contrarreferencia: [
      "CONTRARREFERÊNCIA ARFT-ES — ORIENTAÇÃO PARA APS / UBS",
      `1. Estratificação do nódulo: ${res.trLevel} (${res.points} pts) — ${res.noduleAction}`,
      res.lt4Plan ? `2. Manejo funcional: ${res.lt4Plan}` : "2. Manejo funcional: manter vigilância de TSH conforme quadro clínico.",
      "3. Orientação na UBS: garantir tomada da Levotiroxina em jejum com água (longe de carbonato de cálcio, sulfato ferroso e omeprazol por 4h) e reencaminhar se crescimento nodular significativo (>= 20% em 2 dimensões com >= 2 mm), disfagia/disfonia ou citologia Bethesda III-VI."
    ].join("
")
  };
}

/**
 * 3. MOTOR DE METABOLISMO ÓSSEO E MINERAL SUS
 */
export function evaluateBoneSus(input = {}) {
  const {
    totalCalciumMgDl = null,
    albuminGDl = 4.0,
    pthPgMl = null,
    vitD25NgMl = null,
    creatinineMgDl = null,
    ageYears = null,
    sex = "F",
    lowestTScore = null,
    fragilityFracture = false,
    alendronateFailureOrIntolerance = false
  } = input;

  const egfr = calculateEgfrCkdEpi2021({ creatinineMgDl, ageYears, sex });

  let correctedCalcium = null;
  if (isPositiveNumber(totalCalciumMgDl) && isPositiveNumber(albuminGDl)) {
    correctedCalcium = Number((totalCalciumMgDl + 0.8 * (4.0 - albuminGDl)).toFixed(2));
  }

  const alerts = [];
  const lmeNotes = [];

  let mineralPattern = "Informe Cálcio total, Albumina e PTH para análise integrada do metabolismo mineral.";
  if (correctedCalcium !== null && isPositiveNumber(pthPgMl)) {
    if (correctedCalcium > 10.2 && pthPgMl > 65) {
      mineralPattern =
        "Hipercalcemia PTH-dependente (Ca corrigido > 10,2 mg/dL com PTH elevado/inapropriadamente normal): investigar Hiperparatireoidismo Primário (solicitar calciúria de 24h / relação Ca/Cr urinária para afastar HHF e avaliar indicação cirúrgica — pré-operatório elegível à OCI 09.02.01.001-8).";
    } else if (correctedCalcium <= 10.2 && correctedCalcium >= 8.5 && pthPgMl > 65) {
      mineralPattern =
        "Normocalcemia com PTH elevado: afastar causas secundárias primeiro (deficiência de 25-OH-Vitamina D < 30 ng/mL, DRC com TFGe < 60 mL/min, uso de furosemida/lítio ou baixa ingesta cálcica) antes de firmar hiperparatireoidismo primário normocalcêmico.";
    } else if (correctedCalcium > 10.2 && pthPgMl < 20) {
      mineralPattern =
        "Hipercalcemia PTH-independente (PTH suprimido): investigar malignidade, intoxicação por vitamina D, doença granulomatosa ou tiazídico.";
    } else if (correctedCalcium < 8.5 && pthPgMl < 20) {
      mineralPattern =
        "Hipocalcemia com PTH baixo/inapropriado: padrão compatível com Hipoparatireoidismo (checar magnésio sérico, fósforo e histórico cirúrgico cervical; elegível a Calcitriol via LME/CEAF).";
    } else {
      mineralPattern = "Eixo cálcio/PTH sem desvio primário extremo pelos valores inseridos; correlacionar com 25-OH-Vitamina D e função renal.";
    }
  }

  if (isPositiveNumber(vitD25NgMl) && vitD25NgMl < 20) {
    alerts.push(
      `Deficiência de 25-OH-Vitamina D (${vitD25NgMl} ng/mL < 20): corrigir estoque de colecalciferol antes de iniciar antirreabsortivo potente (prevenir hipocalcemia).`
    );
  } else if (isPositiveNumber(vitD25NgMl) && vitD25NgMl < 30) {
    alerts.push(
      `Insuficiência de 25-OH-Vitamina D (${vitD25NgMl} ng/mL < 30): em osteoporose/alto risco de fratura, otimizar colecalciferol para alvo >= 30 ng/mL.`
    );
  }

  let boneDiagnosis = "Sem critério densitométrico/fratura informado.";
  if (fragilityFracture && typeof lowestTScore === "number" && Number.isFinite(lowestTScore) && lowestTScore <= -2.5) {
    boneDiagnosis = `Osteoporose grave/estabelecida (T-score ${lowestTScore} associado a fratura por fragilidade).`;
  } else if (fragilityFracture) {
    boneDiagnosis = "Osteoporose clínica estabelecida por fratura de fragilidade (independentemente do T-score isolado).";
  } else if (typeof lowestTScore === "number" && Number.isFinite(lowestTScore)) {
    if (lowestTScore <= -2.5) boneDiagnosis = `Osteoporose densitométrica (menor T-score: ${lowestTScore}).`;
    else if (lowestTScore < -1.0) boneDiagnosis = `Osteopenia / baixa massa óssea (menor T-score: ${lowestTScore}) — estratificar risco clínico/FRAX.`;
    else boneDiagnosis = `Densitometria dentro da faixa esperada (T-score: ${lowestTScore}).`;
  }

  if (egfr !== null && egfr < clinicalParameters.renalThresholds.bisphosphonateStop) {
    alerts.push(
      `TRAVA RENAL (TFGe ${egfr} mL/min < 35): Alendronato e Ácido Zoledrônico são habitualmente contraindicados. Avaliar distúrbio mineral e ósseo da DRC (DMO-DRC) e alternativa segura conforme PCDT/CEAF.`
    );
  }

  if (
    alendronateFailureOrIntolerance ||
    (egfr !== null && egfr < 35 && (fragilityFracture || (typeof lowestTScore === "number" && lowestTScore <= -2.5)))
  ) {
    lmeNotes.push(
      "Instrução de LME (Farmácia Cidadã ES — Osteoporose): registrar em laudo o T-score/laudo de DXA ou radiografia da fratura vertebral/fêmur, adequação prévia de cálcio + colecalciferol e motivo objetivo de impedimento/falha ao Alendronato da RENAME básica (intolerância esofágica, TFGe < 35 mL/min ou nova fratura após >= 12 meses de uso regular)."
    );
  }

  return {
    egfr,
    correctedCalcium,
    mineralPattern,
    boneDiagnosis,
    alerts,
    lmeNotes
  };
}

export function formatBoneSusOutputs(input, res) {
  const alertText = res.alerts.length ? res.alerts.map((a) => `- ${a}`).join("
") : "- Sem travas renais ou metabólicas agudas identificadas.";
  const lmeText = res.lmeNotes.length ? res.lmeNotes.map((l) => `- ${l}`).join("
") : "- Primeira linha habitual na UBS: Alendronato 70 mg/sem (se TFGe >= 35 mL/min e sem doença esofágica) + aporte adequado de cálcio e colecalciferol.";

  return {
    prontuario: [
      "ENDOCRINOLOGIA SUS — METABOLISMO ÓSSEO E MINERAL",
      `Laboratório mineral: Ca total ${input.totalCalciumMgDl ?? "—"} mg/dL | Albumina ${input.albuminGDl ?? "—"} g/dL -> Ca corrigido: ${res.correctedCalcium ?? "—"} mg/dL | PTH: ${input.pthPgMl ?? "—"} pg/mL | 25-OH-VitD: ${input.vitD25NgMl ?? "—"} ng/mL | TFGe: ${res.egfr ?? "—"} mL/min`,
      `Análise do eixo Ca/PTH: ${res.mineralPattern}`,
      `Status ósseo: ${res.boneDiagnosis}`,
      `Alertas de segurança:
${alertText}`,
      `Direcionamento RENAME / Farmácia Cidadã ES:
${lmeText}`
    ].join("

"),

    contrarreferencia: [
      "CONTRARREFERÊNCIA ARFT-ES — SAÚDE ÓSSEA NA APS / UBS",
      `1. Diagnóstico atual: ${res.boneDiagnosis}`,
      "2. Medidas essenciais na UBS: revisão de fármacos indutores de queda (benzodiazepínicos, anti-hipertensivos com hipotensão ortostática), fortalecimento muscular/equilíbrio, administração correta do Alendronato (em jejum com copo cheio de água, permanecendo ereto por 30-60 min) quando prescrito.",
      "3. Reencaminhar se: nova fratura por fragilidade em vigência de tratamento, hipercalcemia persistente ou queda da TFGe < 35 mL/min."
    ].join("
")
  };
}

/**
 * 4. MOTOR DE OBESIDADE E LINHA DE CUIDADO BARIÁTRICA SUS + OCIs PRÉ-OP / ORTOPEDIA
 */
export function evaluateObesitySus(input = {}) {
  const {
    weightKg = null,
    heightCm = null,
    waistCm = null,
    yearsClinicalFollowUp = 0,
    comorbidities = []
  } = input;

  const bmi = calculateBmi({ weightKg, heightCm });
  const whr = isPositiveNumber(waistCm) && isPositiveNumber(heightCm)
    ? Number((waistCm / heightCm).toFixed(2))
    : null;

  let bmiClass = "Informe peso e estatura válidos.";
  if (bmi !== null) {
    if (bmi < 25) bmiClass = `Eutrofia / baixo peso (IMC ${bmi} kg/m²)`;
    else if (bmi < 30) bmiClass = `Sobrepeso (IMC ${bmi} kg/m²)`;
    else if (bmi < 35) bmiClass = `Obesidade Grau I (IMC ${bmi} kg/m²)`;
    else if (bmi < 40) bmiClass = `Obesidade Grau II (IMC ${bmi} kg/m²)`;
    else if (bmi < 50) bmiClass = `Obesidade Grau III / Grave (IMC ${bmi} kg/m²)`;
    else bmiClass = `Obesidade Grau III / Superobesidade (IMC ${bmi} kg/m² >= 50)`;
  }

  const hasComorb = Array.isArray(comorbidities) && comorbidities.length > 0;
  let susBariatricStatus = "Abaixo dos critérios habituais de cirurgia bariátrica pelo IMC atual.";
  let ociSupport = null;

  if (bmi !== null) {
    if (bmi >= 50) {
      susBariatricStatus =
        "Elegível à avaliação na Linha de Cuidado de Cirurgia Bariátrica SUS por IMC >= 50 kg/m² (consolidar avaliação multiprofissional e rastreio secundário/psiquiátrico).";
      ociSupport = `Pré-operatório elegível à ${pmaeTransversalOcis.surgicalRisk.code} (${pmaeTransversalOcis.surgicalRisk.name}).`;
    } else if (bmi >= 40) {
      if (yearsClinicalFollowUp >= 2) {
        susBariatricStatus =
          "Elegível à Linha Cirúrgica Bariátrica SUS: IMC >= 40 kg/m² com refratariedade após >= 2 anos de acompanhamento clínico longitudinal documentado.";
        ociSupport = `Pré-operatório elegível à ${pmaeTransversalOcis.surgicalRisk.code} (${pmaeTransversalOcis.surgicalRisk.name}).`;
      } else {
        susBariatricStatus = `IMC >= 40 kg/m² (${bmi}), porém tempo documentado de tratamento clínico informado (${yearsClinicalFollowUp} anos) < 2 anos exigidos habitualmente na portaria SUS — manter registro longitudinal com APS/eMulti.`;
      }
    } else if (bmi >= 35 && hasComorb) {
      if (yearsClinicalFollowUp >= 2) {
        susBariatricStatus = `Elegível à Linha Cirúrgica Bariátrica SUS: IMC 35-39,9 kg/m² (${bmi}) associado a comorbidades (${comorbidities.join(", ")}) e >= 2 anos de tratamento clínico.`;
        ociSupport = `Pré-operatório elegível à ${pmaeTransversalOcis.surgicalRisk.code} (${pmaeTransversalOcis.surgicalRisk.name}).`;
      } else {
        susBariatricStatus = `IMC ${bmi} kg/m² com comorbidades (${comorbidities.join(", ")}), aguardando completar tempo mínimo longitudinal documentado (informado: ${yearsClinicalFollowUp} anos).`;
      }
    }
  }

  if (Array.isArray(comorbidities) && comorbidities.includes("Osteoartrose")) {
    ociSupport = (ociSupport ? ociSupport + " " : "") + "Para documentação de artropatia grave de carga: considerar OCI Ortopedia 09.03.01.001-1 (com Radiologia) ou 09.03.01.002-0 (com Radiologia e USG articular).";
  }

  return { bmi, whr, bmiClass, susBariatricStatus, ociSupport };
}

export function formatObesitySusOutputs(input, res) {
  const comorbText = Array.isArray(input.comorbidities) && input.comorbidities.length
    ? input.comorbidities.join(", ")
    : "nenhuma selecionada";
  return {
    prontuario: [
      "ENDOCRINOLOGIA SUS — OBESIDADE E RISCO CARDIOMETABÓLICO",
      `Antropometria: Peso ${input.weightKg ?? "—"} kg | Estatura ${input.heightCm ?? "—"} cm | IMC: ${res.bmi ?? "—"} kg/m² (${res.bmiClass})${res.whr ? ` | Relação cintura/estatura: ${res.whr}` : ""}`,
      `Comorbidades associadas: ${comorbText}`,
      `Linha de Cuidado Cirúrgica SUS: ${res.susBariatricStatus}`,
      res.ociSupport ? `Integração PMAE / OCIs (NT 1/2025): ${res.ociSupport}` : null
    ].filter(Boolean).join("

"),
    contrarreferencia: [
      "CONTRARREFERÊNCIA ARFT-ES — LINHA DE CUIDADO DO SOBREPESO E OBESIDADE (APS / eMulti)",
      `1. Estratificação atual: ${res.bmiClass} | Comorbidades: ${comorbText}.`,
      `2. Parecer sobre linha cirúrgica: ${res.susBariatricStatus}`,
      "3. Pactuação com UBS/eMulti: manter registro mensal/bimestral antropométrico e nutricional em prontuário (essencial para comprovação longitudinal no SUS), rastrear apneia do sono/MASLD e evitar fármacos obesogênicos quando houver substituto."
    ].join("
")
  };
}

/**
 * 5. MOTOR DE DISLIPIDEMIAS E RISCO CARDIOVASCULAR SUS + OCIs CARDIOLOGIA
 */
export function evaluateLipidsSus(input = {}) {
  const {
    totalChol = null,
    hdl = null,
    triglycerides = null,
    directLdl = null,
    riskCategory = "alto"
  } = input;

  const target = clinicalParameters.lipidTargets[riskCategory] || clinicalParameters.lipidTargets.alto;

  const nonHdl = isPositiveNumber(totalChol) && isPositiveNumber(hdl) && totalChol > hdl
    ? Math.round(totalChol - hdl)
    : null;

  let calculatedLdl = null;
  if (isPositiveNumber(directLdl)) {
    calculatedLdl = Math.round(directLdl);
  } else if (
    isPositiveNumber(totalChol) &&
    isPositiveNumber(hdl) &&
    isPositiveNumber(triglycerides) &&
    triglycerides < 400
  ) {
    calculatedLdl = Math.round(totalChol - hdl - triglycerides / 5);
  }

  const alerts = [];
  if (isPositiveNumber(triglycerides) && triglycerides >= 500) {
    alerts.push(
      `HIPERTRIGLICERIDEMIA GRAVE (${triglycerides} mg/dL >= 500): risco agudo de pancreatite — priorizar restrição de gorduras/álcool, compensação glicêmica e início de fibrato (ex.: Ciprofibrato/Fenofibrato via RENAME/CEAF; evitar Genfibrozila associada a estatina pelo risco de rabdomiólise).`
    );
  } else if (isPositiveNumber(triglycerides) && triglycerides >= 400 && !isPositiveNumber(directLdl)) {
    alerts.push(
      `Triglicerídeos >= 400 mg/dL (${triglycerides}): fórmula de Friedewald inválida — guiar meta pelo Colesterol Não-HDL (< ${target.nonHdl} mg/dL) ou LDL direto.`
    );
  }

  if (calculatedLdl !== null && calculatedLdl > target.ldl) {
    alerts.push(
      `LDL-c (${calculatedLdl} mg/dL) acima da meta para ${target.label} (< ${target.ldl} mg/dL): otimizar estatina de alta potência (ex.: Atorvastatina 40-80 mg via RENAME municipal/CEAF) e adesão.`
    );
  } else if (calculatedLdl !== null) {
    alerts.push(`LDL-c (${calculatedLdl} mg/dL) dentro da meta proposta (< ${target.ldl} mg/dL).`);
  }

  if (nonHdl !== null && nonHdl > target.nonHdl) {
    alerts.push(`Colesterol Não-HDL (${nonHdl} mg/dL) acima da meta secundária (< ${target.nonHdl} mg/dL).`);
  }

  if (riskCategory === "muito_alto" || riskCategory === "alto") {
    alerts.push(
      `Se houver angina estável/equivalente isquêmico a esclarecer: utilizar OCI ${pmaeTransversalOcis.chronicCoronaryInitial.code} (${pmaeTransversalOcis.chronicCoronaryInitial.name}) em vez de exames isolados.`
    );
  }

  return {
    target,
    calculatedLdl,
    nonHdl,
    alerts
  };
}

export function formatLipidsSusOutputs(input, res) {
  return {
    prontuario: [
      "ENDOCRINOLOGIA SUS — PERFIL LIPÍDICO E RISCO CARDIOVASCULAR",
      `Categoria: ${res.target.label}`,
      `Laboratório: CT ${input.totalChol ?? "—"} | HDL ${input.hdl ?? "—"} | TG ${input.triglycerides ?? "—"} | LDL-c: ${res.calculatedLdl ?? "não calculável (TG >= 400)"} mg/dL | Não-HDL: ${res.nonHdl ?? "—"} mg/dL`,
      `Alvos: LDL-c < ${res.target.ldl} mg/dL | Não-HDL < ${res.target.nonHdl} mg/dL`,
      `Conduta e alertas:
${res.alerts.map((a) => `- ${a}`).join("
")}`
    ].join("

"),
    contrarreferencia: [
      "CONTRARREFERÊNCIA ARFT-ES — CONTROLE LIPÍDICO NA UBS",
      `1. Alvos terapêuticos: LDL-c < ${res.target.ldl} mg/dL e Não-HDL < ${res.target.nonHdl} mg/dL.`,
      "2. Monitorização na APS: reavaliar perfil lipídico em 8-12 semanas após ajuste de estatina/fibrato; dosar CPK e transaminases apenas se sintomas musculares ou hepatopatia basal (evitar suspensão indevida de estatina em prevenção secundária)."
    ].join("
")
  };
}
