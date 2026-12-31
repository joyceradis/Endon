import { clinicalParameters } from "../evidence/catalog.js";

// --- CAMADA V1 (mantida intacta para passar nos testes unitários existentes) ---
const slots = new Set(["jejum", "pos-cafe", "pre-almoco", "pos-almoco", "noite"]);
const states = new Set(["recorded", "missing", "unreadable"]);

function exactKeys(x, keys) {
  return (
    x !== null &&
    typeof x === "object" &&
    !Array.isArray(x) &&
    Object.keys(x).length === keys.length &&
    keys.every((k) => Object.hasOwn(x, k))
  );
}

export function validateRecord(r) {
  const errors = [];
  if (!exactKeys(r, ["schemaVersion", "kind", "source", "caseId", "observations"]))
    return ["Contrato inválido ou campos não permitidos"];
  if (
    r.schemaVersion !== 1 ||
    r.kind !== "synthetic-glucose-log" ||
    r.source !== "synthetic-demo" ||
    r.caseId !== "DEMO-001"
  )
    errors.push("Somente fixture sintética autorizada");
  if (!Array.isArray(r.observations) || r.observations.length < 1 || r.observations.length > 5)
    return [...errors, "Lista de observações inválida"];
  const seen = new Set();
  for (const o of r.observations) {
    if (!exactKeys(o, ["slot", "status", "value", "unit"])) {
      errors.push("Observação com campos inválidos");
      continue;
    }
    if (!slots.has(o.slot) || seen.has(o.slot)) errors.push("Horário inválido ou duplicado");
    seen.add(o.slot);
    if (!states.has(o.status) || o.unit !== "mg/dL") errors.push("Estado ou unidade inválidos");
    if (
      o.status === "recorded"
        ? !(typeof o.value === "number" && Number.isFinite(o.value) && o.value >= 0)
        : o.value !== null
    )
      errors.push("Valor incompatível com estado");
  }
  return errors;
}

export function summarize(r) {
  if (validateRecord(r).length) throw new Error("Registro inválido");
  return {
    recorded: r.observations.filter((o) => o.status === "recorded").length,
    missing: r.observations.filter((o) => o.status === "missing").length,
    unreadable: r.observations.filter((o) => o.status === "unreadable").length
  };
}

export function exportReviewed(r, reviewed) {
  if (reviewed !== true || validateRecord(r).length) throw new Error("Conferência exigida");
  return JSON.stringify(r, null, 2);
}

// --- CAMADA V2: MOTOR CLÍNICO AMBULATORIAL SUS (ZERO-PHI, EM MEMÓRIA) ---

export const clinicalSlots = [
  { id: "jejum", label: "Jejum", type: "pre" },
  { id: "pos-cafe", label: "Pós-café (2h)", type: "post" },
  { id: "pre-almoco", label: "Pré-almoço", type: "pre" },
  { id: "pos-almoco", label: "Pós-almoço (2h)", type: "post" },
  { id: "pre-jantar", label: "Pré-jantar", type: "pre" },
  { id: "pos-jantar", label: "Pós-jantar (2h)", type: "post" },
  { id: "madrugada", label: "Madrugada (03h)", type: "night" }
];

export function calculateEgfrCkdEpi2021({ creatinineMgDl, ageYears, sex }) {
  if (!(creatinineMgDl > 0) || !(ageYears >= 18)) return null;
  const isFemale = sex === "F";
  const kappa = isFemale ? 0.7 : 0.9;
  const alpha = isFemale ? -0.241 : -0.302;
  const sexMult = isFemale ? 1.012 : 1.0;
  const ratio = creatinineMgDl / kappa;
  return Math.round(
    142 *
      Math.pow(Math.min(ratio, 1), alpha) *
      Math.pow(Math.max(ratio, 1), -1.2) *
      Math.pow(0.9938, ageYears) *
      sexMult
  );
}

