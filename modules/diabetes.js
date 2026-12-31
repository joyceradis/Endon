import { syntheticLog } from "../ingestion/fixtures.js";
import {
  summarize,
  clinicalSlots,
  evaluateClinicalDiabetesSession,
  buildSusDiabetesNotes
} from "../core/records.js";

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

export function diabetes() {
  const s = summarize(syntheticLog);
  const slotInputs = clinicalSlots
    .map(
      (sl) => `
      <div class="panel" style="padding:0.75rem">
        <label for="gl-${sl.id}"><strong>${sl.label}</strong></label>
        <input id="gl-${sl.id}" data-slot="${sl.id}" type="text" inputmode="numeric" placeholder="mg/dL ou ?" style="width:100%;margin-top:0.35rem" />
        <small class="muted">Vazio = ausente | "?" = ilegível</small>
      </div>`
    )
    .join("");

  return `
    <div class="eyebrow">Diabetes / Ambulatório SUS (Zero-PHI)</div>
    <h1>Registros glicêmicos e decisão clínica</h1>
    <p>Memória volátil (nenhum dado identificável é salvo). Preencha os dados da consulta para calcular TFGe, segurança RENAME, alertas de NPH e textos de prontuário/APS.</p>

    <section class="panel" id="endon-dm-workstation">
      <h2>1. Dados objetivos e esquema em uso</h2>
      <div class="grid">
        <div><label>Idade (anos)<br><input id="dm-age" type="number" value="64" min="18" max="110"></label></div>
        <div><label>Sexo<br><select id="dm-sex"><option value="F">Feminino</option><option value="M">Masculino</option></select></label></div>
        <div><label>Peso (kg)<br><input id="dm-weight" type="number" step="0.1" placeholder="Ex: 74"></label></div>
        <div><label>HbA1c (%)<br><input id="dm-a1c" type="number" step="0.1" placeholder="Ex: 8.6"></label></div>
        <div><label>Creatinina (mg/dL)<br><input id="dm-cr" type="number" step="0.01" placeholder="Ex: 1.35"></label></div>
        <div><label>Metformina (mg/dia)<br><input id="dm-met-dose" type="number" step="500" value="2000"></label></div>
      </div>

      <div class="grid" style="margin-top:0.75rem">
        <div><label>NPH Manhã (UI)<br><input id="dm-nph-m" type="number" value="0" min="0"></label></div>
        <div><label>NPH Almoço (UI)<br><input id="dm-nph-l" type="number" value="0" min="0"></label></div>
        <div><label>NPH Noite (UI)<br><input id="dm-nph-n" type="number" value="0" min="0"></label></div>
        <div><label>Regular Total/dia (UI)<br><input id="dm-reg" type="number" value="0" min="0"></label></div>
      </div>

      <div style="display:flex;gap:1rem;flex-wrap:wrap;margin-top:0.75rem">
        <label><input id="dm-frail" type="checkbox"> Idoso frágil / multimorbidade</label>
        <label><input id="dm-bedtime" type="checkbox" checked> NPH noturna às 22h (desmarcar se faz no jantar)</label>
        <label><input id="dm-glib" type="checkbox"> Usa Glibenclamida</label>
        <label><input id="dm-cvd" type="checkbox"> DCV estabelecida</label>
      </div>

      <h2 style="margin-top:1.25rem">2. Mapa glicêmico do caderninho (mg/dL)</h2>
      <div class="grid">${slotInputs}</div>

      <div style="margin-top:1rem;display:flex;gap:0.75rem;flex-wrap:wrap">
        <button type="button" id="dm-calc-btn">Processar conduta e gerar textos</button>
        <button type="button" id="dm-copy-evol">Copiar Evolução + Checklist LME</button>
        <button type="button" id="dm-copy-aps">Copiar Contrarreferência APS</button>
      </div>

      <div id="dm-results" style="margin-top:1rem"></div>
      <textarea id="dm-out-evol" rows="9" readonly style="width:100%;margin-top:0.75rem" placeholder="A evolução estruturada aparecerá aqui..."></textarea>
      <textarea id="dm-out-aps" rows="6" readonly style="width:100%;margin-top:0.5rem" placeholder="A contrarreferência para a UBS aparecerá aqui..."></textarea>
    </section>

    <details class="panel" style="margin-top:1.25rem">
      <summary>Fixture de auditoria técnica (${s.recorded} registrados, ${s.missing} ausentes, ${s.unreadable} ilegíveis — DEMO-001)</summary>
      ${logTable()}
      <div class="section"><a href="#/inbox">Abrir central de conferência</a></div>
    </details>
  `;
}

