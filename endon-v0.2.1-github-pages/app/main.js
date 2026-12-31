import { modules } from "../modules/registry.js";
import { diabetes, bindDiabetes } from "../modules/diabetes.js";
import { thyroidNodule, bindThyroidNodule } from "../modules/tireoide.js";
import { inbox, bindInbox } from "../modules/inbox.js";
import { candidates, clinicalParameters, pmaeTransversalOcis } from "../evidence/catalog.js";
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

const view = document.querySelector("#view");
const nav = document.querySelector("#nav");
const search = document.querySelector("#search");
const statusName = { demo: "Estação ativa", planned: "Módulo clínico" };

function active() {
  const id = location.hash.replace(/^#\//, "");
  return modules.find((m) => m.id === id) || modules[0];
}

function renderNav() {
  const selected = active();
  const term = search.value.toLocaleLowerCase("pt-BR");
  nav.replaceChildren();
  for (const m of modules.filter((m) => (m.title + " " + m.topics.join(" ")).toLocaleLowerCase("pt-BR").includes(term))) {
    const a = document.createElement("a");
    a.href = "#/" + m.id;
    a.textContent = m.title;
    if (m.id === selected.id) a.setAttribute("aria-current", "page");
    nav.append(a);
  }
  if (!nav.children.length) {
    const p = document.createElement("p");
    p.textContent = "Nenhum módulo encontrado.";
    nav.append(p);
  }
}

function numVal(root, sel) {
  const el = root.querySelector(sel);
  if (!el || el.value === "") return null;
  const n = Number(String(el.value).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function copyOut(root, sel, stSel) {
  const el = root.querySelector(sel);
  if (!el || !el.value) return;
  el.select();
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(el.value).catch(() => {});
  const st = root.querySelector(stSel);
  if (st) st.textContent = "Texto copiado para a área de transferência.";
}

function overview() {
  return (
    '<div class="eyebrow">Estação Ambulatorial Zero-PHI · SUS / SESA-ES & PMAE · v0.2.1</div>' +
    "<h1>Endocrinologia, em sistema.</h1>" +
    "<p>Apoio à decisão clínica em memória volátil (sem dados pessoais), integrado à RENAME, conversão NPH para Glargina (Portaria 056-R), OCIs PMAE (NT 1/2025) e Contrarreferência ARFT-ES.</p>" +
    '<div class="grid">' +
    modules.filter((m) => m.id !== "overview").map((m) => '<article class="panel"><span class="state">' + statusName[m.status] + '</span><h2><a href="#/' + m.id + '">' + m.title + "</a></h2><p>" + m.topics.slice(0, 3).join(" · ") + "</p></article>").join("") +
    "</div>"
  );
}

function tireoideView() {
  return (
    '<div class="eyebrow">Eixo Tireoidiano & Nódulos · SUS-ES</div><h1>Tireoide</h1>' +
    "<p>ACR TI-RADS (2017), Bethesda, dose segura de Levotiroxina e OCI Neuro-Oftalmologia (09.05.01.006-0).</p>" +
    '<section class="panel"><div class="form-grid">' +
    '<div class="field"><label for="ty-comp">Composição</label><select id="ty-comp" class="ctl"><option value="cystic">Cística (0)</option><option value="spongiform">Espongiforme (0)</option><option value="mixed">Mista (1)</option><option value="solid" selected>Sólida (2)</option></select></div>' +
    '<div class="field"><label for="ty-echo">Ecogenicidade</label><select id="ty-echo" class="ctl"><option value="anechoic">Anecoica (0)</option><option value="iso_hyper">Iso/hiperecoica (1)</option><option value="hypo" selected>Hipoecoica (2)</option><option value="very_hypo">Muito hipoecoica (3)</option></select></div>' +
    '<div class="field"><label for="ty-shape">Formato</label><select id="ty-shape" class="ctl"><option value="wider">Mais largo que alto (0)</option><option value="taller">Mais alto que largo (3)</option></select></div>' +
    '<div class="field"><label for="ty-margin">Margem</label><select id="ty-margin" class="ctl"><option value="smooth_ill">Lisa/mal definida (0)</option><option value="lobulated_irregular">Lobulada/irregular (2)</option><option value="extrathyroidal">Extratireoidiana (3)</option></select></div>' +
    '<div class="field"><label for="ty-diam">Diâmetro (cm)</label><input id="ty-diam" class="ctl" type="number" step="0.1" placeholder="1.6"></div>' +
    '<div class="field"><label for="ty-beth">Bethesda prévio</label><select id="ty-beth" class="ctl"><option value="none">Sem PAAF</option><option value="I">I</option><option value="II">II</option><option value="III">III</option><option value="IV">IV</option><option value="V">V</option><option value="VI">VI</option></select></div>' +
    '<div class="field"><label for="ty-tsh">TSH (mUI/L)</label><input id="ty-tsh" class="ctl" type="number" step="0.01" placeholder="8.4"></div>' +
    '<div class="field"><label for="ty-t4l">T4L (ng/dL)</label><input id="ty-t4l" class="ctl" type="number" step="0.01" placeholder="0.85"></div>' +
    '<div class="field"><label for="ty-wt">Peso (kg)</label><input id="ty-wt" class="ctl" type="number" step="0.1" placeholder="68"></div>' +
    '<div class="field"><label for="ty-age">Idade (anos)</label><input id="ty-age" class="ctl" type="number" value="52"></div>' +
    "</div>" +
    '<div class="checks-row">' +
    '<label class="chk"><input type="checkbox" class="ty-foci" value="macro"> Macrocalcificação (+1)</label>' +
    '<label class="chk"><input type="checkbox" class="ty-foci" value="rim"> Casca periférica (+2)</label>' +
    '<label class="chk"><input type="checkbox" class="ty-foci" value="punctate"> Focos puntiformes (+3)</label>' +
    '<label class="chk"><input id="ty-cad" type="checkbox"> Cardiopatia</label>' +
    '<label class="chk"><input id="ty-preg" type="checkbox"> Gestante</label>' +
    '<label class="chk"><input id="ty-orb" type="checkbox"> Orbitopatia Graves grave (OCI 09.05.01.006-0)</label>' +
    "</div>" +
    '<div class="actions"><button type="button" id="ty-run">Classificar TI-RADS e LT4</button><button type="button" class="btn-sec" id="ty-cp">Copiar Prontuário</button></div>' +
    '<div id="ty-st" class="badges-box" role="status"></div>' +
    '<div class="out-grid"><div class="field"><label for="ty-out">Síntese e Contrarreferência</label><textarea id="ty-out" class="ctl out-area" rows="9" readonly></textarea></div></div></section>'
  );
}

function bindTireoide(root) {
  root.querySelector("#ty-run")?.addEventListener("click", () => {
    const foci = Array.from(root.querySelectorAll(".ty-foci:checked")).map((c) => c.value);
    const inp = {
      composition: root.querySelector("#ty-comp")?.value,
      echogenicity: root.querySelector("#ty-echo")?.value,
      shape: root.querySelector("#ty-shape")?.value,
      margin: root.querySelector("#ty-margin")?.value,
      foci,
      maxDiameterCm: numVal(root, "#ty-diam"),
      bethesda: root.querySelector("#ty-beth")?.value,
      tsh: numVal(root, "#ty-tsh"),
      freeT4: numVal(root, "#ty-t4l"),
      weightKg: numVal(root, "#ty-wt"),
      ageYears: numVal(root, "#ty-age"),
      coronaryDisease: Boolean(root.querySelector("#ty-cad")?.checked),
      pregnant: Boolean(root.querySelector("#ty-preg")?.checked),
      gravesOrbitopathyThreat: Boolean(root.querySelector("#ty-orb")?.checked)
    };
    const res = evaluateThyroidSus(inp);
    const out = formatThyroidSusOutputs(inp, res);
    root.querySelector("#ty-st").textContent = res.trLevel + " (" + res.points + " pts) · " + res.noduleAction;
    root.querySelector("#ty-out").value = out.prontuario + "\n\n" + out.contrarreferencia;
  });
  root.querySelector("#ty-cp")?.addEventListener("click", () => copyOut(root, "#ty-out", "#ty-st"));
}

function osseoView() {
  return (
    '<div class="eyebrow">Osteometabolismo · RENAME & Farmácia Cidadã ES</div><h1>Metabolismo ósseo</h1>' +
    "<p>Cálcio corrigido, eixo Ca/PTH/Vitamina D, trava renal de bisfosfonatos (TFGe &lt; 35) e instrução de LME.</p>" +
    '<section class="panel"><div class="form-grid">' +
    '<div class="field"><label for="bo-ca">Cálcio total (mg/dL)</label><input id="bo-ca" class="ctl" type="number" step="0.1" placeholder="10.6"></div>' +
    '<div class="field"><label for="bo-alb">Albumina (g/dL)</label><input id="bo-alb" class="ctl" type="number" step="0.1" value="4.0"></div>' +
    '<div class="field"><label for="bo-pth">PTH (pg/mL)</label><input id="bo-pth" class="ctl" type="number" placeholder="88"></div>' +
    '<div class="field"><label for="bo-vitd">25-OH-VitD (ng/mL)</label><input id="bo-vitd" class="ctl" type="number" placeholder="22"></div>' +
    '<div class="field"><label for="bo-cr">Creatinina (mg/dL)</label><input id="bo-cr" class="ctl" type="number" step="0.01" placeholder="1.45"></div>' +
    '<div class="field"><label for="bo-age">Idade (anos)</label><input id="bo-age" class="ctl" type="number" value="71"></div>' +
    '<div class="field"><label for="bo-sex">Sexo</label><select id="bo-sex" class="ctl"><option value="F">Feminino</option><option value="M">Masculino</option></select></div>' +
    '<div class="field"><label for="bo-ts">Menor T-score</label><input id="bo-ts" class="ctl" type="number" step="0.1" placeholder="-2.8"></div>' +
    "</div>" +
    '<div class="checks-row">' +
    '<label class="chk"><input id="bo-fx" type="checkbox"> Fratura por fragilidade</label>' +
    '<label class="chk"><input id="bo-al" type="checkbox"> Falha ou intolerância ao Alendronato</label>' +
    "</div>" +
    '<div class="actions"><button type="button" id="bo-run">Avaliar eixo mineral e LME</button><button type="button" class="btn-sec" id="bo-cp">Copiar Parecer</button></div>' +
    '<div id="bo-st" class="badges-box" role="status"></div>' +
    '<div class="out-grid"><div class="field"><label for="bo-out">Evolução, LME e Contrarreferência</label><textarea id="bo-out" class="ctl out-area" rows="9" readonly></textarea></div></div></section>'
  );
}

function bindOsseo(root) {
  root.querySelector("#bo-run")?.addEventListener("click", () => {
    const inp = {
      totalCalciumMgDl: numVal(root, "#bo-ca"),
      albuminGDl: numVal(root, "#bo-alb") ?? 4.0,
      pthPgMl: numVal(root, "#bo-pth"),
      vitD25NgMl: numVal(root, "#bo-vitd"),
      creatinineMgDl: numVal(root, "#bo-cr"),
      ageYears: numVal(root, "#bo-age"),
      sex: root.querySelector("#bo-sex")?.value || "F",
      lowestTScore: numVal(root, "#bo-ts"),
      fragilityFracture: Boolean(root.querySelector("#bo-fx")?.checked),
      alendronateFailureOrIntolerance: Boolean(root.querySelector("#bo-al")?.checked)
    };
    const res = evaluateBoneSus(inp);
    const out = formatBoneSusOutputs(inp, res);
    root.querySelector("#bo-st").textContent = "Ca corrigido: " + (res.correctedCalcium ?? "—") + " mg/dL · TFGe: " + (res.egfr ?? "—") + " mL/min";
    root.querySelector("#bo-out").value = out.prontuario + "\n\n" + out.contrarreferencia;
  });
  root.querySelector("#bo-cp")?.addEventListener("click", () => copyOut(root, "#bo-out", "#bo-st"));
}

function obesidadeView() {
  return (
    '<div class="eyebrow">Obesidade Grave & Linha Cirúrgica SUS</div><h1>Obesidade e metabolismo</h1>' +
    "<p>IMC, relação cintura/estatura, critérios da Linha Bariátrica SUS e OCI Risco Cirúrgico (09.02.01.001-8).</p>" +
    '<section class="panel"><div class="form-grid">' +
    '<div class="field"><label for="ob-wt">Peso (kg)</label><input id="ob-wt" class="ctl" type="number" step="0.1" placeholder="118"></div>' +
    '<div class="field"><label for="ob-ht">Estatura (cm)</label><input id="ob-ht" class="ctl" type="number" step="0.5" placeholder="164"></div>' +
    '<div class="field"><label for="ob-wc">Cintura (cm)</label><input id="ob-wc" class="ctl" type="number" placeholder="122"></div>' +
    '<div class="field"><label for="ob-yr">Seguimento SUS (anos)</label><input id="ob-yr" class="ctl" type="number" step="0.5" value="2"></div>' +
    "</div>" +
    '<div class="checks-row">' +
    '<label class="chk"><input type="checkbox" class="ob-c" value="DM2"> DM2</label>' +
    '<label class="chk"><input type="checkbox" class="ob-c" value="HAS"> HAS</label>' +
    '<label class="chk"><input type="checkbox" class="ob-c" value="SAOS"> Apneia do sono</label>' +
    '<label class="chk"><input type="checkbox" class="ob-c" value="Osteoartrose"> Artropatia grave (OCI Ortopedia)</label>' +
    "</div>" +
    '<div class="actions"><button type="button" id="ob-run">Avaliar Linha Bariátrica</button><button type="button" class="btn-sec" id="ob-cp">Copiar Parecer</button></div>' +
    '<div id="ob-st" class="badges-box" role="status"></div>' +
    '<div class="out-grid"><div class="field"><label for="ob-out">Parecer e Plano eMulti</label><textarea id="ob-out" class="ctl out-area" rows="8" readonly></textarea></div></div></section>'
  );
}

function bindObesidade(root) {
  root.querySelector("#ob-run")?.addEventListener("click", () => {
    const comorbidities = Array.from(root.querySelectorAll(".ob-c:checked")).map((c) => c.value);
    const inp = {
      weightKg: numVal(root, "#ob-wt"),
      heightCm: numVal(root, "#ob-ht"),
      waistCm: numVal(root, "#ob-wc"),
      yearsClinicalFollowUp: numVal(root, "#ob-yr") || 0,
      comorbidities
    };
    const res = evaluateObesitySus(inp);
    const out = formatObesitySusOutputs(inp, res);
    root.querySelector("#ob-st").textContent = res.bmiClass;
    root.querySelector("#ob-out").value = out.prontuario + "\n\n" + out.contrarreferencia;
  });
  root.querySelector("#ob-cp")?.addEventListener("click", () => copyOut(root, "#ob-out", "#ob-st"));
}

function lipidiosView() {
  return (
    '<div class="eyebrow">Risco Cardiovascular · RENAME & CEAF</div><h1>Dislipidemias</h1>' +
    "<p>LDL-c (Friedewald), Colesterol Não-HDL, alerta de pancreatite (TG &gt;= 500) e OCI Coronariana (09.02.01.003-4).</p>" +
    '<section class="panel"><div class="form-grid">' +
    '<div class="field"><label for="li-rk">Risco CV</label><select id="li-rk" class="ctl"><option value="muito_alto">Muito alto (&lt; 50)</option><option value="alto" selected>Alto (&lt; 70)</option><option value="intermediario">Intermediário (&lt; 100)</option><option value="baixo">Baixo (&lt; 130)</option></select></div>' +
    '<div class="field"><label for="li-ct">Colesterol Total</label><input id="li-ct" class="ctl" type="number" placeholder="230"></div>' +
    '<div class="field"><label for="li-hdl">HDL-c</label><input id="li-hdl" class="ctl" type="number" placeholder="42"></div>' +
    '<div class="field"><label for="li-tg">Triglicerídeos</label><input id="li-tg" class="ctl" type="number" placeholder="260"></div>' +
    "</div>" +
    '<div class="actions"><button type="button" id="li-run">Calcular metas</button><button type="button" class="btn-sec" id="li-cp">Copiar Conduta</button></div>' +
    '<div id="li-st" class="badges-box" role="status"></div>' +
    '<div class="out-grid"><div class="field"><label for="li-out">Evolução e Contrarreferência</label><textarea id="li-out" class="ctl out-area" rows="8" readonly></textarea></div></div></section>'
  );
}

function bindLipidios(root) {
  root.querySelector("#li-run")?.addEventListener("click", () => {
    const inp = {
      riskCategory: root.querySelector("#li-rk")?.value || "alto",
      totalChol: numVal(root, "#li-ct"),
      hdl: numVal(root, "#li-hdl"),
      triglycerides: numVal(root, "#li-tg")
    };
    const res = evaluateLipidsSus(inp);
    const out = formatLipidsSusOutputs(inp, res);
    root.querySelector("#li-st").textContent = "LDL-c: " + (res.calculatedLdl ?? "TG >= 400") + " mg/dL · Não-HDL: " + (res.nonHdl ?? "—") + " mg/dL";
    root.querySelector("#li-out").value = out.prontuario + "\n\n" + out.contrarreferencia;
  });
  root.querySelector("#li-cp")?.addEventListener("click", () => copyOut(root, "#li-out", "#li-st"));
}

function specialtyGuide(m) {
  const guides = {
    adrenal: [
      ["Incidentaloma Adrenal", "Avaliar UH na TC (< 10 UH = adenoma rico em lipídios), solicitar supressão noturna com 1 mg de Dexametasona às 23h (cortisol 8h <= 1,8 mcg/dL) + Metanefrinas; se HAS ou hipocalemia, relação Aldosterona/Renina. Nunca biopsiar antes de excluir feocromocitoma."],
      ["Insuficiência Adrenal", "Em uso crônico (> 3 semanas de Prednisona >= 7,5 mg/dia): orientar dose de estresse em infecção/febre e Hidrocortisona IV em vômitos ou cirurgia."]
    ],
    hipofise: [
      ["Hiperprolactinemia (antes de RM e Cabergolina)", "Excluir gestação, disfunção primária de TSH, fármacos da rede básica (Metoclopramida, Haloperidol, Risperidona, Amitriptilina, ISRS) e pesquisar Macroprolactina (PEG) se assintomático."],
      ["Macroadenoma & OCI 09.05.01.006-0", "Em lesões >= 10 mm ou próximas ao quiasma óptico, acionar OCI Avaliação Diagnóstica em Neuro-Oftalmologia (campimetria + visão de cores + tonometria + fundo de olho)."]
    ],
    reprodutiva: [
      ["SOP (Rotterdam)", "Diagnóstico de exclusão: solicitar TSH, Prolactina, beta-hCG e 17-OH-progesterona folicular matinal (< 200 ng/dL afasta HAC não clássica). Garantir proteção endometrial se amenorreia > 90 dias."],
      ["Hipogonadismo Masculino", "Confirmar com 2 dosagens matinais em jejum de Testosterona Total baixas fora de doença aguda + LH, FSH e Prolactina."]
    ]
  };
  const items = guides[m.id] || m.topics.map((t) => [t, "Roteiro clínico estruturado."]);
  return (
    '<div class="eyebrow">Guia de Triagem Ambulatorial SUS</div><h1>' + m.title + "</h1>" +
    "<p>Exclusão de causas secundárias na UBS, critérios de LME e articulação com OCIs PMAE.</p>" +
    '<div class="grid">' +
    items.map(([t, b]) => '<article class="panel"><span class="state">Protocolo</span><h2>' + t + "</h2><p>" + b + "</p></article>").join("") +
    "</div>"
  );
}

function evidence() {
  const ocis = [
    pmaeTransversalOcis?.diabeticRetinopathy,
    pmaeTransversalOcis?.neuroOphthalmology,
    pmaeTransversalOcis?.chronicCoronaryInitial,
    pmaeTransversalOcis?.heartFailure,
    pmaeTransversalOcis?.surgicalRisk
  ].filter(Boolean);
  return (
    '<div class="eyebrow">Conhecimento / proveniência & OCIs PMAE</div><h1>Biblioteca científica</h1>' +
    "<p>Parâmetros operacionais (" + (clinicalParameters?.version || "v0.2.1") + ") e fontes candidatas para curadoria.</p>" +
    (ocis.length
      ? '<section class="panel"><h2>OCIs transversais PMAE (NT nº 1/2025-DAET/SAES/MS)</h2><div class="grid">' +
        ocis.map((o) => '<div class="field-card"><strong>' + o.code + '</strong><span class="hint">' + o.name + "</span></div>").join("") +
        "</div></section>"
      : "") +
    '<div class="grid">' +
    candidates.map((s) => '<article class="panel"><span class="state">Candidata</span><h2>' + s.publisher + "</h2><p>Domínio: " + s.domain + '</p><a href="' + s.url + '" target="_blank" rel="noopener noreferrer">Consultar instituição</a></article>').join("") +
    "</div>"
  );
}

function render() {
  const m = active();
  renderNav();
  if (m.id === "overview") view.innerHTML = overview();
  else if (m.id === "diabetes") view.innerHTML = diabetes();
  else if (m.id === "tireoide") view.innerHTML = thyroidNodule();
  else if (m.id === "osseo") view.innerHTML = osseoView();
  else if (m.id === "obesidade") view.innerHTML = obesidadeView();
  else if (m.id === "lipidios") view.innerHTML = lipidiosView();
  else if (m.id === "inbox") view.innerHTML = inbox();
  else if (m.id === "evidence") view.innerHTML = evidence();
  else view.innerHTML = specialtyGuide(m);

  if (m.id === "diabetes") bindDiabetes(view);
  else if (m.id === "tireoide") bindThyroidNodule(view);
  else if (m.id === "osseo") bindOsseo(view);
  else if (m.id === "obesidade") bindObesidade(view);
  else if (m.id === "lipidios") bindLipidios(view);
  else if (m.id === "inbox") bindInbox(view);

  document.title = m.title + " · Endon";
}

search.addEventListener("input", renderNav);
window.addEventListener("hashchange", render);
render();