export function evaluateClinicalDiabetesSession(input) {
  const {
    ageYears = 58,
    sex = "F",
    frail = false,
    weightKg = null,
    a1c = null,
    creatinineMgDl = null,
    nphMorning = 0,
    nphLunch = 0,
    nphNight = 0,
    nphNightAtBedtime22h = true,
    regularTotal = 0,
    onMetformin = false,
    metforminDoseMg = 0,
    onGlibenclamide = false,
    hasEstablishedCvd = false,
    glucoseMap = [] // [{ slot, status: 'recorded'|'missing'|'unreadable', value }]
  } = input;

  const targets = frail
    ? clinicalParameters.glycemicTargets.frailElderly
    : clinicalParameters.glycemicTargets.standardAdult;

  const egfr = calculateEgfrCkdEpi2021({ creatinineMgDl, ageYears, sex });
  const alerts = [];
  const lmeSuggestions = [];

  // 1. Análise do Mapa Glicêmico (incluindo falhas de registro no caderninho da UBS)
  const recordedObs = glucoseMap.filter((o) => o.status === "recorded" && typeof o.value === "number");
  const missingCount = glucoseMap.filter((o) => o.status === "missing").length;
  const unreadableCount = glucoseMap.filter((o) => o.status === "unreadable").length;

  const hyposL2 = recordedObs.filter((o) => o.value < clinicalParameters.hypoglycemiaAlerts.level2Critical);
  const hyposL1 = recordedObs.filter(
    (o) =>
      o.value >= clinicalParameters.hypoglycemiaAlerts.level2Critical &&
      o.value < clinicalParameters.hypoglycemiaAlerts.level1
  );

  if (hyposL2.length > 0) {
    alerts.push(
      `HIPOGLICEMIA NÍVEL 2 (< 54 mg/dL) em: ${hyposL2.map((o) => `${o.slot} (${o.value})`).join(", ")}. Priorizar redução de dose/ajuste de horário antes de intensificar esquema.`
    );
  } else if (hyposL1.length > 0) {
    alerts.push(
      `Alerta de hipoglicemia (< 70 mg/dL) em: ${hyposL1.map((o) => `${o.slot} (${o.value})`).join(", ")}. Revisar dose de insulina basal/secretagogo e refeição.`
    );
  }

  const fastingObs = recordedObs.find((o) => o.slot === "jejum");
  const nightObs = recordedObs.find((o) => o.slot === "madrugada");

  if (fastingObs && fastingObs.value > targets.fastingMax && nphNight > 0 && !nphNightAtBedtime22h) {
    alerts.push(
      `Jejum elevado (${fastingObs.value} mg/dL) com NPH noturna aplicada no jantar: avaliar transferência da NPH noturna para 22h (bedtime) e aferir glicemia às 03h para afastar hipoglicemia noturna.`
    );
  }
  if (nightObs && nightObs.value < 70 && fastingObs && fastingObs.value > targets.fastingMax) {
    alerts.push(
      `Hipoglicemia na madrugada (${nightObs.value} mg/dL) seguida de hiperglicemia de jejum (${fastingObs.value} mg/dL): provável rebote/excesso de NPH noturna — reduzir NPH noturna.`
    );
  }

  const postSlotsRecorded = recordedObs.filter((o) => o.slot.startsWith("pos-"));
  if (a1c >= 8.0 && postSlotsRecorded.length === 0) {
    alerts.push(
      `HbA1c em ${a1c}% sem medidas pós-prandiais registradas no mapa: solicitar aferições 2h após principais refeições na UBS.`
    );
  }
  if (unreadableCount > 0) {
    alerts.push(
      `${unreadableCount} horário(s) ilegível(is) no mapa glicêmico: orientar equipe da UBS/paciente sobre registro padronizado e checar fornecimento de tiras.`
    );
  }

  // 2. Segurança Renal e Geriatria (RENAME SUS)
  if (egfr !== null) {
    if (onMetformin && egfr < clinicalParameters.renalSafetyThresholds.metforminStop) {
      alerts.push(`SUSPENDER Metformina: TFGe calculada em ${egfr} mL/min (< 30).`);
    } else if (
      onMetformin &&
      egfr < clinicalParameters.renalSafetyThresholds.metforminReduceMax1000 &&
      metforminDoseMg > 1000
    ) {
      alerts.push(
        `REDUZIR Metformina (atual ${metforminDoseMg} mg/dia) para no máximo 1.000 mg/dia (TFGe ${egfr} mL/min entre 30 e 44).`
      );
    }

    if (onGlibenclamide && (egfr < clinicalParameters.renalSafetyThresholds.sulfonylureaCautionEgfr || ageYears >= 65 || frail)) {
      alerts.push(
        `Suspender/substituir Glibenclamida: alto risco de hipoglicemia prolongada (idade ${ageYears} anos / TFGe ${egfr} mL/min).`
      );
    }
  } else if (onGlibenclamide && (ageYears >= 65 || frail)) {
    alerts.push(`Suspender/substituir Glibenclamida em idoso/frágil (${ageYears} anos) pelo risco de hipoglicemia grave.`);
  }

  // 3. Dose de Insulina por Peso e Overbasalization
  const totalBasal = nphMorning + nphLunch + nphNight;
  const totalDailyInsulin = totalBasal + regularTotal;
  let tdiPerKg = null;
  let basalPerKg = null;

  if (weightKg > 0 && totalDailyInsulin > 0) {
    tdiPerKg = Number((totalDailyInsulin / weightKg).toFixed(2));
    basalPerKg = Number((totalBasal / weightKg).toFixed(2));

    if (basalPerKg > clinicalParameters.insulinChecks.overbasalizationUiPerKg && (a1c === null || a1c > 7.5)) {
      alerts.push(
        `Possível sobreinsulinização basal (NPH total ${totalBasal} UI = ${basalPerKg} UI/kg/dia > 0,5 UI/kg/dia): checar lipodistrofia, técnica de homogeneização da NPH e excursões pós-prandiais antes de subir basal.`
      );
    }
  }

  // 4. Gatilhos de LME (Farmácia Cidadã ES / PCDT MS — confirmar critérios vigentes)
  if ((hasEstablishedCvd && ageYears >= 40) || (ageYears >= 65 && (egfr === null || egfr >= 25))) {
    lmeSuggestions.push(
      "Avaliar elegibilidade para Dapagliflozina 10 mg via LME/CEAF (verificar critérios vigentes de idade, DCV estabelecida/DRC e TFGe mínima no PCDT MS / SESA-ES)."
    );
  }
  if ((hyposL2.length > 0 || (nightObs && nightObs.value < 70)) && totalBasal > 0 && nphNightAtBedtime22h) {
    lmeSuggestions.push(
      "Hipoglicemia importante apesar de NPH às 22h: caso persista após ajuste técnico e exclusão de lipodistrofia, documentar episódios no prontuário para eventual processo de Análogo de Insulina na Farmácia Cidadã."
    );
  }

  return {
    egfr,
    targets,
    totalBasal,
    totalDailyInsulin,
    tdiPerKg,
    basalPerKg,
    stats: { recorded: recordedObs.length, missing: missingCount, unreadable: unreadableCount },
    alerts,
    lmeSuggestions
  };
}

