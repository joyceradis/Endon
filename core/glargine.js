import { clinicalParameters, sesaEsProtocols } from "../evidence/catalog.js";

function isPos(val) {
  return typeof val === "number" && Number.isFinite(val) && val > 0;
}

function isNonNeg(val) {
  return typeof val === "number" && Number.isFinite(val) && val >= 0;
}

/**
 * Avalia elegibilidade (UBS direta vs. LME Farmácia Cidadã ES / Portaria 056-R),
 * checklist de 4 travas antes da troca e conversão NPH -> Glargina U100.
 * Função pura (Zero-PHI, sem DOM/rede/storage).
 */
export function evaluateGlargineSwitchSus(input = {}) {
  const {
    ageYears = null,
    dmType = "DM2",
    frail = false,
    egfr = null,
    nphMorning = 0,
    nphLunch = 0,
    nphNight = 0,
    nphNightAt22h = true,
    onGlibenclamide = false,
    weeklyHypoCount30d = 0,
    nocturnalHypoPerWeek30d = 0,
    lipohypertrophyChecked = false,
    homogenizationChecked = false,
    hasSevereOrLevel2HypoInMap = false
  } = input;

  const proto = sesaEsProtocols?.glarginaU100 || clinicalParameters?.sesaEsProtocols?.glarginaU100;
  const doses = [nphMorning, nphLunch, nphNight].map((d) => (isPos(d) ? d : 0));
  const totalNph = doses[0] + doses[1] + doses[2];
  const dailyApplications = doses.filter((d) => d > 0).length;

  // 1. Definição da Via de Acesso no SUS-ES (conferir estoque municipal e vigência da Portaria 056-R / PCDT)
  let accessRoute = "Informe idade e tipo de DM para definir via UBS vs. Farmácia Cidadã Estadual.";
  let accessCategory = "indefinido";

  const wkHypo = isNonNeg(weeklyHypoCount30d) ? weeklyHypoCount30d : 0;
  const nocHypo = isNonNeg(nocturnalHypoPerWeek30d) ? nocturnalHypoPerWeek30d : 0;
  const meetsCeafHypoRule = wkHypo >= 2 || nocHypo >= 1 || hasSevereOrLevel2HypoInMap;

  if (isPos(ageYears)) {
    if (ageYears >= 70) {
      accessCategory = "ubs_direta";
      accessRoute =
        `ACESSO DIRETO UBS / FARMÁCIA MUNICIPAL (sem LME estadual): idade ${ageYears} anos (>= 70 anos, ${dmType}) — prescrição direta conforme pactuação municipal (confirmar disponibilidade local de estoque e insumos).`;
    } else if (ageYears >= 2 && ageYears < 18 && dmType === "DM1") {
      accessCategory = "ubs_direta";
      accessRoute =
        `ACESSO DIRETO UBS / FARMÁCIA MUNICIPAL (sem LME estadual): ${ageYears} anos (2 a < 18 anos com DM1) — prescrição direta conforme fluxo municipal vigente.`;
    } else if (ageYears >= 18 && ageYears <= 69) {
      accessCategory = "ceaf_lme";
      const ruleName =
        dmType === "DM1"
          ? "PCDT MS de DM1 / fluxo Farmácia Cidadã ES"
          : "Portaria SESA-ES nº 056-R (a verificar vigência)";
      if (meetsCeafHypoRule) {
        accessRoute =
          `FARMÁCIA CIDADÃ ESTADUAL (Processo LME · ${dmType}, ${ageYears} anos): critério de hipoglicemia recorrente/noturna atendido (${ruleName}). Anexar LME + Mapa de 30 dias + HbA1c válida + Receita (e TER quando exigido).`;
      } else {
        accessRoute =
          `FARMÁCIA CIDADÃ ESTADUAL (Processo LME · ${dmType}, ${ageYears} anos): exige documentar em mapa de 30 dias >= 2 hipoglicemias/sem (< 54 mg/dL ou sintomáticas < 70 mg/dL) OU >= 1 noturna/sem, ou labilidade refratária após otimizar NPH (${ruleName}).`;
      }
    } else {
      accessRoute =
        `Faixa etária ${ageYears} anos (${dmType}): verificar critério específico pediátrico/PCDT vigente antes da prescrição.`;
    }
  }

  // 2. Checklist de Segurança (4 travas antes de assinar a troca NPH -> Glargina)
  const safetyPendencies = [];
  if (!lipohypertrophyChecked) {
    safetyPendencies.push(
      "Trava 1 (Lipo-hipertrofia): palpar locais de aplicação e orientar rodízio antes de atribuir labilidade à NPH."
    );
  }
  if (onGlibenclamide) {
    safetyPendencies.push(
      "Trava 2 (Sulfonilureia): suspender Glibenclamida por completo (risco de hipoglicemia prolongada sobreposta à insulina) e revisar TFGe."
    );
  }
  if (!homogenizationChecked) {
    safetyPendencies.push(
      "Trava 3 (Homogeneização da NPH): confirmar se o paciente rolava suavemente o frasco/caneta entre as palmas 10-20x (sem sacudir)."
    );
  }
  if (doses[2] > 0 && !nphNightAt22h) {
    safetyPendencies.push(
      "Trava 4 (Otimização horária da NPH): NPH noturna ainda aplicada no jantar — testar transferência para 22h (ao deitar) antes de concluir falha."
    );
  }

  // 3. Cálculo da Conversão (somando apenas NPH basal, sem incluir Insulina Regular)
  let recommendedGlargineUi = null;
  let prudentRangeUi = null;
  let conversionRationale = "Informe a dose atual de NPH para calcular a conversão para Glargina U100.";

  const highHypoRisk =
    frail ||
    hasSevereOrLevel2HypoInMap ||
    wkHypo >= 2 ||
    (typeof egfr === "number" && egfr < 45) ||
    (isPos(ageYears) && ageYears >= 70);

  if (totalNph > 0) {
    const factorMulti = proto?.conversionRule?.fromTwiceOrMoreNphFactor ?? 0.8;
    if (dailyApplications >= 2) {
      recommendedGlargineUi = Math.max(1, Math.round(totalNph * factorMulti));
      conversionRationale =
        `Usava NPH ${dailyApplications}x/dia (total basal = ${totalNph} UI/dia, excluindo Regular) -> reduzir 20% (x0,8) = ${recommendedGlargineUi} UI de Glargina U100 1x/dia em horário fixo.`;
    } else {
      recommendedGlargineUi = Math.round(totalNph);
      if (highHypoRisk) {
        const low = Math.max(1, Math.round(totalNph * 0.8));
        const high = Math.max(1, Math.round(totalNph * 0.9));
        prudentRangeUi = `${low} a ${high} UI`;
        conversionRationale =
          `Usava NPH 1x/dia (${totalNph} UI): regra geral 1:1 = ${recommendedGlargineUi} UI/dia; por alto risco de hipoglicemia/fragilidade/DRC, considerar redução prudente de 10-20% (${prudentRangeUi} 1x/dia).`;
      } else {
        conversionRationale =
          `Usava NPH 1x/dia (${totalNph} UI, excluindo Regular) -> conversão direta 1:1 = ${recommendedGlargineUi} UI de Glargina U100 1x/dia em horário fixo.`;
      }
    }
  }

  // 4. Manejo seguro e titulação domiciliar
  const fastingTargetLabel =
    frail || (isPos(ageYears) && ageYears >= 70) ? "90 a 150 mg/dL (idoso/frágil)" : "80 a 130 mg/dL";
  const guardCut = frail || (isPos(ageYears) && ageYears >= 70) ? 90 : 80;

  const titrationGuide =
    `Aplicar 1x/dia sempre no mesmo horário (solução límpida: NÃO AGITAR e não misturar na mesma seringa com Regular). ` +
    `Titular +2 UI a cada 3 a 7 dias pela glicemia de jejum (alvo: ${fastingTargetLabel}). ` +
    `Se hipoglicemia (< 70 mg/dL) ou jejum < ${guardCut} mg/dL: reduzir 2 a 4 UI/dia e revisar fatores.`;

  return {
    totalNph,
    dailyApplications,
    accessCategory,
    accessRoute,
    meetsCeafHypoRule,
    safetyPendencies,
    recommendedGlargineUi,
    prudentRangeUi,
    conversionRationale,
    titrationGuide
  };
}

export function formatGlargineLmeBlock(input = {}, glargineRes) {
  if (!glargineRes || glargineRes.totalNph <= 0) {
    return null;
  }
  const cid = input.dmType === "DM1" ? "E10.9" : "E11.9";
  const pendText = glargineRes.safetyPendencies.length
    ? "Pendências do checklist pré-troca: " + glargineRes.safetyPendencies.join(" | ")
    : "Checklist pré-troca validado (sem lipo-hipertrofia ativa, sem glibenclamida associada, técnica de rolagem da NPH e horário às 22h conferidos).";

  return [
    `TRANSIÇÃO NPH -> GLARGINA U100 (${cid} — conferir CID específico)`,
    `- Via regulatória: ${glargineRes.accessRoute}`,
    `- ${pendText}`,
    `- Conversão calculada: ${glargineRes.conversionRationale}`,
    `- Plano de titulação: ${glargineRes.titrationGuide}`
  ].join("\n");
}
