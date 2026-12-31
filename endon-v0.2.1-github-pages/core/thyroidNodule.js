// core/thyroidNodule.js
// Motor clínico-regulatório puro Zero-PHI para Nódulo Tireoidiano (SUS-ES / Marechal Floriano)
// Sem dependência de DOM, rede, storage ou relógio (todayIso é injetado pela UI).

export const marechalFlorianoUbs = [
  { id: "sede", label: "UBS Sede — Marechal Floriano", ibge: "3203346" },
  { id: "santa-maria", label: "UBS Santa Maria de Marechal", ibge: "3203346" },
  { id: "araguaia", label: "UBS Araguaia", ibge: "3203346" },
  { id: "victor-hugo", label: "UBS Victor Hugo", ibge: "3203346" },
  { id: "soido", label: "UBS Soído / Zona Rural", ibge: "3203346" },
  { id: "outro", label: "Outro município (Consórcio / Região Metropolitana)", ibge: "VALIDAR_IBGE" }
];

export const tiradsReferenceRows = [
  { cat: "TR1", pts: "0 pts", label: "Benigno", fna: "Não indicar", follow: "Sem seguimento", route: "Manejo UBS" },
  { cat: "TR2", pts: "2 pts", label: "Não suspeito", fna: "Não indicar", follow: "Sem seguimento", route: "Manejo UBS" },
  { cat: "TR3", pts: "3 pts", label: "Levemente suspeito", fna: ">= 2,5 cm", follow: ">= 1,5 cm (1, 3 e 5 anos)", route: "SLA 60d (BPA-I / SIGTAP)" },
  { cat: "TR4", pts: "4 a 6 pts", label: "Moderadamente suspeito", fna: ">= 1,5 cm", follow: ">= 1,0 cm (1, 2, 3 e 5 anos)", route: "SLA 30d (BPA-I / SIGTAP)" },
  { cat: "TR5", pts: ">= 7 pts", label: "Altamente suspeito", fna: ">= 1,0 cm", follow: ">= 0,5 cm (anual por 5 anos)", route: "SLA 30d (BPA-I / SIGTAP)" }
];

export const bethesdaCatalog = {
  none: { label: "Não realizada / Aguardando laudo", risk: "—", cid: null },
  I: {
    label: "Bethesda I — Não diagnóstica / Insatisfatória",
    risk: "5% a 20%",
    action: "Repetir PAAF guiada por USG (priorizar agilidade se TR4/TR5 ou sinais de alerta).",
    cid: null,
    suggestedOutcome: "aberto"
  },
  II: {
    label: "Bethesda II — Benigna",
    risk: "2% a 7%",
    action: "Seguimento clínico/USG conforme categoria TI-RADS; cirurgia apenas se sintomas compressivos.",
    cid: null,
    suggestedOutcome: "alta_ubs"
  },
  III: {
    label: "Bethesda III — Atipia de significado indeterminado (AUS)",
    risk: "13% a 30%",
    action: "Repetir PAAF em 3-6 meses correlacionada ao TI-RADS; se 2ª AUS ou TR5 persistente, discutir cirurgia diagnóstica.",
    cid: "D44.0",
    suggestedOutcome: "seguimento_esp"
  },
  IV: {
    label: "Bethesda IV — Neoplasia folicular (FN)",
    risk: "23% a 34%",
    action: "Encaminhar para avaliação cirúrgica diagnóstica (lobectomia) em Cirurgia de Cabeça e Pescoço (pré-operatório elegível à OCI 09.02.01.001-8).",
    cid: "D44.0",
    suggestedOutcome: "alta_complexidade"
  },
  V: {
    label: "Bethesda V — Suspeito para malignidade",
    risk: "67% a 83%",
    action: "Encaminhamento prioritário para Cirurgia de Cabeça e Pescoço / UNACON SESA-ES + estadiamento cervical (pré-op via OCI 09.02.01.001-8).",
    cid: "D44.0",
    suggestedOutcome: "alta_complexidade"
  },
  VI: {
    label: "Bethesda VI — Maligno",
    risk: "97% a 100%",
    action: "Encaminhamento oncológico imediato (Lei 30/60d) para Cirurgia de Cabeça e Pescoço / UNACON + USG cadeias cervicais (pré-op via OCI 09.02.01.001-8).",
    cid: "C73",
    suggestedOutcome: "alta_complexidade"
  }
};