export function buildSusDiabetesNotes(input, evaluation) {
  const mapSummary = input.glucoseMap
    .map((o) => {
      if (o.status === "recorded") return `${o.slot}: ${o.value} mg/dL`;
      if (o.status === "unreadable") return `${o.slot}: ilegível`;
      return null;
    })
    .filter(Boolean)
    .join(" | ");

  const metricsLine = [
    `Idade: ${input.ageYears}a (${input.sex})${input.frail ? " [Idoso frágil]" : ""}`,
    input.weightKg ? `Peso: ${input.weightKg} kg` : null,
    input.a1c ? `HbA1c: ${input.a1c}%` : null,
    input.creatinineMgDl ? `Cr: ${input.creatinineMgDl} mg/dL (TFGe CKD-EPI: ${evaluation.egfr ?? "—"} mL/min)` : null,
    evaluation.totalDailyInsulin > 0
      ? `Insulina atual: NPH ${input.nphMorning}-${input.nphLunch}-${input.nphNight} UI (${input.nphNightAtBedtime22h ? "22h" : "jantar"}) + Reg ${input.regularTotal} UI/dia${evaluation.tdiPerKg ? ` [${evaluation.tdiPerKg} UI/kg/d]` : ""}`
      : null
  ]
    .filter(Boolean)
    .join(" · ");

  const alertBlock = evaluation.alerts.length
    ? evaluation.alerts.map((a) => `- ${a}`).join("\n")
    : "- Sem alertas críticos de hipoglicemia ou toxicidade renal pelos dados informados.";

  const lmeBlock = evaluation.lmeSuggestions.length
    ? evaluation.lmeSuggestions.map((l) => `- ${l}`).join("\n")
    : "- Sem gatilho imediato adicional de LME identificado pelos campos preenchidos.";

  return {
    evolucao: [
      "ENDOCRINOLOGIA AMBULATORIAL — REVISÃO ESTRUTURADA (DM)",
      `Resumo objetivo: ${metricsLine}`,
      `Mapa glicêmico (${evaluation.stats.recorded} medidos, ${evaluation.stats.missing} ausentes, ${evaluation.stats.unreadable} ilegíveis): ${mapSummary || "sem leituras válidas"}`,
      `Meta individualizada sugerida: HbA1c ${evaluation.targets.a1cTarget} | Pré-prandial ${evaluation.targets.fastingMin}-${evaluation.targets.fastingMax} mg/dL | Pós-prandial < ${evaluation.targets.postPrandialMax} mg/dL`,
      `Alertas de segurança e titulação:\n${alertBlock}`,
      `Checklist CEAF / Farmácia Cidadã:\n${lmeBlock}`
    ].join("\n\n"),

    contrarreferenciaAps: [
      "CONTRARREFERÊNCIA / PLANO COMPARTILHADO COM APS (UBS)",
      `1. Quadro atual: ${metricsLine}`,
      `2. Alvos glicêmicos pactuados: Jejum/pré ${evaluation.targets.fastingMin}-${evaluation.targets.fastingMax} mg/dL; Pós-prandial < ${evaluation.targets.postPrandialMax} mg/dL; HbA1c ${evaluation.targets.a1cTarget}.`,
      "3. Cuidados na UBS: revisar locais de aplicação (rodízio/lipodistrofia), homogeneização suave da NPH, fornecimento de insumos de AMG e renovação de HbA1c, Creatinina e RAC a cada 3-6 meses.",
      "4. Critérios de reencaminhamento/prioridade: hipoglicemias graves (< 54 mg/dL) ou noturnas refratárias, queda acelerada da TFGe (< 30 mL/min) ou HbA1c persistentemente fora da meta apesar de adesão validada."
    ].join("\n")
  };
}
