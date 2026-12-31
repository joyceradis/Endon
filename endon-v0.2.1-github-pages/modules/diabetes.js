import { syntheticLog } from "../ingestion/fixtures.js";
import { summarize } from "../core/records.js";
import {
  clinicalGlucoseSlots,
  evaluateDiabetesSus,
  formatDiabetesSusOutputs
} from "../core/clinical.js";
import {
  evaluateGlargineSwitchSus,
  formatGlargineLmeBlock
} from "../core/glargine.js";

const label = {
  jejum: "Jejum",
  "pos-cafe": "Pós-café",
  "pre-almoco": "Pré-almoço",
  "pos-almoco": "Pós-almoço",
  noite: "Noite"
};
const state = { recorded: "Registrado", missing: "Ausente", unreadable: "Ilegível" };

export function rows() {
  return syntheticLog.observations
    .map(
      (o) =>
        "<tr><td>" +
        label[o.slot] +
        "</td><td>" +
        (o.value === null ? "—" : o.value + " " + o.unit) +
        "</td><td>" +
        state[o.status] +
        "</td></tr>"
    )
    .join("");
}

export function logTable() {
  return (
    '<div class="table-wrap"><table><thead><tr><th>Horário</th><th>Valor</th><th>Estado</th></tr></thead><tbody>' +
    rows() +
    "</tbody></table></div>"
  );
}

function barHeightClass(val, max) {
  if (val === null || max <= 0) return "bar-empty";
  const pct = Math.min(100, Math.max(10, Math.round((val / max) * 10) * 10));
  return "bar-h" + pct;
}

