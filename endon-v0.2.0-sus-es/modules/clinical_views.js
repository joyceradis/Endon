import {
  evaluateThyroidSus,
  formatThyroidSusOutputs,
  evaluateBoneSus,
  formatBoneSusOutputs,
  evaluateObesitySus,
  formatObesitySusOutputs,
  evaluateLipidsSus,
  formatLipidsSusOutputs
} from "../core/clinical.js";

function numVal(root, sel) {
  const el = root.querySelector(sel);
  if (!el || el.value === "") return null;
  const n = Number(String(el.value).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function copyText(root, sel, statusSel) {
  const el = root.querySelector(sel);
  if (!el || !el.value) return;
  el.select();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(el.value).catch(() => {});
  }
  const st = root.querySelector(statusSel);
  if (st) st.textContent = "Texto copiado para a área de transferência.";
}

// ---------------- TIREOIDE ----------------
export function tireoide() {
  return (
    '<div class="eyebrow">Eixo Tireoidiano & Nódulos · Ambulatório SUS-ES</div>' +
    "<h1>Tireoide</h1>" +
    "<p>Calculadora ACR TI-RADS (2017), conduta pós-PAAF (Bethesda), Levotiroxina (RENAME: 25, 50 e 100 mcg) e integração com OCIs transversais (NT 1/2025).</p>" +
    '<section class="panel">' +
    "<h2>1. Estratificação ecográfica ACR TI-RADS (2017) e Citologia</h2>" +
    '<div class="form-grid">' +
    '<div class="field"><label for="ty-comp">Composição</label><select id="ty-comp" class="ctl"><option value="cystic">Cística ou quase toda cística (0 pt)</option><option value="spongiform">Espongiforme (0 pt)</option><option value="mixed">Mista sólido-cística (1 pt)</option><option value="solid" selected>Sólida ou quase toda sólida (2 pts)</option></select></div>' +
    '<div class="field"><label for="ty-echo">Ecogenicidade</label><select id="ty-echo" class="ctl"><option value="anechoic">Anecoica (0 pt)</option><option value="iso_hyper">Isoecoica ou hiperecoica (1 pt)</option><option value="hypo" selected>Hipoecoica (2 pts)</option><option value="very_hypo">Muito hipoecoica (3 pts)</option></select></div>' +
    '<div class="field"><label for="ty-shape">Formato</label><select id="ty-shape" class="ctl"><option value="wider" selected>Mais largo que alto (0 pt)</option><option value="taller">Mais alto que largo (3 pts)</option></select></div>' +
    '<div class="field"><label for="ty-margin">Margem</label><select id="ty-margin" class="ctl"><option value="smooth_ill" selected>Lisa ou mal definida (0 pt)</option><option value="lobulated_irregular">Lobulada ou irregular (2 pts)</option><option value="extrathyroidal">Extensão extratireoidiana (3 pts)</option></select></div>' +
    '<div class="field"><label for="ty-diam">Maior diâmetro (cm)</label><input id="ty-diam" class="ctl" type="number" step="0.1" placeholder="Ex: 1.6"></div>' +
    '<div class="field"><label for="ty-beth">Bethesda prévio (se houver)</label><select id="ty-beth" class="ctl"><option value="none">Sem PAAF prévia</option><option value="I">I · Não diagnóstico</option><option value="II">II · Benigno</option><option value="III">III · AUS / FLUS</option><option value="IV">IV · Neoplasia folicular</option><option value="V">V · Suspeito p/ malignidade</option><option value="VI">VI · Maligno</option></select></div>' +
    "</div>" +
    '<div class="checks-row">' +
    '<label class="chk"><input type="checkbox" class="ty-foci" value="macro"> Macrocalcificações (+1 pt)</label>' +
    '<label class="chk"><input type="checkbox" class="ty-foci" value="rim"> Calcificação periférica em casca (+2 pts)</label>' +
    '<label class="chk"><input type="checkbox" class="ty-foci" value="punctate"> Focos ecogênicos puntiformes (+3 pts)</label>' +
    "</div>" +
    '<h2 class="subhead">2. Função hormonal e reposição de Levotiroxina</h2>' +
    '<div class="form-grid">' +
    '<div class="field"><label for="ty-tsh">TSH (mUI/L)</label><input id="ty-tsh" class="ctl" type="number" step="0.01" placeholder="Ex: 8.4"></div>' +
    '<div class="field"><label for="ty-t4l">T4 Livre (ng/dL)</label><input id="ty-t4l" class="ctl" type="number" step="0.01" placeholder="Ex: 0.85"></div>' +
    '<div class="field"><label for="ty-wt">Peso (kg)</label><input id="ty-wt" class="ctl" type="number" step="0.1" placeholder="Ex: 68"></div>' +
    '<div class="field"><label for="ty-age">Idade (anos)</label><input id="ty-age" class="ctl" type="number" min="18" value="52"></div>' +
    "</div>" +
    '<div class="checks-row">' +
    '<label class="chk"><input id="ty-cad" type="checkbox"> Cardiopatia coronariana / arritmia</label>' +
    '<label class="chk"><input id="ty-preg" type="checkbox"> Gestante</label>' +
    '<label class="chk"><input id="ty-orb" type="checkbox"> Orbitopatia de Graves moderada/grave (OCI Neuro-Oftalmo 09.05.01.006-0)</label>' +
    "</div>" +
    '<div class="actions">' +
    '<button type="button" id="ty-run">Classificar TI-RADS e gerar conduta</button>' +
    '<button type="button" class="btn-sec" id="ty-copy-p">Copiar Prontuário / Pedido PAAF</button>' +
    '<button type="button" class="btn-sec" id="ty-copy-a">Copiar Contrarreferência UBS</button>' +
    "</div>" +
    '<div id="ty-status" class="badges-box" role="status"></div>' +
    '<div class="out-grid">' +
    '<div class="field"><label for="ty-out-p">Evolução, PAAF e OCIs transversais</label><textarea id="ty-out-p" class="ctl out-area" rows="8" readonly></textarea></div>' +
    '<div class="field"><label for="ty-out-a">Contrarreferência ARFT-ES / UBS</label><textarea id="ty-out-a" class="ctl out-area" rows="8" readonly></textarea></div>' +
    "</div>" +
    "</section>"
  );
}

export function bindTireoide(root) {
  const btn = root.querySelector("#ty-run");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const foci = Array.from(root.querySelectorAll(".ty-foci:checked")).map((c) => c.value);
    const input = {
      composition: root.querySelector("#ty-comp")?.value || "solid",
      echogenicity: root.querySelector("#ty-echo")?.value || "hypo",
      shape: root.querySelector("#ty-shape")?.value || "wider",
      margin: root.querySelector("#ty-margin")?.value || "smooth_ill",
      foci,
      maxDiameterCm: numVal(root, "#ty-diam"),
      bethesda: root.querySelector("#ty-beth")?.value || "none",
      tsh: numVal(root, "#ty-tsh"),
      freeT4: numVal(root, "#ty-t4l"),
      weightKg: numVal(root, "#ty-wt"),
      ageYears: numVal(root, "#ty-age"),
      coronaryDisease: Boolean(root.querySelector("#ty-cad")?.checked),
      pregnant: Boolean(root.querySelector("#ty-preg")?.checked),
      gravesOrbitopathyThreat: Boolean(root.querySelector("#ty-orb")?.checked)
    };
    const res = evaluateThyroidSus(input);
    const out = formatThyroidSusOutputs(input, res);
    const st = root.querySelector("#ty-status");
    if (st) st.textContent = "ACR TI-RADS: " + res.trLevel + " (" + res.points + " pts) · " + res.noduleAction;
    root.querySelector("#ty-out-p").value = out.prontuario;
    root.querySelector("#ty-out-a").value = out.contrarreferencia;
  });
  root.querySelector("#ty-copy-p")?.addEventListener("click", () => copyText(root, "#ty-out-p", "#ty-status"));
  root.querySelector("#ty-copy-a")?.addEventListener("click", () => copyText(root, "#ty-out-a", "#ty-status"));
}

