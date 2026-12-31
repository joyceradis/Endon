import { modules } from "../modules/registry.js";
import { diabetes, bindDiabetes } from "../modules/diabetes.js";
import {
  tireoide,
  bindTireoide,
  osseo,
  bindOsseo,
  obesidade,
  bindObesidade,
  lipidios,
  bindLipidios,
  specialtyGuide
} from "../modules/clinical_views.js";
import { inbox, bindInbox } from "../modules/inbox.js";
import { candidates, clinicalParameters, pmaeTransversalOcis } from "../evidence/catalog.js";

const view = document.querySelector("#view");
const nav = document.querySelector("#nav");
const search = document.querySelector("#search");
const statusName = { demo: "Estação ativa", planned: "Guia de triagem" };

function active() {
  const id = location.hash.replace(/^#\//, "");
  return modules.find((m) => m.id === id) || modules[0];
}

function renderNav() {
  const selected = active();
  const term = search.value.toLocaleLowerCase("pt-BR");
  nav.replaceChildren();
  for (const m of modules.filter((m) =>
    (m.title + " " + m.topics.join(" ")).toLocaleLowerCase("pt-BR").includes(term)
  )) {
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

function overview() {
  return (
    '<div class="eyebrow">Estação Ambulatorial Zero-PHI · SUS / SESA-ES & PMAE · v0.2</div>' +
    "<h1>Endocrinologia, em sistema.</h1>" +
    "<p>Apoio à decisão clínica ambulatorial em memória volátil (sem armazenamento de dados pessoais), integrado à RENAME, pré-auditoria de LME (Farmácia Cidadã ES), OCIs transversais do PMAE (NT 1/2025) e Contrarreferência ARFT-ES para a APS.</p>" +
    '<div class="grid">' +
    modules
      .filter((m) => m.id !== "overview")
      .map(
        (m) =>
          '<article class="panel"><span class="state">' +
          statusName[m.status] +
          '</span><h2><a href="#/' +
          m.id +
          '">' +
          m.title +
          "</a></h2><p>" +
          m.topics.slice(0, 3).join(" · ") +
          "</p></article>"
      )
      .join("") +
    "</div>"
  );
}

function evidence() {
  const rt = clinicalParameters.renalThresholds;
  const ocis = [
    pmaeTransversalOcis.diabeticRetinopathy,
    pmaeTransversalOcis.neuroOphthalmology,
    pmaeTransversalOcis.chronicCoronaryInitial,
    pmaeTransversalOcis.heartFailure,
    pmaeTransversalOcis.surgicalRisk
  ];
  return (
    '<div class="eyebrow">Conhecimento / proveniência, parâmetros & OCIs PMAE</div>' +
    "<h1>Biblioteca científica</h1>" +
    "<p>Parâmetros operacionais (" +
    clinicalParameters.version +
    "), OCIs transversais da 1ª etapa do PMAE (Nota Técnica nº 1/2025-DAET/SAES/MS) e fila de fontes primárias.</p>" +
    '<section class="panel">' +
    "<h2>OCIs transversais aplicáveis ao ambulatório de Endocrinologia (NT 1/2025)</h2>" +
    "<p class="muted">A 1ª etapa do PMAE contempla grupos próprios em Oncologia (09.01), Cardiologia (09.02), Ortopedia (09.03), Otorrino (09.04) e Oftalmologia (09.05). A consulta endocrinológica utiliza 03.01.01.007-2 (presencial) ou 03.01.01.030-7 (teleconsulta) e articula-se com estas OCIs:</p>" +
    '<div class="grid">' +
    ocis
      .map(
        (o) =>
          '<div class="field-card"><strong>' +
          o.code +
          " · " +
          o.name +
          '</strong><span class="hint">Obrigatórios: ' +
          o.mandatory.join("; ") +
          (o.optional.length ? " | Opcionais (sem reduzir valor): " + o.optional.join("; ") : "") +
          "</span></div>"
      )
      .join("") +
    "</div>" +
    "</section>" +
    '<section class="panel">' +
    "<h2>Travas de segurança ativas no motor clínico</h2>" +
    '<div class="grid">' +
    '<div class="field-card"><strong>Metformina (CKD-EPI)</strong><span class="hint">Máx. 1.000 mg/dia se TFGe &lt; ' +
    rt.metforminReduceMax1000 +
    " mL/min · Suspender se &lt; " +
    rt.metforminStop +
    " mL/min</span></div>" +
    '<div class="field-card"><strong>Glibenclamida</strong><span class="hint">Evitar/suspender em &gt;= 65 anos, fragilidade ou TFGe &lt; ' +
    rt.sulfonylureaStopOrAvoid +
    " mL/min</span></div>" +
    '<div class="field-card"><strong>Bisfosfonatos</strong><span class="hint">Trava renal habitual com TFGe &lt; ' +
    rt.bisphosphonateStop +
    " mL/min</span></div>" +
    '<div class="field-card"><strong>Sobreinsulinização NPH</strong><span class="hint">Alerta quando basal &gt; ' +
    clinicalParameters.insulin.overbasalizationUiPerKg +
    " UI/kg/dia sem controle</span></div>" +
    "</div>" +
    "</section>" +
    '<div class="grid">' +
    candidates
      .map(
        (s) =>
          '<article class="panel"><span class="state">Candidata</span><h2>' +
          s.publisher +
          "</h2><p>Domínio: " +
          s.domain +
          '</p><a href="' +
          s.url +
          '" target="_blank" rel="noopener noreferrer">Consultar instituição</a></article>'
      )
      .join("") +
    "</div>"
  );
}

function render() {
  const m = active();
  renderNav();
  if (m.id === "overview") view.innerHTML = overview();
  else if (m.id === "diabetes") view.innerHTML = diabetes();
  else if (m.id === "tireoide") view.innerHTML = tireoide();
  else if (m.id === "osseo") view.innerHTML = osseo();
  else if (m.id === "obesidade") view.innerHTML = obesidade();
  else if (m.id === "lipidios") view.innerHTML = lipidios();
  else if (m.id === "inbox") view.innerHTML = inbox();
  else if (m.id === "evidence") view.innerHTML = evidence();
  else view.innerHTML = specialtyGuide(m);

  if (m.id === "diabetes") bindDiabetes(view);
  else if (m.id === "tireoide") bindTireoide(view);
  else if (m.id === "osseo") bindOsseo(view);
  else if (m.id === "obesidade") bindObesidade(view);
  else if (m.id === "lipidios") bindLipidios(view);
  else if (m.id === "inbox") bindInbox(view);

  document.title = m.title + " · Endon";
}

search.addEventListener("input", renderNav);
window.addEventListener("hashchange", render);
render();