export function diabetes() {
  const s = summarize(syntheticLog);
  const max = Math.max(
    ...syntheticLog.observations.filter((o) => o.value !== null).map((o) => o.value),
    1
  );

  const slotCards = clinicalGlucoseSlots
    .map(
      (sl) =>
        '<div class="field-card">' +
        '<label for="gl-' + sl.id + '">' + sl.label + "</label>" +
        '<input id="gl-' + sl.id + '" class="ctl" type="text" inputmode="numeric" placeholder="mg/dL ou ?">' +
        '<span class="hint">Vazio = ausente · ? = ilegível</span>' +
        "</div>"
    )
    .join("");

  return (
    '<div class="eyebrow">Diabetes / Ambulatório SUS-ES, Glargina & OCIs PMAE (Zero-PHI)</div>' +
    "<h1>Registros glicêmicos</h1>" +
    "<p>Sessão volátil em memória (sem nome, CPF ou CNS). Calcula TFGe CKD-EPI 2021, travas RENAME, conversão NPH para Glargina U100 (UBS direta vs. LME Portaria 056-R), OCIs transversais (NT 1/2025) e Contrarreferência APS.</p>" +
    '<section class="panel" id="dm-workstation">' +
    "<h2>1. Parâmetros clínicos e esquema atual</h2>" +
    '<div class="form-grid">' +
    '<div class="field"><label for="dm-type">Tipo de Diabetes</label><select id="dm-type" class="ctl"><option value="DM2" selected>DM2</option><option value="DM1">DM1</option></select></div>' +
    '<div class="field"><label for="dm-age">Idade (anos)</label><input id="dm-age" class="ctl" type="number" min="2" max="115" value="64"></div>' +
    '<div class="field"><label for="dm-sex">Sexo biológico</label><select id="dm-sex" class="ctl"><option value="F">Feminino</option><option value="M">Masculino</option></select></div>' +
    '<div class="field"><label for="dm-weight">Peso (kg)</label><input id="dm-weight" class="ctl" type="number" step="0.1" placeholder="Ex: 74"></div>' +
    '<div class="field"><label for="dm-a1c">HbA1c (%)</label><input id="dm-a1c" class="ctl" type="number" step="0.1" placeholder="Ex: 8.6"></div>' +
    '<div class="field"><label for="dm-cr">Creatinina (mg/dL)</label><input id="dm-cr" class="ctl" type="number" step="0.01" placeholder="Ex: 1.35"></div>' +
    '<div class="field"><label for="dm-met">Metformina (mg/dia)</label><input id="dm-met" class="ctl" type="number" step="250" value="2000"></div>' +
    '<div class="field"><label for="dm-nph-m">NPH Manhã (UI)</label><input id="dm-nph-m" class="ctl" type="number" min="0" value="0"></div>' +
    '<div class="field"><label for="dm-nph-l">NPH Almoço (UI)</label><input id="dm-nph-l" class="ctl" type="number" min="0" value="0"></div>' +
    '<div class="field"><label for="dm-nph-n">NPH Noite (UI)</label><input id="dm-nph-n" class="ctl" type="number" min="0" value="0"></div>' +
    '<div class="field"><label for="dm-reg">Regular Total/dia (UI)</label><input id="dm-reg" class="ctl" type="number" min="0" value="0"></div>' +
    '<div class="field"><label for="dm-hypo-wk">Hipos/sem (mapa 30d)</label><input id="dm-hypo-wk" class="ctl" type="number" min="0" value="0" placeholder="<54 ou sintom <70"></div>' +
    '<div class="field"><label for="dm-hypo-noc">Hipos noturnas/sem</label><input id="dm-hypo-noc" class="ctl" type="number" min="0" value="0"></div>' +
    "</div>" +
    '<div class="checks-row">' +
    '<label class="chk"><input id="dm-frail" type="checkbox"> Idoso frágil / multimorbidade</label>' +
    '<label class="chk"><input id="dm-22h" type="checkbox" checked> NPH noturna às 22h (desmarcar se jantar)</label>' +
    '<label class="chk"><input id="dm-lipo-ok" type="checkbox"> Lipo-hipertrofia afastada (rodízio ok)</label>' +
    '<label class="chk"><input id="dm-homo-ok" type="checkbox"> Homogeneização suave da NPH conferida</label>' +
    '<label class="chk"><input id="dm-glib" type="checkbox"> Em uso de Glibenclamida</label>' +
    '<label class="chk"><input id="dm-cvd" type="checkbox"> DCV aterosclerótica estabelecida</label>' +
    '<label class="chk"><input id="dm-ret" type="checkbox" checked> Rastreio retinopatia pendente (OCI 09.05.01.004-3)</label>' +
    '<label class="chk"><input id="dm-cadhf" type="checkbox"> Suspeita coronariana / IC (OCIs 09.02.01.003-4 / 006-9)</label>' +
    "</div>" +
    '<h2 class="subhead">2. Mapa glicêmico do caderninho da UBS (7 pontos)</h2>' +
    '<div class="form-grid">' + slotCards + "</div>" +
    '<div class="actions">' +
    '<button type="button" id="dm-run">Calcular segurança, Glargina e textos SUS</button>' +
    '<button type="button" class="btn-sec" id="dm-copy-pront">Copiar Evolução + LME + OCI</button>' +
    '<button type="button" class="btn-sec" id="dm-copy-aps">Copiar Contrarreferência UBS</button>' +
    "</div>" +
    '<div id="dm-badges" class="badges-box" role="status"></div>' +
    '<div class="out-grid">' +
    '<div class="field"><label for="dm-out-pront">Evolução estruturada, Conversão Glargina, LME e OCIs PMAE</label><textarea id="dm-out-pront" class="ctl out-area" rows="12" readonly placeholder="Clique em Calcular para gerar evolução, conversão NPH->Glargina, checklist LME e OCIs..."></textarea></div>' +
    '<div class="field"><label for="dm-out-aps">Contrarreferência ARFT-ES para a equipe de APS / UBS</label><textarea id="dm-out-aps" class="ctl out-area" rows="12" readonly placeholder="Clique em Calcular para gerar o plano compartilhado com a UBS..."></textarea></div>' +
    "</div>" +
    "</section>" +
    '<div class="grid">' +
    [
      [s.recorded, "Registrados (DEMO-001)"],
      [s.missing, "Ausentes (DEMO-001)"],
      [s.unreadable, "Ilegíveis (DEMO-001)"]
    ]
      .map(([n, t]) => '<div class="panel"><h2>' + n + "</h2><p>" + t + "</p></div>")
      .join("") +
    "</div>" +
    '<section class="panel">' +
    "<h2>Distribuição por horário (fixture sintética DEMO-001)</h2>" +
    '<div class="chart" aria-hidden="true">' +
    syntheticLog.observations
      .map(
        (o) =>
          '<div class="bar-col"><div>' +
          (o.value === null ? "—" : o.value) +
          '</div><div class="bar ' +
          barHeightClass(o.value, max) +
          '"></div><div class="bar-label">' +
          label[o.slot] +
          "</div></div>"
      )
      .join("") +
    "</div>" +
    logTable() +
    '<p class="muted">Lacunas preservadas no contrato sintético v1.</p>' +
    "</section>" +
    '<div class="section"><a href="#/inbox">Abrir central de conferência</a></div>'
  );
}

function parseNum(el) {
  if (!el || el.value === "") return null;
  const v = Number(String(el.value).replace(",", "."));
  return Number.isFinite(v) ? v : null;
}

function copyField(root, selector, statusEl) {
  const area = root.querySelector(selector);
  if (!area || !area.value) return;
  area.select();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(area.value).catch(() => {});
  }
  if (statusEl) statusEl.textContent = "Texto copiado para a área de transferência.";
}