// ---------------- METABOLISMO ÓSSEO ----------------
export function osseo() {
  return (
    '<div class="eyebrow">Osteometabolismo · RENAME & Farmácia Cidadã ES</div>' +
    "<h1>Metabolismo ósseo</h1>" +
    "<p>Cálcio corrigido pela albumina, interpretação integrada Ca/PTH/Vitamina D, trava renal de bisfosfonatos e instrução de LME.</p>" +
    '<section class="panel">' +
    "<h2>Parâmetros minerais, renais e densitométricos</h2>" +
    '<div class="form-grid">' +
    '<div class="field"><label for="bo-ca">Cálcio total (mg/dL)</label><input id="bo-ca" class="ctl" type="number" step="0.1" placeholder="Ex: 10.6"></div>' +
    '<div class="field"><label for="bo-alb">Albumina (g/dL)</label><input id="bo-alb" class="ctl" type="number" step="0.1" value="4.0"></div>' +
    '<div class="field"><label for="bo-pth">PTH intacto (pg/mL)</label><input id="bo-pth" class="ctl" type="number" step="1" placeholder="Ex: 88"></div>' +
    '<div class="field"><label for="bo-vitd">25-OH-Vitamina D (ng/mL)</label><input id="bo-vitd" class="ctl" type="number" step="0.1" placeholder="Ex: 22"></div>' +
    '<div class="field"><label for="bo-cr">Creatinina (mg/dL)</label><input id="bo-cr" class="ctl" type="number" step="0.01" placeholder="Ex: 1.45"></div>' +
    '<div class="field"><label for="bo-age">Idade (anos)</label><input id="bo-age" class="ctl" type="number" min="18" value="71"></div>' +
    '<div class="field"><label for="bo-sex">Sexo biológico</label><select id="bo-sex" class="ctl"><option value="F">Feminino</option><option value="M">Masculino</option></select></div>' +
    '<div class="field"><label for="bo-tscore">Menor T-score (DXA)</label><input id="bo-tscore" class="ctl" type="number" step="0.1" placeholder="Ex: -2.8"></div>' +
    "</div>" +
    '<div class="checks-row">' +
    '<label class="chk"><input id="bo-fx" type="checkbox"> Fratura prévia por fragilidade (fêmur, vértebra, punho)</label>' +
    '<label class="chk"><input id="bo-alen" type="checkbox"> Falha terapêutica ou intolerância digestiva ao Alendronato (UBS)</label>' +
    "</div>" +
    '<div class="actions">' +
    '<button type="button" id="bo-run">Avaliar eixo mineral e elegibilidade LME</button>' +
    '<button type="button" class="btn-sec" id="bo-copy-p">Copiar Evolução + LME</button>' +
    '<button type="button" class="btn-sec" id="bo-copy-a">Copiar Contrarreferência UBS</button>' +
    "</div>" +
    '<div id="bo-status" class="badges-box" role="status"></div>' +
    '<div class="out-grid">' +
    '<div class="field"><label for="bo-out-p">Evolução e Justificativa Farmácia Cidadã</label><textarea id="bo-out-p" class="ctl out-area" rows="8" readonly></textarea></div>' +
    '<div class="field"><label for="bo-out-a">Contrarreferência APS / Prevenção de quedas</label><textarea id="bo-out-a" class="ctl out-area" rows="8" readonly></textarea></div>' +
    "</div>" +
    "</section>"
  );
}