function parseIsoDayUtc(isoStr) {
  if (typeof isoStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return null;
  const [y, m, d] = isoStr.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function computeTirads(input) {
  if (!input.hasUsg) {
    return {
      points: null,
      category: null,
      label: "USG pendente",
      recommendation: "Solicitar USG de tireoide (02.05.02.012-7) para estratificação ACR TI-RADS.",
      fnaIndicated: false,
      followUpPlan: null
    };
  }

  // Regra oficial ACR TI-RADS 2017: nódulos císticos ou espongiformes (composição = 0)
  // recebem automaticamente 0 pontos (TR1), sem somar ecogenicidade, formato, margens ou focos.
  let points = 0;
  let category = "TR1";
  let label = "Benigno";

  if (Number(input.composition) !== 0) {
    const fociPoints =
      (input.fociMacro ? 1 : 0) +
      (input.fociPeripheral ? 2 : 0) +
      (input.fociPunctate ? 3 : 0);

    points =
      (Number(input.composition) || 0) +
      (Number(input.echogenicity) || 0) +
      (Number(input.shape) || 0) +
      (Number(input.margin) || 0) +
      fociPoints;

    if (points >= 7) {
      category = "TR5";
      label = "Altamente suspeito";
    } else if (points >= 4) {
      category = "TR4";
      label = "Moderadamente suspeito";
    } else if (points === 3) {
      category = "TR3";
      label = "Levemente suspeito";
    } else if (points === 2) {
      category = "TR2";
      label = "Não suspeito";
    }
  }

  const cm = typeof input.diameterCm === "number" && Number.isFinite(input.diameterCm) ? input.diameterCm : null;
  let fnaIndicated = false;
  let recommendation = "";
  let followUpPlan = "Sem seguimento ultrassonográfico de rotina (exceto surgimento de sintomas).";

  if (category === "TR1" || category === "TR2") {
    recommendation = "Sem indicação de PAAF ou seguimento de rotina pelo ACR TI-RADS.";
  } else if (cm === null) {
    recommendation = "Informar o maior diâmetro (cm) para definir corte de PAAF vs. seguimento.";
    followUpPlan = "Definir periodicidade após informar tamanho em cm.";
  } else if (category === "TR3") {
    if (cm >= 2.5) {
      fnaIndicated = true;
      recommendation = "PAAF guiada por USG indicada (TR3 >= 2,5 cm).";
      followUpPlan = "Se citologia benigna, repetir USG em 1, 3 e 5 anos.";
    } else if (cm >= 1.5) {
      recommendation = "Sem critério de PAAF no momento; seguimento ultrassonográfico indicado (TR3 entre 1,5 e 2,4 cm).";
      followUpPlan = "USG de tireoide em 1, 3 e 5 anos na APS.";
    } else {
      recommendation = "Abaixo do limiar de seguimento (TR3 < 1,5 cm). Manejo clínico na UBS.";
    }
  } else if (category === "TR4") {
    if (cm >= 1.5) {
      fnaIndicated = true;
      recommendation = "PAAF guiada por USG indicada em rota prioritária (TR4 >= 1,5 cm).";
      followUpPlan = "Se citologia benigna, repetir USG em 1, 2, 3 e 5 anos.";
    } else if (cm >= 1.0) {
      recommendation = "Seguimento ultrassonográfico estruturado (TR4 entre 1,0 e 1,4 cm).";
      followUpPlan = "USG de tireoide em 1, 2, 3 e 5 anos.";
    } else {
      recommendation = "Abaixo do limiar padrão de seguimento (TR4 < 1,0 cm). Individualizar conforme clínica.";
    }
  } else if (category === "TR5") {
    if (cm >= 1.0) {
      fnaIndicated = true;
      recommendation = "PAAF guiada por USG indicada em rota prioritária (TR5 >= 1,0 cm).";
      followUpPlan = "Se citologia benigna (discordante), repetir PAAF ou vigilância rigorosa.";
    } else if (cm >= 0.5) {
      recommendation = "Vigilância ultrassonográfica rigorosa (TR5 entre 0,5 e 0,9 cm).";
      followUpPlan = "USG anual por 5 anos em acompanhamento especializado.";
    } else {
      recommendation = "Microlesão < 0,5 cm; avaliar fatores de risco e linfonodos cervicais.";
    }
  }

  return { points, category, label, recommendation, fnaIndicated, followUpPlan };
}

function computeSla(input, recommendedRouteDays) {
  const limitDays = Number(input.routeDays) || recommendedRouteDays;
  const startUtc = parseIsoDayUtc(input.cycleStartDate);
  const todayUtc = parseIsoDayUtc(input.todayIso);

  if (startUtc === null || todayUtc === null) {
    return {
      active: true,
      daysElapsed: 0,
      limitDays,
      status: "verde",
      label: "Dia 0/" + limitDays + " (SLA clínico — informe data de abertura)"
    };
  }

  const diff = Math.max(0, Math.floor((todayUtc - startUtc) / 86400000));
  let status = "verde";
  let tag = "No prazo";
  if (diff > limitDays) {
    status = "vermelho";
    tag = "PRAZO ESTOURADO";
  } else if (limitDays - diff <= 5) {
    status = "vermelho";
    tag = "CRÍTICO (busca ativa imediata)";
  } else if (diff >= Math.floor(limitDays * 0.5)) {
    status = "amarelo";
    tag = "ATENÇÃO (monitorar laudos/ACS)";
  }

  const regimePrefix = input.pmaeRegime === "oci_futura" ? "Ciclo OCI" : "SLA Lei 30/60d";
  return {
    active: true,
    daysElapsed: diff,
    limitDays,
    status,
    label: regimePrefix + " · Dia " + diff + "/" + limitDays + " — " + tag
  };
}

export function evaluateThyroidNoduleSus(input = {}) {
  const alerts = [];
  const safetyPendencies = [];
  const transversalOcis = [];

  const redFlags = [];
  if (input.flagFastGrowth) redFlags.push("crescimento rápido");
  if (input.flagHardFixed) redFlags.push("nódulo pétreo/fixo");
  if (input.flagHoarseness) redFlags.push("rouquidão/disfagia");
  if (input.flagLymphNode) redFlags.push("linfonodomegalia cervical suspeita");
  if (input.flagRadiation) redFlags.push("irradiação cervical prévia");
  if (input.flagMtcFamily) redFlags.push("história familiar CMT/NEM2");
  if (Number(input.margin) === 3 && Number(input.composition) !== 0) {
    redFlags.push("extensão extratireoidiana na USG");
  }

  const hasRedFlags = redFlags.length > 0;
  const tirads = computeTirads(input);

  // Regra do TSH
  const tshNum = typeof input.tshValue === "number" && Number.isFinite(input.tshValue) ? input.tshValue : null;
  const tshSuppressed = input.tshStatus === "suprimido" || (tshNum !== null && tshNum < 0.4);
  const tshMissing = input.tshStatus === "ausente" && tshNum === null;

  let finalFnaIndicated = tirads.fnaIndicated;

  if (tshMissing) {
    alerts.push("TSH ausente: solicitar TSH (02.02.06.025-0) antes de definir punção.");
  }

  if (tshSuppressed) {
    alerts.push(
      "REGRA DO TSH SUPRIMIDO: solicitar T4 livre (02.02.06.038-1) e cintilografia de tireoide (02.08.03) ANTES da PAAF. Nódulos hipercaptantes ('quentes') têm risco mínimo de malignidade."
    );
    if (!hasRedFlags) {
      finalFnaIndicated = false;
    }
  }

  if (hasRedFlags) {
    alerts.push(
      "SINAL DE ALERTA (" + redFlags.join(", ") + "): sobrepõe limiar de tamanho — priorizar PAAF/investigação imediata em rota de 30 dias."
    );
    if (input.hasUsg && !tshSuppressed) {
      finalFnaIndicated = true;
    }
  }

  // Bethesda
  const bethesda = bethesdaCatalog[input.bethesda] || bethesdaCatalog.none;
  let bethesdaNote = bethesda.action || null;
  if (input.bethesda === "III" && Number(input.fnaAttempt) === 2) {
    bethesdaNote =
      "2ª PAAF com Bethesda III (AUS persistente): elevar conduta para discussão cirúrgica diagnóstica (Cirurgia de Cabeça e Pescoço).";
    alerts.push("Bethesda III recorrente (2ª amostra): considerar encaminhamento cirúrgico.");
  }
  if (input.bethesda === "II" && tirads.category === "TR5") {
    alerts.push("Discordância clínico-citológica (TR5 + Bethesda II): repetir PAAF em curto prazo ou manter vigilância especializada.");
  }

  // Rota de prazo (Lei 30/60d)
  const highRiskBethesda = ["IV", "V", "VI"].includes(input.bethesda);
  const priority30d =
    hasRedFlags ||
    highRiskBethesda ||
    (finalFnaIndicated && (tirads.category === "TR4" || tirads.category === "TR5"));

  const recommendedRouteDays = priority30d ? 30 : 60;
  const sla = computeSla(input, recommendedRouteDays);

  if (Number(input.routeDays) === 60 && priority30d) {
    alerts.push("Critério de suspeita oncológica detectado: reclassificar meta de prazo de 60 dias para 30 dias corridos (Lei 13.896/2019).");
  }

  // Alerta regulatório sobre NT nº 1/2025-DAET/SAES/MS
  if (input.pmaeRegime === "oci_futura") {
    safetyPendencies.push(
      "ATENÇÃO NT 1/2025-DAET/SAES/MS: a 1ª etapa do PMAE não possui grupo 09.xx exclusivo para tireoide. Só utilize APAC de OCI se houver portaria/habilitação estadual superveniente; caso contrário, fature em BPA-I para evitar glosa."
    );
  }

  // OCIs transversais válidas da NT nº 1/2025
  if (highRiskBethesda || input.outcome === "alta_complexidade") {
    transversalOcis.push(
      "09.02.01.001-8 — OCI Avaliação de Risco Cirúrgico (consulta/teleconsulta + ECG obrigatórios; Rx de tórax e laboratório opcionais sem reduzir valor)."
    );
  }
  if (input.gravesOrbitopathyThreat) {
    transversalOcis.push(
      "09.05.01.006-0 — OCI Avaliação Diagnóstica em Neuro-Oftalmologia (campimetria + visão de cores + tonometria + mapeamento de retina + retinografia + biomicroscopia)."
    );
  }

  // CID-10 sugerido
  let suggestedCid = input.goiterPattern === "multinodular" ? "E04.2" : "E04.1";
  let cidDesc =
    input.goiterPattern === "multinodular"
      ? "Bócio multinodular atóxico"
      : "Nódulo tireoidiano único atóxico";

  if (input.bethesda === "VI") {
    suggestedCid = "C73";
    cidDesc = "Neoplasia maligna da glândula tireoide";
  } else if (["III", "IV", "V"].includes(input.bethesda)) {
    suggestedCid = "D44.0";
    cidDesc = "Neoplasia de comportamento incerto ou desconhecido da glândula tireoide";
  } else if (tshSuppressed) {
    suggestedCid = input.goiterPattern === "multinodular" ? "E05.2" : "E05.1";
    cidDesc =
      input.goiterPattern === "multinodular"
        ? "Tireotoxicose com bócio multinodular tóxico"
        : "Tireotoxicose com nódulo único tóxico";
  }

  // Procedimentos SIGTAP
  const consultCode =
    input.modality === "teleconsulta"
      ? "03.01.01.030-7 (Teleconsulta especializada)"
      : "03.01.01.007-2 (Consulta especializada)";

  const requiredExams = [];
  const complementaryExams = [];

  if (tshMissing) requiredExams.push("TSH (02.02.06.025-0)");
  if (!input.hasUsg) requiredExams.push("USG de Tireoide (02.05.02.012-7)");
  if (tshSuppressed) {
    complementaryExams.push("T4 Livre (02.02.06.038-1)");
    complementaryExams.push("Cintilografia de Tireoide (subgrupo 02.08.03 — validar competência SIGTAP)");
  }
  if (finalFnaIndicated && (input.bethesda === "none" || input.bethesda === "I")) {
    requiredExams.push("PAAF de Tireoide guiada por USG (subgrupo 02.01.01 — solicitação SIGTAP avulsa)");
    requiredExams.push("Exame Citopatológico de PAAF (subgrupo 02.03.01 — solicitação SIGTAP avulsa)");
  }
  if (highRiskBethesda || input.flagLymphNode || input.neckStagingRequested) {
    complementaryExams.push("USG de Cadeias Linfonodais Cervicais (estadiamento pré-operatório)");
  }
  if (input.flagMtcFamily) {
    complementaryExams.push("Calcitonina sérica (rastreio CMT/NEM2)");
  }

  // Travas Anti-Glosa
  const closingCycle = input.outcome !== "aberto";
  if (closingCycle && !input.hasUsg) {
    safetyPendencies.push("Encerramento sem USG de tireoide registrada — confirmar se a investigação está completa.");
  }
  if (closingCycle && finalFnaIndicated && input.bethesda === "none") {
    safetyPendencies.push("PAAF indicada ainda sem laudo Bethesda anexado — avaliar manter investigação em aberto com busca ativa.");
  }
  if (!input.cpfCheckedExternal) {
    safetyPendencies.push("Confirmar CPF/CNS validado no CADSUS no prontuário externo (obrigatório para 03.01.01.007-2 / BPA-I).");
  }
  if (!input.raceColorCheckedExternal) {
    safetyPendencies.push("Confirmar campo Raça/Cor preenchido no sistema de produção (bloqueio frequente no SIA/SUS).");
  }
  if (input.thirdPartyProvider && input.pmaeRegime === "oci_futura") {
    safetyPendencies.push("Exames em consórcio/terceiro: verificar vínculo do estabelecimento terceiro no CNES.");
  }

  const ubsObj = marechalFlorianoUbs.find((u) => u.id === input.ubsOrigin) || marechalFlorianoUbs[0];

  return {
    tirads,
    bethesda,
    bethesdaNote,
    redFlags,
    hasRedFlags,
    tshSuppressed,
    finalFnaIndicated,
    recommendedRouteDays,
    sla,
    suggestedCid,
    cidDesc,
    consultCode,
    requiredExams,
    complementaryExams,
    transversalOcis,
    alerts,
    safetyPendencies,
    ubsObj,
    closingCycle
  };
}

export function formatThyroidNoduleSusOutputs(input, res) {
  const modalityLabel =
    {
      presencial: "Presencial (Ambulatório / Consórcio)",
      teleconsulta: "Teleconsulta Especializada",
      teleinterconsulta: "Teleinterconsulta (Apoio conjunto à UBS)"
    }[input.modality] || "Presencial";

  const outcomeLabel =
    {
      aberto: "Manter investigação aberta (aguardando exames/laudo)",
      alta_ubs: "Alta da atenção especializada com plano de seguimento na UBS",
      seguimento_esp: "Seguimento especializado contínuo (BPA-I)",
      alta_complexidade: "Encaminhamento para Alta Complexidade — Cirurgia de Cabeça e Pescoço / UNACON SESA-ES"
    }[input.outcome] || "Conduta em definição";

  const tshSummary =
    typeof input.tshValue === "number" && Number.isFinite(input.tshValue)
      ? input.tshValue + " mUI/L (" + input.tshStatus + ")"
      : input.tshStatus === "ausente"
        ? "Não realizado"
        : input.tshStatus;

  const noduleSummary = input.hasUsg
    ? (input.goiterPattern === "multinodular" ? "Bócio multinodular" : "Nódulo único") +
      " em " +
      input.location +
      (typeof input.diameterCm === "number" && Number.isFinite(input.diameterCm)
        ? " (" + input.diameterCm.toFixed(1).replace(".", ",") + " cm)"
        : "") +
      " | ACR TI-RADS: " +
      res.tirads.category +
      " (" +
      res.tirads.points +
      " pts — " +
      res.tirads.label +
      ")"
    : "Sem USG de tireoide disponível nesta avaliação.";

  const prontLines = [
    "ENDON — AVALIAÇÃO ESPECIALIZADA EM ENDOCRINOLOGIA (NÓDULO TIREOIDIANO | ZERO-PHI)",
    "Modalidade: " + modalityLabel + " | Origem: " + res.ubsObj.label + " (IBGE " + res.ubsObj.ibge + ")",
    "Prazo / Ciclo: " + res.sla.label + " | Momento: " + input.cycleStage,
    "",
    "1. ACHADOS CLÍNICOS E EIXO TIREOIDIANO",
    "- Sinais de alerta: " + (res.hasRedFlags ? res.redFlags.join("; ") : "Ausentes"),
    "- TSH: " + tshSummary + (typeof input.ft4Value === "number" && Number.isFinite(input.ft4Value) ? " | T4 Livre: " + input.ft4Value + " ng/dL" : ""),
    "- Ultrassonografia / TI-RADS: " + noduleSummary,
    "- Citologia (Bethesda 3ª ed.): " + res.bethesda.label + (res.bethesda.risk !== "—" ? " (Risco malignidade: " + res.bethesda.risk + ")" : ""),
    "",
    "2. DECISÃO CLÍNICA E CONDUTA",
    "- Recomendação TI-RADS: " + res.tirads.recommendation,
    ...(res.bethesdaNote ? ["- Conduta Bethesda: " + res.bethesdaNote] : []),
    ...(res.requiredExams.length ? ["- Exames prioritários: " + res.requiredExams.join("; ")] : []),
    ...(res.complementaryExams.length ? ["- Exames complementares/rede regional: " + res.complementaryExams.join("; ")] : []),
    ...(res.transversalOcis.length ? ["- OCIs transversais PMAE (NT 1/2025): " + res.transversalOcis.join(" | ")] : []),
    "- Desfecho definido: " + outcomeLabel,
    ...(res.alerts.length ? ["", "ALERTAS CLÍNICOS/REGULATÓRIOS:", ...res.alerts.map((a) => "* " + a)] : [])
  ];

  const isOciFutura = input.pmaeRegime === "oci_futura";
  const faturamentoLines = [
    "---",
    "CARIMBO REGULATÓRIO E ANTI-GLOSA (SIGTAP / SIA-SUS — CONFERIR NO PRONTUÁRIO EXTERNO)",
    "- CBO Executante: " + input.cbo,
    "- CID-10 Principal Sugerido: " + res.suggestedCid + " — " + res.cidDesc,
    "- Instrumento de Registro: " +
      (isOciFutura
        ? "APAC de OCI (SOMENTE se portaria superveniente ativa — conferir NT 1/2025)"
        : "BPA-I Individualizado + solicitações SIGTAP avulsas (1ª etapa PMAE / NT 1/2025 sem OCI própria de tireoide)"),
    "- Procedimento de Consulta: " +
      res.consultCode +
      (isOciFutura
        ? " -> Lançar como secundário na APAC (não duplicar em BPA-I)"
        : " -> Faturar em BPA-I com CPF/CNS obrigatório"),
    "- Município de Residência: " + res.ubsObj.label + " (IBGE " + res.ubsObj.ibge + ")",
    "- Apoio diagnóstico terceirizado/consórcio: " + (input.thirdPartyProvider ? "SIM (CIM Pedra Azul / Lab — conferir fluxo CNES/regulação)" : "Não / Serviço próprio"),
    ...(res.safetyPendencies.length
      ? ["Checklist pré-remessa SIA/SUS:", ...res.safetyPendencies.map((p) => "[ ] " + p)]
      : ["Checklist pré-remessa SIA/SUS: sem pendências sinalizadas (validar tabela SIGTAP da competência)."])
  ];

  let apsLines;
  if (input.outcome === "alta_complexidade") {
    apsLines = [
      "ENCAMINHAMENTO PRIORITÁRIO — CIRURGIA DE CABEÇA E PESCOÇO / UNACON (SESA-ES)",
      "Origem: " + res.ubsObj.label + " — Marechal Floriano/ES | Prioridade: Rota 30 dias (Lei 30/60d)",
      "CID-10: " + res.suggestedCid + " (" + res.cidDesc + ")",
      "",
      "Resumo clínico: " + noduleSummary + ".",
      "Citopatologia: " + res.bethesda.label + " (risco estimado: " + res.bethesda.risk + ").",
      "TSH: " + tshSummary + ".",
      "Conduta solicitada: Avaliação cirúrgica / oncológica prioritária" +
        (res.complementaryExams.length ? " com exames anexos/solicitados (" + res.complementaryExams.join(", ") + ")." : "."),
      ...(res.transversalOcis.length ? ["OCIs transversais PMAE aplicáveis: " + res.transversalOcis.join(" | ")] : []),
      "Cópia à UBS de Marechal Floriano: acompanhar agendamento regulado e acionar busca ativa (ACS) caso haja pendência de laudo ou transporte sanitário."
    ];
  } else if (input.outcome === "aberto") {
    apsLines = [
      "SOLICITAÇÃO DE APOIO E BUSCA ATIVA — INVESTIGAÇÃO EM ANDAMENTO",
      "Destino: Regulação Municipal / " + res.ubsObj.label + " (Marechal Floriano-ES)",
      "Status do Prazo: " + res.sla.label,
      "",
      "Paciente em investigação de nódulo tireoidiano (" + noduleSummary + ").",
      "Pendências para fechar diagnóstico no prazo: " +
        (res.requiredExams.concat(res.complementaryExams).join("; ") || "Retorno com resultados anexados") +
        ".",
      "Ação solicitada à equipe da UBS / ACS: confirmar realização dos exames e garantir retorno ao especialista antes do limite de " +
        (res.sla.limitDays || res.recommendedRouteDays) +
        " dias."
    ];
  } else {
    apsLines = [
      "CONTRARREFERÊNCIA ARFT-ES — ENDOCRINOLOGIA PARA APS (" + res.ubsObj.label.toUpperCase() + ")",
      "Modalidade: " + modalityLabel + " | CID-10: " + res.suggestedCid + " (" + res.cidDesc + ")",
      "",
      "1. Síntese diagnóstica: " + noduleSummary + ". TSH: " + tshSummary + ".",
      ...(input.bethesda !== "none" ? ["   Citologia PAAF: " + res.bethesda.label + "."] : []),
      "2. Conduta definida: " + outcomeLabel + ".",
      "3. Plano de seguimento na UBS: " + (res.tirads.followUpPlan || "Seguimento clínico conforme evolução."),
      "4. Critérios objetivos para novo encaminhamento à Endocrinologia:",
      "   - Crescimento nodular >= 20% em pelo menos duas dimensões (mínimo 2 mm) ou > 50% em volume;",
      "   - Surgimento de linfonodomegalia cervical suspeita, rouquidão, disfagia ou sinais compressivos;",
      "   - Alteração persistente de TSH (supressão ou hipotireoidismo refratário na gestação/idoso frágil)."
    ];
  }

  return {
    prontuario: prontLines.join("\n") + "\n\n" + faturamentoLines.join("\n"),
    contrarreferencia: apsLines.join("\n")
  };
}