export function bindDiabetes(root) {
  const runBtn = root.querySelector("#dm-run");
  if (!runBtn) return;
  const badges = root.querySelector("#dm-badges");

  const compute = () => {
    const glucoseMap = clinicalGlucoseSlots.map((sl) => {
      const raw = (root.querySelector("#gl-" + sl.id)?.value || "").trim();
      if (!raw) return { slot: sl.id, status: "missing", value: null };
      if (raw === "?") return { slot: sl.id, status: "unreadable", value: null };
      const num = Number(raw.replace(",", "."));
      if (!Number.isFinite(num) || num < 0) return { slot: sl.id, status: "unreadable", value: null };
      return { slot: sl.id, status: "recorded", value: num };
    });

    const hasSevereOrNocturnalInMap = glucoseMap.some(
      (o) =>
        o.status === "recorded" &&
        typeof o.value === "number" &&
        (o.value < 54 || (o.slot === "madrugada" && o.value < 70))
    );

    const input = {
      dmType: root.querySelector("#dm-type")?.value || "DM2",
      ageYears: parseNum(root.querySelector("#dm-age")),
      sex: root.querySelector("#dm-sex")?.value || "F",
      frail: Boolean(root.querySelector("#dm-frail")?.checked),
      weightKg: parseNum(root.querySelector("#dm-weight")),
      a1c: parseNum(root.querySelector("#dm-a1c")),
      creatinineMgDl: parseNum(root.querySelector("#dm-cr")),
      metforminDoseMg: parseNum(root.querySelector("#dm-met")) || 0,
      nphMorning: parseNum(root.querySelector("#dm-nph-m")) || 0,
      nphLunch: parseNum(root.querySelector("#dm-nph-l")) || 0,
      nphNight: parseNum(root.querySelector("#dm-nph-n")) || 0,
      nphNightAt22h: Boolean(root.querySelector("#dm-22h")?.checked),
      regularTotal: parseNum(root.querySelector("#dm-reg")) || 0,
      weeklyHypoCount30d: parseNum(root.querySelector("#dm-hypo-wk")) || 0,
      nocturnalHypoPerWeek30d: parseNum(root.querySelector("#dm-hypo-noc")) || 0,
      lipohypertrophyChecked: Boolean(root.querySelector("#dm-lipo-ok")?.checked),
      homogenizationChecked: Boolean(root.querySelector("#dm-homo-ok")?.checked),
      onGlibenclamide: Boolean(root.querySelector("#dm-glib")?.checked),
      hasEstablishedCvd: Boolean(root.querySelector("#dm-cvd")?.checked),
      retinopathyPending: Boolean(root.querySelector("#dm-ret")?.checked),
      suspectedHeartFailureOrCad: Boolean(root.querySelector("#dm-cadhf")?.checked),
      glucoseMap
    };

    const res = evaluateDiabetesSus(input);
    const glargine = evaluateGlargineSwitchSus({
      ...input,
      egfr: res.egfr,
      hasSevereOrLevel2HypoInMap: hasSevereOrNocturnalInMap
    });
    const texts = formatDiabetesSusOutputs(input, res);
    const glargineBlock = formatGlargineLmeBlock(input, glargine);

    if (badges) {
      const parts = [
        res.egfr !== null ? "TFGe CKD-EPI: " + res.egfr + " mL/min (" + res.kdigo + ")" : "TFGe: sem Cr/idade>=18",
        glargine.recommendedGlargineUi !== null
          ? "Glargina sugerida: " + glargine.recommendedGlargineUi + " UI 1x/dia (" + (glargine.accessCategory === "ubs_direta" ? "UBS direta" : "LME Farmácia Cidadã") + ")"
          : "Sem NPH basal informada",
        "Alertas: " + res.alerts.length + " · Travas pré-troca: " + glargine.safetyPendencies.length
      ];
      badges.textContent = parts.join(" · ");
    }

    const pOut = root.querySelector("#dm-out-pront");
    const aOut = root.querySelector("#dm-out-aps");
    if (pOut) {
      pOut.value = glargineBlock ? texts.prontuario + "\n\n" + glargineBlock : texts.prontuario;
    }
    if (aOut) {
      const glargineAps =
        glargine.recommendedGlargineUi !== null
          ? "\n5. Transição p/ Glargina U100 (se efetivada): " + glargine.conversionRationale + " " + glargine.titrationGuide
          : "";
      aOut.value = texts.contrarreferencia + glargineAps;
    }
  };

  runBtn.addEventListener("click", compute);
  root.querySelector("#dm-copy-pront")?.addEventListener("click", () => copyField(root, "#dm-out-pront", badges));
  root.querySelector("#dm-copy-aps")?.addEventListener("click", () => copyField(root, "#dm-out-aps", badges));
}