export function bindOsseo(root) {
  const btn = root.querySelector("#bo-run");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const input = {
      totalCalciumMgDl: numVal(root, "#bo-ca"),
      albuminGDl: numVal(root, "#bo-alb") ?? 4.0,
      pthPgMl: numVal(root, "#bo-pth"),
      vitD25NgMl: numVal(root, "#bo-vitd"),
      creatinineMgDl: numVal(root, "#bo-cr"),
      ageYears: numVal(root, "#bo-age"),
      sex: root.querySelector("#bo-sex")?.value || "F",
      lowestTScore: numVal(root, "#bo-tscore"),
      fragilityFracture: Boolean(root.querySelector("#bo-fx")?.checked),
      alendronateFailureOrIntolerance: Boolean(root.querySelector("#bo-alen")?.checked)
    };
    const res = evaluateBoneSus(input);
    const out = formatBoneSusOutputs(input, res);
    const st = root.querySelector("#bo-status");
    if (st) {
      st.textContent =
        "Ca corrigido: " + (res.correctedCalcium ?? "—") + " mg/dL · TFGe: " + (res.egfr ?? "—") + " mL/min · " + res.boneDiagnosis;
    }
    root.querySelector("#bo-out-p").value = out.prontuario;
    root.querySelector("#bo-out-a").value = out.contrarreferencia;
  });
  root.querySelector("#bo-copy-p")?.addEventListener("click", () => copyText(root, "#bo-out-p", "#bo-status"));
  root.querySelector("#bo-copy-a")?.addEventListener("click", () => copyText(root, "#bo-out-a", "#bo-status"));
}