export function mountDiabetesWorkstation(root = document) {
  const btn = root.querySelector("#dm-calc-btn");
  if (!btn) return;

  const parseSlotInput = (raw, slotId) => {
    const trimmed = raw.trim();
    if (!trimmed) return { slot: slotId, status: "missing", value: null };
    if (trimmed === "?") return { slot: slotId, status: "unreadable", value: null };
    const num = Number(trimmed.replace(",", "."));
    if (!Number.isFinite(num) || num < 0) return { slot: slotId, status: "unreadable", value: null };
    return { slot: slotId, status: "recorded", value: num };
  };

  const runEvaluation = () => {
    const metDose = Number(root.querySelector("#dm-met-dose")?.value || 0);
    const input = {
      ageYears: Number(root.querySelector("#dm-age")?.value || 58),
      sex: root.querySelector("#dm-sex")?.value || "F",
      frail: Boolean(root.querySelector("#dm-frail")?.checked),
      weightKg: Number(root.querySelector("#dm-weight")?.value || 0) || null,
      a1c: Number(root.querySelector("#dm-a1c")?.value || 0) || null,
      creatinineMgDl: Number(root.querySelector("#dm-cr")?.value || 0) || null,
      onMetformin: metDose > 0,
      metforminDoseMg: metDose,
      nphMorning: Number(root.querySelector("#dm-nph-m")?.value || 0),
      nphLunch: Number(root.querySelector("#dm-nph-l")?.value || 0),
      nphNight: Number(root.querySelector("#dm-nph-n")?.value || 0),
      nphNightAtBedtime22h: Boolean(root.querySelector("#dm-bedtime")?.checked),
      regularTotal: Number(root.querySelector("#dm-reg")?.value || 0),
      onGlibenclamide: Boolean(root.querySelector("#dm-glib")?.checked),
      hasEstablishedCvd: Boolean(root.querySelector("#dm-cvd")?.checked),
      glucoseMap: clinicalSlots.map((sl) =>
        parseSlotInput(root.querySelector(`#gl-${sl.id}`)?.value || "", sl.id)
      )
    };

    const evaluation = evaluateClinicalDiabetesSession(input);
    const notes = buildSusDiabetesNotes(input, evaluation);

    const resBox = root.querySelector("#dm-results");
    if (resBox) {
      const egfrBadge = evaluation.egfr !== null ? `TFGe CKD-EPI: <strong>${evaluation.egfr} mL/min</strong>` : "TFGe: informe creatinina";
      const insulinBadge = evaluation.tdiPerKg !== null ? ` · Dose total insulina: <strong>${evaluation.tdiPerKg} UI/kg/dia</strong>` : "";
      resBox.innerHTML = `<p>${egfrBadge}${insulinBadge}</p>`;
    }

    const evolArea = root.querySelector("#dm-out-evol");
    const apsArea = root.querySelector("#dm-out-aps");
    if (evolArea) evolArea.value = notes.evolucao;
    if (apsArea) apsArea.value = notes.contrarreferenciaAps;
  };

  btn.addEventListener("click", runEvaluation);

  root.querySelector("#dm-copy-evol")?.addEventListener("click", () => {
    const val = root.querySelector("#dm-out-evol")?.value;
    if (val) navigator.clipboard?.writeText(val);
  });

  root.querySelector("#dm-copy-aps")?.addEventListener("click", () => {
    const val = root.querySelector("#dm-out-aps")?.value;
    if (val) navigator.clipboard?.writeText(val);
  });
}
