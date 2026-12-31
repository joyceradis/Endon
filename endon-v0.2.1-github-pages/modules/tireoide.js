import {
  marechalFlorianoUbs,
  tiradsReferenceRows,
  evaluateThyroidNoduleSus,
  formatThyroidNoduleSusOutputs
} from "../core/thyroidNodule.js";

function tiradsTable() {
  const body = tiradsReferenceRows
    .map(
      (r) =>
        "<tr><td><strong>" +
        r.cat +
        "</strong> (" +
        r.pts +
        ")</td><td>" +
        r.label +
        "</td><td>" +
        r.fna +
        "</td><td>" +
        r.follow +
        "</td><td>" +
        r.route +
        "</td></tr>"
    )
    .join("");

  return (
    '<div class="table-wrap"><table><thead><tr>' +
    "<th>ACR TI-RADS</th><th>Suspeição</th><th>PAAF</th><th>Seguimento USG</th><th>Rota SUS</th>" +
    "</tr></thead><tbody>" +
    body +
    "</tbody></table></div>"
  );
}

export function thyroidNodule() {
  const ubsOptions = marechalFlorianoUbs
    .map((u) => '<option value="' + u.id + '">' + u.label + "</option>")
    .join("");

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    '<div class="eyebrow">Endocrinologia Especializada · Marechal Floriano-ES (Zero-PHI)</div>' +
    "<h1>Nódulo Tireoidiano — Modo Especialista</h1>" +
    "<p>Sessão volátil em memória (sem nome, CPF ou CNS). Integra Regra do TSH, ACR TI-RADS (2017), Bethesda (3ª ed.), semáforo de prazo Lei 30/60 dias, OCIs transversais (NT 1/2025) e carimbo anti-glosa SIGTAP/BPA-I.</p>" +
    '<section class="panel" id="tn-workstation">' +
    "<h2>1. Contexto do atendimento, rede municipal e faturamento</h2>" +
    '<div class="form-grid">' +
    '<div class="field"><label for="tn-cbo">CBO do Especialista</label><select id="tn-cbo" class="ctl">' +
    '<option value="2251-55 (Endocrinologista e Metabologista)" selected>2251-55 — Endocrinologista</option>' +
    '<option value="2252-15 (Cirurgião de Cabeça e Pescoço)">2252-15 — Cir. Cabeça e Pescoço</option>' +
    '<option value="2252-75 (Otorrinolaringologista)">2252-75 — Otorrinolaringologista</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-modality">Modalidade</label><select id="tn-modality" class="ctl">' +
    '<option value="presencial" selected>Presencial (03.01.01.007-2)</option>' +
    '<option value="teleconsulta">Teleconsulta (03.01.01.030-7)</option>' +
    '<option value="teleinterconsulta">Teleinterconsulta (Apoio à UBS)</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-regime">Regime de Faturamento (NT 1/2025)</label><select id="tn-regime" class="ctl">' +
    '<option value="bpa_sla" selected>BPA-I + SIGTAP avulso (1ª etapa PMAE sem OCI tireoide)</option>' +
    '<option value="oci_futura">APAC de OCI (somente se portaria estadual ativa)</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-route">Meta de Prazo (Lei 30/60d)</label><select id="tn-route" class="ctl">' +
    '<option value="30" selected>30 dias (Suspeita Oncológica)</option>' +
    '<option value="60">60 dias (Clínica)</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-start">Data de Abertura da Investigação</label><input id="tn-start" class="ctl" type="date" value="' +
    todayIso +
    '"></div>' +
    '<div class="field"><label for="tn-stage">Momento do Atendimento</label><select id="tn-stage" class="ctl">' +
    '<option value="1ª Consulta (Abertura)">1ª Consulta (Abertura)</option>' +
    '<option value="Retorno Intermediário">Retorno Intermediário</option>' +
    '<option value="Retorno de Encerramento" selected>Retorno de Encerramento</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-ubs">UBS de Origem (Marechal Floriano)</label><select id="tn-ubs" class="ctl">' +
    ubsOptions +
    "</select></div>" +
    "</div>" +
    '<div class="checks-row">' +
    '<label class="chk"><input id="tn-third-party" type="checkbox" checked> Apoio diagnóstico em Consórcio / Terceiro CNES (CIM Pedra Azul / Lab)</label>' +
    '<label class="chk"><input id="tn-cpf-ok" type="checkbox" checked> CPF/CNS conferido no prontuário externo</label>' +
    '<label class="chk"><input id="tn-race-ok" type="checkbox" checked> Raça/Cor preenchida no prontuário externo</label>' +
    '<label class="chk"><input id="tn-orb" type="checkbox"> Orbitopatia Graves moderada/grave (OCI Neuro-Oftalmo 09.05.01.006-0)</label>' +
    "</div>" +
    '<h2 class="subhead">2. Sinais de alerta e eixo hormonal (Regra do TSH)</h2>' +
    '<div class="checks-row">' +
    '<label class="chk"><input id="tn-flag-growth" type="checkbox"> Crescimento rápido</label>' +
    '<label class="chk"><input id="tn-flag-hard" type="checkbox"> Nódulo pétreo / fixo</label>' +
    '<label class="chk"><input id="tn-flag-hoarse" type="checkbox"> Rouquidão / disfagia</label>' +
    '<label class="chk"><input id="tn-flag-ln" type="checkbox"> Linfonodomegalia cervical suspeita</label>' +
    '<label class="chk"><input id="tn-flag-rad" type="checkbox"> Irradiação cervical prévia</label>' +
    '<label class="chk"><input id="tn-flag-mtc" type="checkbox"> História familiar CMT / NEM2</label>' +
    "</div>" +
    '<div class="form-grid">' +
    '<div class="field"><label for="tn-tsh-status">Status do TSH</label><select id="tn-tsh-status" class="ctl">' +
    '<option value="normal" selected>Normal</option>' +
    '<option value="suprimido">Suprimido (&lt; 0,4 mUI/L)</option>' +
    '<option value="elevado">Elevado</option>' +
    '<option value="ausente">Não realizado</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-tsh-val">TSH (mUI/L — opcional)</label><input id="tn-tsh-val" class="ctl" type="number" step="0.01" placeholder="Ex: 1.85"></div>' +
    '<div class="field"><label for="tn-ft4-val">T4 Livre (ng/dL — se TSH alt.)</label><input id="tn-ft4-val" class="ctl" type="number" step="0.01" placeholder="Ex: 1.20"></div>' +
    '<div class="field"><label for="tn-has-usg">Possui USG de Tireoide?</label><select id="tn-has-usg" class="ctl">' +
    '<option value="sim" selected>Sim (calcular ACR TI-RADS)</option>' +
    '<option value="nao">Não (solicitar 02.05.02.012-7)</option>' +
    "</select></div>" +
    "</div>" +
    '<h2 class="subhead">3. Calculadora ACR TI-RADS (2017) e citologia Bethesda (3ª ed.)</h2>' +
    '<div class="form-grid">' +
    '<div class="field"><label for="tn-pattern">Padrão na USG</label><select id="tn-pattern" class="ctl">' +
    '<option value="unico" selected>Nódulo único (E04.1)</option>' +
    '<option value="multinodular">Bócio multinodular (E04.2)</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-loc">Localização</label><select id="tn-loc" class="ctl">' +
    '<option value="lobo direito" selected>Lobo Direito</option>' +
    '<option value="lobo esquerdo">Lobo Esquerdo</option>' +
    '<option value="istmo">Istmo</option>' +
    '<option value="bilateral">Bilateral</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-diam">Maior diâmetro (cm)</label><input id="tn-diam" class="ctl" type="number" step="0.1" min="0.1" max="15" value="1.8" placeholder="Ex: 1.8"></div>' +
    '<div class="field"><label for="tn-comp">1. Composição</label><select id="tn-comp" class="ctl">' +
    '<option value="0">Cístico ou espongiforme (0 -> TR1 direto)</option>' +
    '<option value="1">Misto sólido-cístico (1)</option>' +
    '<option value="2" selected>Sólido ou quase sólido (2)</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-echo">2. Ecogenicidade</label><select id="tn-echo" class="ctl">' +
    '<option value="0">Anecoico (0)</option>' +
    '<option value="1">Hiperecoico ou isoecoico (1)</option>' +
    '<option value="2" selected>Hipoecoico (2)</option>' +
    '<option value="3">Muito hipoecoico (3)</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-shape">3. Formato</label><select id="tn-shape" class="ctl">' +
    '<option value="0" selected>Mais largo que alto (0)</option>' +
    '<option value="3">Mais alto que largo (3)</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-margin">4. Margens</label><select id="tn-margin" class="ctl">' +
    '<option value="0" selected>Lisas ou mal definidas (0)</option>' +
    '<option value="2">Lobuladas ou irregulares (2)</option>' +
    '<option value="3">Extensão extratireoidiana (3)</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-bethesda">Citologia PAAF (Bethesda)</label><select id="tn-bethesda" class="ctl">' +
    '<option value="none" selected>Não realizada / Aguardando</option>' +
    '<option value="I">Bethesda I — Não diagnóstica</option>' +
    '<option value="II">Bethesda II — Benigna</option>' +
    '<option value="III">Bethesda III — AUS</option>' +
    '<option value="IV">Bethesda IV — Neoplasia Folicular</option>' +
    '<option value="V">Bethesda V — Suspeito p/ malignidade</option>' +
    '<option value="VI">Bethesda VI — Maligno</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-attempt">Tentativa de PAAF (se I ou III)</label><select id="tn-attempt" class="ctl">' +
    '<option value="1" selected>1ª PAAF</option>' +
    '<option value="2">2ª PAAF (repetição)</option>' +
    "</select></div>" +
    '<div class="field"><label for="tn-outcome">Desfecho Clínico</label><select id="tn-outcome" class="ctl">' +
    '<option value="aberto">Manter investigação aberta (aguardando exames/PAAF)</option>' +
    '<option value="alta_ubs" selected>Alta com plano p/ UBS</option>' +
    '<option value="seguimento_esp">Seguimento especializado contínuo (BPA-I)</option>' +
    '<option value="alta_complexidade">Encaminhar Cirurgia Cabeça e Pescoço / UNACON</option>' +
    "</select></div>" +
    "</div>" +
    '<div class="checks-row">' +
    '<label class="chk"><input id="tn-foci-macro" type="checkbox"> 5. Focos: Macrocalcificações (+1)</label>' +
    '<label class="chk"><input id="tn-foci-periph" type="checkbox"> 5. Focos: Calcificações periféricas (+2)</label>' +
    '<label class="chk"><input id="tn-foci-punct" type="checkbox"> 5. Focos: Puntiformes / microcalcificações (+3)</label>' +
    '<label class="chk"><input id="tn-neck-usg" type="checkbox"> Solicitar USG de cadeias cervicais (estadiamento)</label>' +
    "</div>" +
    '<div class="actions">' +
    '<button type="button" id="tn-run">Calcular TI-RADS, Bethesda e textos SUS</button>' +
    '<button type="button" class="btn-sec" id="tn-copy-pront">Copiar Evolução + Carimbo SIGTAP</button>' +
    '<button type="button" class="btn-sec" id="tn-copy-aps">Copiar Contrarreferência / Encaminhamento</button>' +
    "</div>" +
    '<div id="tn-badges" class="badges-box" role="status"></div>' +
    '<div class="out-grid">' +
    '<div class="field"><label for="tn-out-pront">Evolução estruturada + Carimbo Regulatório / Anti-Glosa (SIGTAP / BPA-I)</label><textarea id="tn-out-pront" class="ctl out-area" rows="14" readonly placeholder="Clique em Calcular para gerar evolução clínica e carimbo SIGTAP..."></textarea></div>' +
    '<div class="field"><label for="tn-out-aps">Contrarreferência ARFT-ES (UBS Marechal Floriano) ou Encaminhamento Cirúrgico</label><textarea id="tn-out-aps" class="ctl out-area" rows="14" readonly placeholder="Clique em Calcular para gerar contrarreferência UBS, alerta de busca ativa ou encaminhamento UNACON..."></textarea></div>' +
    "</div>" +
    "</section>" +
    '<div class="grid" id="tn-summary-cards">' +
    '<div class="panel"><h2 id="tn-kpi-tirads">—</h2><p>Classificação ACR TI-RADS</p></div>' +
    '<div class="panel"><h2 id="tn-kpi-sla">—</h2><p>Semáforo de Prazo (Lei 30/60d)</p></div>' +
    '<div class="panel"><h2 id="tn-kpi-cid">—</h2><p>CID-10 &amp; Instrumento SUS</p></div>' +
    "</div>" +
    '<section class="panel">' +
    "<h2>Matriz de Referência Rápida — ACR TI-RADS × Rotas SUS</h2>" +
    tiradsTable() +
    '<p class="muted">Lembrete Zero-PHI: validar CPF/CNS, raça/cor e compatibilidade SIGTAP da competência diretamente no prontuário/faturamento (SIA/SUS).</p>' +
    "</section>" +
    '<div class="section"><a href="#/diabetes">Ir para módulo Diabetes</a></div>'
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

export function bindThyroidNodule(root) {
  const runBtn = root.querySelector("#tn-run");
  if (!runBtn) return;
  const badges = root.querySelector("#tn-badges");

  const compute = () => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const input = {
      todayIso,
      cbo: root.querySelector("#tn-cbo")?.value || "2251-55 (Endocrinologista e Metabologista)",
      modality: root.querySelector("#tn-modality")?.value || "presencial",
      pmaeRegime: root.querySelector("#tn-regime")?.value || "bpa_sla",
      routeDays: Number(root.querySelector("#tn-route")?.value || 30),
      cycleStartDate: root.querySelector("#tn-start")?.value || todayIso,
      cycleStage: root.querySelector("#tn-stage")?.value || "Retorno de Encerramento",
      ubsOrigin: root.querySelector("#tn-ubs")?.value || "sede",
      thirdPartyProvider: Boolean(root.querySelector("#tn-third-party")?.checked),
      cpfCheckedExternal: Boolean(root.querySelector("#tn-cpf-ok")?.checked),
      raceColorCheckedExternal: Boolean(root.querySelector("#tn-race-ok")?.checked),
      gravesOrbitopathyThreat: Boolean(root.querySelector("#tn-orb")?.checked),

      flagFastGrowth: Boolean(root.querySelector("#tn-flag-growth")?.checked),
      flagHardFixed: Boolean(root.querySelector("#tn-flag-hard")?.checked),
      flagHoarseness: Boolean(root.querySelector("#tn-flag-hoarse")?.checked),
      flagLymphNode: Boolean(root.querySelector("#tn-flag-ln")?.checked),
      flagRadiation: Boolean(root.querySelector("#tn-flag-rad")?.checked),
      flagMtcFamily: Boolean(root.querySelector("#tn-flag-mtc")?.checked),

      tshStatus: root.querySelector("#tn-tsh-status")?.value || "normal",
      tshValue: parseNum(root.querySelector("#tn-tsh-val")),
      ft4Value: parseNum(root.querySelector("#tn-ft4-val")),
      hasUsg: (root.querySelector("#tn-has-usg")?.value || "sim") === "sim",

      goiterPattern: root.querySelector("#tn-pattern")?.value || "unico",
      location: root.querySelector("#tn-loc")?.value || "lobo direito",
      diameterCm: parseNum(root.querySelector("#tn-diam")),
      composition: Number(root.querySelector("#tn-comp")?.value || 0),
      echogenicity: Number(root.querySelector("#tn-echo")?.value || 0),
      shape: Number(root.querySelector("#tn-shape")?.value || 0),
      margin: Number(root.querySelector("#tn-margin")?.value || 0),
      fociMacro: Boolean(root.querySelector("#tn-foci-macro")?.checked),
      fociPeripheral: Boolean(root.querySelector("#tn-foci-periph")?.checked),
      fociPunctate: Boolean(root.querySelector("#tn-foci-punct")?.checked),

      bethesda: root.querySelector("#tn-bethesda")?.value || "none",
      fnaAttempt: Number(root.querySelector("#tn-attempt")?.value || 1),
      neckStagingRequested: Boolean(root.querySelector("#tn-neck-usg")?.checked),
      outcome: root.querySelector("#tn-outcome")?.value || "aberto"
    };

    const res = evaluateThyroidNoduleSus(input);
    const texts = formatThyroidNoduleSusOutputs(input, res);

    if (badges) {
      const parts = [
        res.tirads.category ? res.tirads.category + " (" + res.tirads.points + " pts)" : "USG pendente",
        res.finalFnaIndicated ? "PAAF: INDICADA" : "PAAF: Não indicada",
        res.sla.label,
        "Alertas: " + res.alerts.length + " · Travas SIGTAP: " + res.safetyPendencies.length
      ];
      badges.textContent = parts.join(" · ");
    }

    const kpiTirads = root.querySelector("#tn-kpi-tirads");
    const kpiSla = root.querySelector("#tn-kpi-sla");
    const kpiCid = root.querySelector("#tn-kpi-cid");
    if (kpiTirads) {
      kpiTirads.textContent = res.tirads.category
        ? res.tirads.category + " (" + res.tirads.points + " pts)"
        : "Sem USG";
    }
    if (kpiSla) {
      kpiSla.textContent = "Dia " + res.sla.daysElapsed + "/" + res.sla.limitDays;
    }
    if (kpiCid) {
      kpiCid.textContent = res.suggestedCid + " · " + (input.pmaeRegime === "oci_futura" ? "APAC OCI" : "BPA-I");
    }

    const pOut = root.querySelector("#tn-out-pront");
    const aOut = root.querySelector("#tn-out-aps");
    if (pOut) pOut.value = texts.prontuario;
    if (aOut) aOut.value = texts.contrarreferencia;
  };

  runBtn.addEventListener("click", compute);
  root.querySelector("#tn-copy-pront")?.addEventListener("click", () => copyField(root, "#tn-out-pront", badges));
  root.querySelector("#tn-copy-aps")?.addEventListener("click", () => copyField(root, "#tn-out-aps", badges));
}