// ---------------- OBESIDADE ----------------
export function obesidade() {
  return (
    '<div class="eyebrow">Obesidade Grave, Linha Cirúrgica SUS & OCIs PMAE</div>' +
    "<h1>Obesidade e metabolismo</h1>" +
    "<p>Cálculo antropométrico, inventário de comorbidades, critérios da Linha Bariátrica SUS e encaminhamentos via OCIs (Risco Cirúrgico 09.02.01.001-8 e Ortopedia 09.03.01.001-1 / 002-0).</p>" +
    '<section class="panel">' +
    "<h2>Antropometria e tempo longitudinal documentado</h2>" +
    '<div class="form-grid">' +
    '<div class="field"><label for="ob-wt">Peso atual (kg)</label><input id="ob-wt" class="ctl" type="number" step="0.1" placeholder="Ex: 118"></div>' +
    '<div class="field"><label for="ob-ht">Estatura (cm)</label><input id="ob-ht" class="ctl" type="number" step="0.5" placeholder="Ex: 164"></div>' +
    '<div class="field"><label for="ob-wc">Circunferência abdominal (cm)</label><input id="ob-wc" class="ctl" type="number" step="0.5" placeholder="Ex: 122"></div>' +
    '<div class="field"><label for="ob-yrs">Tempo de seguimento clínico no SUS (anos)</label><input id="ob-yrs" class="ctl" type="number" step="0.5" min="0" value="2"></div>' +
    "</div>" +
    '<div class="checks-row">' +
    '<label class="chk"><input type="checkbox" class="ob-com" value="DM2"> Diabetes tipo 2</label>' +
    '<label class="chk"><input type="checkbox" class="ob-com" value="HAS"> Hipertensão refratária/em tratamento</label>' +
    '<label class="chk"><input type="checkbox" class="ob-com" value="SAOS"> Apneia obstrutiva do sono</label>' +
    '<label class="chk"><input type="checkbox" class="ob-com" value="MASLD"> Esteatose metabólica (MASLD)</label>' +
    '<label class="chk"><input type="checkbox" class="ob-com" value="Osteoartrose"> Artropatia grave de carga (OCI Ortopedia)</label>' +
    "</div>" +
    '<div class="actions">' +
    '<button type="button" id="ob-run">Calcular IMC e elegibilidade SUS</button>' +
    '<button type="button" class="btn-sec" id="ob-copy-p">Copiar Parecer Endócrino</button>' +
    '<button type="button" class="btn-sec" id="ob-copy-a">Copiar Plano APS / eMulti</button>' +
    "</div>" +
    '<div id="ob-status" class="badges-box" role="status"></div>' +
    '<div class="out-grid">' +
    '<div class="field"><label for="ob-out-p">Parecer Endocrinológico e OCIs</label><textarea id="ob-out-p" class="ctl out-area" rows="7" readonly></textarea></div>' +
    '<div class="field"><label for="ob-out-a">Plano compartilhado UBS / eMulti</label><textarea id="ob-out-a" class="ctl out-area" rows="7" readonly></textarea></div>' +
    "</div>" +
    "</section>"
  );
}

export function bindObesidade(root) {
  const btn = root.querySelector("#ob-run");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const comorbidities = Array.from(root.querySelectorAll(".ob-com:checked")).map((c) => c.value);
    const input = {
      weightKg: numVal(root, "#ob-wt"),
      heightCm: numVal(root, "#ob-ht"),
      waistCm: numVal(root, "#ob-wc"),
      yearsClinicalFollowUp: numVal(root, "#ob-yrs") || 0,
      comorbidities
    };
    const res = evaluateObesitySus(input);
    const out = formatObesitySusOutputs(input, res);
    const st = root.querySelector("#ob-status");
    if (st) st.textContent = res.bmiClass;
    root.querySelector("#ob-out-p").value = out.prontuario;
    root.querySelector("#ob-out-a").value = out.contrarreferencia;
  });
  root.querySelector("#ob-copy-p")?.addEventListener("click", () => copyText(root, "#ob-out-p", "#ob-status"));
  root.querySelector("#ob-copy-a")?.addEventListener("click", () => copyText(root, "#ob-out-a", "#ob-status"));
}

// ---------------- DISLIPIDEMIAS ----------------
export function lipidios() {
  return (
    '<div class="eyebrow">Risco Cardiovascular · RENAME, CEAF & OCIs Cardiologia</div>' +
    "<h1>Dislipidemias</h1>" +
    "<p>Cálculo de LDL-c (Friedewald), Colesterol Não-HDL, alerta de pancreatite por hipertrigliceridemia, metas SBC/SBD e integração com OCI 09.02.01.003-4.</p>" +
    '<section class="panel">' +
    "<h2>Perfil lipídico e estratificação</h2>" +
    '<div class="form-grid">' +
    '<div class="field"><label for="li-risk">Categoria de risco CV</label><select id="li-risk" class="ctl"><option value="muito_alto">Muito alto (< 50 mg/dL)</option><option value="alto" selected>Alto (< 70 mg/dL)</option><option value="intermediario">Intermediário (< 100 mg/dL)</option><option value="baixo">Baixo (< 130 mg/dL)</option></select></div>' +
    '<div class="field"><label for="li-ct">Colesterol Total (mg/dL)</label><input id="li-ct" class="ctl" type="number" placeholder="Ex: 230"></div>' +
    '<div class="field"><label for="li-hdl">HDL-c (mg/dL)</label><input id="li-hdl" class="ctl" type="number" placeholder="Ex: 42"></div>' +
    '<div class="field"><label for="li-tg">Triglicerídeos (mg/dL)</label><input id="li-tg" class="ctl" type="number" placeholder="Ex: 260"></div>' +
    '<div class="field"><label for="li-ldl">LDL direto (opcional, mg/dL)</label><input id="li-ldl" class="ctl" type="number" placeholder="Se TG >= 400"></div>' +
    "</div>" +
    '<div class="actions">' +
    '<button type="button" id="li-run">Calcular metas lipídicas</button>' +
    '<button type="button" class="btn-sec" id="li-copy-p">Copiar Evolução</button>' +
    '<button type="button" class="btn-sec" id="li-copy-a">Copiar Contrarreferência UBS</button>' +
    "</div>" +
    '<div id="li-status" class="badges-box" role="status"></div>' +
    '<div class="out-grid">' +
    '<div class="field"><label for="li-out-p">Evolução Lipídica</label><textarea id="li-out-p" class="ctl out-area" rows="7" readonly></textarea></div>' +
    '<div class="field"><label for="li-out-a">Contrarreferência UBS</label><textarea id="li-out-a" class="ctl out-area" rows="7" readonly></textarea></div>' +
    "</div>" +
    "</section>"
  );
}

export function bindLipidios(root) {
  const btn = root.querySelector("#li-run");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const input = {
      riskCategory: root.querySelector("#li-risk")?.value || "alto",
      totalChol: numVal(root, "#li-ct"),
      hdl: numVal(root, "#li-hdl"),
      triglycerides: numVal(root, "#li-tg"),
      directLdl: numVal(root, "#li-ldl")
    };
    const res = evaluateLipidsSus(input);
    const out = formatLipidsSusOutputs(input, res);
    const st = root.querySelector("#li-status");
    if (st) {
      st.textContent =
        "LDL-c: " + (res.calculatedLdl ?? "inválido p/ Friedewald") + " mg/dL · Não-HDL: " + (res.nonHdl ?? "—") + " mg/dL";
    }
    root.querySelector("#li-out-p").value = out.prontuario;
    root.querySelector("#li-out-a").value = out.contrarreferencia;
  });
  root.querySelector("#li-copy-p")?.addEventListener("click", () => copyText(root, "#li-out-p", "#li-status"));
  root.querySelector("#li-copy-a")?.addEventListener("click", () => copyText(root, "#li-out-a", "#li-status"));
}

// ---------------- GUIAS ESTRUTURADOS DE SUBESPECIALIDADES SUS ----------------
const specialtyProtocols = {
  adrenal: [
    {
      badge: "Triagem obrigatória",
      title: "Incidentaloma Adrenal",
      body: "1) Avaliar fenótipo tomográfico (< 10 UH sugere adenoma rico em lipídios). 2) Sempre solicitar teste de supressão noturna com 1 mg de Dexametasona às 23h (cortisol sérico 8h <= 1,8 mcg/dL exclui secreção autônoma) + Metanefrinas plasmáticas ou urinárias fracionadas. 3) Se hipertensão ou hipocalemia: relação Aldosterona/Renina após correção do potássio e ajuste anti-hipertensivo."
    },
    {
      badge: "Segurança aguda",
      title: "Insuficiência Adrenal & Desmame de Corticoide",
      body: "Em uso crônico (> 3 semanas de Prednisona >= 7,5 mg/dia): risco de supressão do eixo HHA. Fornecer orientação expressa de dose de estresse (dobrar/triplicar dose oral em febre ou infecção; Hidrocortisona IV em vômitos/cirurgia/emergência). Cortisol basal 8h < 3-5 mcg/dL confirma insuficiência; > 15-18 mcg/dL geralmente afasta."
    },
    {
      badge: "Fluxo SUS-ES",
      title: "Critérios de Encaminhamento Prioritário",
      body: "Lesão adrenal >= 4 cm ou > 10 UH sem washout benigno, suspeita bioquímica de feocromocitoma (nunca biopsiar adrenal antes de excluir feocromocitoma!), síndrome de Cushing franca ou crise adrenal prévia. Se indicação cirúrgica: utilizar OCI 09.02.01.001-8 (Avaliação de Risco Cirúrgico)."
    }
  ],
  hipofise: [
    {
      badge: "Antes da Ressonância / LME",
      title: "Hiperprolactinemia no Ambulatório SUS",
      body: "1) Excluir gestação (beta-hCG), disfunção primária do eixo TSH/T4L, insuficiência renal/hepática e fármacos frequentes na rede básica (Metoclopramida, Domperidona, Haloperidol, Risperidona, Amitriptilina, ISRS, Verapamil). 2) Se assintomático/oligossintomático com PRL moderada: pesquisar Macroprolactina (precipitação por PEG) para evitar RM e Cabergolina desnecessárias."
    },
    {
      badge: "Integração PMAE / NT 1/2025",
      title: "Macroadenomas & OCI Neuro-Oftalmologia (09.05.01.006-0)",
      body: "Em macroadenomas selares (>= 10 mm) ou lesões próximas ao quiasma óptico, solicitar a OCI 09.05.01.006-0 (Avaliação Diagnóstica em Neuro-Oftalmologia), que contempla num único pacote obrigatório: Consulta especializada + Campimetria computadorizada ou manual com gráfico (02.11.06.003-8) + Teste de visão de cores + Tonometria + Mapeamento de retina + Retinografia + Biomicroscopia."
    },
    {
      badge: "Farmácia Cidadã ES & Urgência",
      title: "LME Cabergolina e Apoplexia Hipofisária",
      body: "Para LME de Cabergolina: registrar Prolactina confirmada, exclusão de fármacos/causas secundárias e laudo de RM de sela túrcica. Alarme: cefaleia súbita intensa, diplopia ou perda visual campimétrica -> suspeitar de apoplexia hipofisária, emergência imediata e Hidrocortisona IV antes de qualquer outro hormônio."
    }
  ],
  reprodutiva: [
    {
      badge: "Diagnóstico de exclusão",
      title: "Síndrome dos Ovários Policísticos (SOP)",
      body: "Critérios de Rotterdam em adultas (2 de 3: oligo/anovulação, hiperandrogenismo clínico/bioquímico, morfologia ovariana policística), somente após excluir: gestação, alteração primária de TSH, hiperprolactinemia, hiperplasia adrenal congênita não clássica (17-OH-progesterona basal folicular matinal < 200 ng/dL afasta) e tumor secretor se virilização rápida."
    },
    {
      badge: "Abordagem metabólica SUS",
      title: "Risco Cardiometabólico e Proteção Endometrial",
      body: "Rastrear intolerância à glicose/DM2 (TOTG 75g ou HbA1c), perfil lipídico e PA. Garantir proteção endometrial se amenorreia > 90 dias (contraceptivo hormonal combinado se sem contraindicação ou progestagênio cíclico) + mudança de estilo de vida e Metformina quando indicada."
    },
    {
      badge: "Saúde masculina",
      title: "Hipogonadismo Masculino",
      body: "Exigir 2 dosagens matinais em jejum (7h-10h) de Testosterona Total baixas associadas a sintomas específicos (calcular Testosterona Livre se SHBG alterada por obesidade/DM/idade), fora de doença aguda, seguidas de LH, FSH e Prolactina para separar hipogonadismo primário de secundário."
    }
  ]
};

export function specialtyGuide(m) {
  const cards = specialtyProtocols[m.id] || [];
  return (
    '<div class="eyebrow">Guia de Triagem Ambulatorial SUS · ' + m.title + "</div>" +
    "<h1>" + m.title + "</h1>" +
    "<p>Roteiro estruturado de investigação diagnóstica, exclusão de causas secundárias na rede básica, OCIs transversais PMAE e requisitos de LME.</p>" +
    '<div class="grid">' +
    cards
      .map(
        (c) =>
          '<article class="panel"><span class="state">' +
          c.badge +
          "</span><h2>" +
          c.title +
          "</h2><p>" +
          c.body +
          "</p></article>"
      )
      .join("") +
    "</div>"
  );
}
