'use strict';

(function () {
  const catalogItems = [
    { id: 'diabetes', title: 'Diabetes, Glargina & OCI 09.05.01.004-3', description: 'Mapa de 7 pontos, CKD-EPI 2021, travas RENAME, conversão NPH -> Glargina U100 (UBS direta vs. LME Portaria 056-R), OCI Retinopatia Diabética e Contrarreferência UBS.' },
    { id: 'thyroid', title: 'Tireoide (ACR TI-RADS 2017)', description: 'Pontuação ecográfica TR1-TR5 (PAAF SIGTAP vs. seguimento), Bethesda, dose segura de Levotiroxina e OCI Neuro-Oftalmologia (09.05.01.006-0).' },
    { id: 'bone', title: 'Metabolismo Ósseo (RENAME / CEAF)', description: 'Cálcio corrigido pela albumina, eixo Ca/PTH/Vitamina D, trava renal de bisfosfonatos (TFGe < 35) e justificativa LME pós-Alendronato.' },
    { id: 'obesity', title: 'Obesidade, Bariátrica & OCI Risco Cirúrgico', description: 'IMC, cintura/estatura, critérios longitudinais no SUS e integração com OCI 09.02.01.001-8 e OCIs Ortopédicas (09.03.01.001-1 / 002-0).' },
    { id: 'lipids', title: 'Dislipidemias & OCI Coronariana', description: 'LDL-c (Friedewald), Colesterol Não-HDL, alerta de pancreatite para TG >= 500 mg/dL, metas SBC/SBD e OCI 09.02.01.003-4.' },
    { id: 'triage', title: 'Adrenal, Hipófise & Mapa OCIs NT 1/2025', description: 'Incidentaloma adrenal, hiperprolactinemia, macroadenoma selar com OCI Neuro-Oftalmologia (09.05.01.006-0 — campimetria), SOP e regras PMAE.' }
  ];

  let selected = 'diabetes';
  const cards = document.getElementById('cards');
  const search = document.getElementById('search');
  const titleEl = document.getElementById('section-title');
  const subEl = document.getElementById('active-subtitle');
  let workstation = document.getElementById('workstation');
  if (!workstation && cards && cards.parentNode) {
    workstation = document.createElement('div');
    workstation.id = 'workstation';
    cards.parentNode.insertBefore(workstation, cards);
  }

  const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const fIn = (id, lbl, attrs) => '<label class="f-item">' + lbl + '<input class="f-ctl" id="' + id + '" ' + attrs + '></label>';
  const fSel = (id, lbl, opts) => '<label class="f-item">' + lbl + '<select class="f-ctl" id="' + id + '">' + opts.map((o) => '<option value="' + o[0] + '"' + (o[2] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></label>';
  const fChk = (id, lbl, chk, cls, val) => '<label class="chk-lbl"><input type="checkbox"' + (id ? ' id="' + id + '"' : '') + (cls ? ' class="' + cls + '"' : '') + (val ? ' value="' + val + '"' : '') + (chk ? ' checked' : '') + '> ' + lbl + '</label>';

  function setTitle(t, sub) {
    if (titleEl) titleEl.textContent = t;
    if (subEl) subEl.textContent = sub;
  }

  function calcEgfr(cr, age, sex) {
    if (!(cr > 0) || !(age >= 18)) return null;
    const fem = sex === 'F';
    const r = cr / (fem ? 0.7 : 0.9);
    return Math.round(142 * Math.pow(Math.min(r, 1), fem ? -0.241 : -0.302) * Math.pow(Math.max(r, 1), -1.2) * Math.pow(0.9938, age) * (fem ? 1.012 : 1));
  }

  function num(id) {
    const el = document.getElementById(id);
    if (!el || el.value === '') return null;
    const n = Number(String(el.value).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }

  function copyVal(id, statusId) {
    const el = document.getElementById(id);
    if (!el || !el.value) return;
    el.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(el.value).catch(function () {});
    }
    const st = document.getElementById(statusId);
    if (st) st.textContent = 'Texto copiado para a área de transferência.';
  }

  function renderDiabetes() {
    setTitle('Diabetes Ambulatorial SUS-ES & Conversão Glargina', 'CKD-EPI 2021 · Travas RENAME · NPH -> Glargina U100 (UBS vs. Portaria 056-R) · OCI 09.05.01.004-3');
    const slots = [
      ['jejum', 'Jejum'], ['pos-cafe', 'Pós-café (2h)'], ['pre-almoco', 'Pré-almoço'],
      ['pos-almoco', 'Pós-almoço (2h)'], ['pre-jantar', 'Pré-jantar'], ['pos-jantar', 'Pós-jantar (2h)'], ['madrugada', 'Madrugada (03h)']
    ];
    const slotHtml = slots.map((s) => '<label class="f-item">' + s[1] + '<input class="f-ctl" id="p-gl-' + s[0] + '" type="text" inputmode="numeric" placeholder="mg/dL ou ?"><span>Vazio = ausente · ? = ilegível</span></label>').join('');

    workstation.innerHTML =
      '<div class="panel-box"><h3>1. Dados clínicos, insulinoterapia e critérios Glargina (SUS-ES)</h3><div class="f-grid">' +
      fSel('p-dm-type', 'Tipo de DM', [['DM2', 'DM2', true], ['DM1', 'DM1', false]]) +
      fIn('p-dm-age', 'Idade (anos)', 'type="number" min="2" max="115" value="64"') +
      fSel('p-dm-sex', 'Sexo', [['F', 'Feminino', true], ['M', 'Masculino', false]]) +
      fIn('p-dm-wt', 'Peso (kg)', 'type="number" step="0.1" placeholder="74"') +
      fIn('p-dm-a1c', 'HbA1c (%)', 'type="number" step="0.1" placeholder="8.6"') +
      fIn('p-dm-cr', 'Creatinina (mg/dL)', 'type="number" step="0.01" placeholder="1.35"') +
      fIn('p-dm-met', 'Metformina (mg/dia)', 'type="number" step="250" value="2000"') +
      fIn('p-dm-nm', 'NPH Manhã (UI)', 'type="number" min="0" value="0"') +
      fIn('p-dm-nl', 'NPH Almoço (UI)', 'type="number" min="0" value="0"') +
      fIn('p-dm-nn', 'NPH Noite (UI)', 'type="number" min="0" value="0"') +
      fIn('p-dm-reg', 'Regular Total/dia (UI)', 'type="number" min="0" value="0"') +
      fIn('p-dm-hwk', 'Hipos/sem (mapa 30d)', 'type="number" min="0" value="0"') +
      fIn('p-dm-hnoc', 'Hipos noturnas/sem', 'type="number" min="0" value="0"') +
      '</div><div class="chk-wrap">' +
      fChk('p-dm-frail', 'Idoso frágil') +
      fChk('p-dm-22h', 'NPH noturna às 22h (desmarcar se jantar)', true) +
      fChk('p-dm-lipo', 'Lipo-hipertrofia afastada') +
      fChk('p-dm-homo', 'Homogeneização suave NPH conferida') +
      fChk('p-dm-glib', 'Usa Glibenclamida') +
      fChk('p-dm-cvd', 'DCV estabelecida') +
      fChk('p-dm-ret', 'Retinopatia pendente (OCI 09.05.01.004-3)', true) +
      fChk('p-dm-cadhf', 'Investigar DAC / IC (OCIs 09.02.01.003-4 / 006-9)') +
      '</div><h3 class="sub-h">2. Mapa glicêmico do caderninho</h3><div class="f-grid">' + slotHtml + '</div>' +
      '<div class="btn-row">' +
      '<button type="button" class="btn-pri" id="p-dm-calc">Calcular segurança, Glargina e textos</button>' +
      '<button type="button" class="btn-alt" id="p-dm-cp1">Copiar Evolução + Glargina + LME</button>' +
      '<button type="button" class="btn-alt" id="p-dm-cp2">Copiar Contrarreferência UBS</button>' +
      '</div><div id="p-dm-st" class="badge-bar" role="status"></div>' +
      '<div class="o-grid">' +
      '<label class="f-item">Evolução, Conversão Glargina, LME e OCIs PMAE<textarea class="f-ctl" id="p-dm-o1" rows="12" readonly></textarea></label>' +
      '<label class="f-item">Contrarreferência ARFT-ES (APS / UBS)<textarea class="f-ctl" id="p-dm-o2" rows="12" readonly></textarea></label>' +
      '</div></div>';

    document.getElementById('p-dm-calc').addEventListener('click', function () {
      const dmType = document.getElementById('p-dm-type').value;
      const age = num('p-dm-age') || 58;
      const sex = document.getElementById('p-dm-sex').value;
      const frail = document.getElementById('p-dm-frail').checked;
      const wt = num('p-dm-wt');
      const a1c = num('p-dm-a1c');
      const cr = num('p-dm-cr');
      const met = num('p-dm-met') || 0;
      const nm = num('p-dm-nm') || 0;
      const nl = num('p-dm-nl') || 0;
      const nn = num('p-dm-nn') || 0;
      const reg = num('p-dm-reg') || 0;
      const hwk = num('p-dm-hwk') || 0;
      const hnoc = num('p-dm-hnoc') || 0;
      const at22 = document.getElementById('p-dm-22h').checked;
      const lipoOk = document.getElementById('p-dm-lipo').checked;
      const homoOk = document.getElementById('p-dm-homo').checked;
      const glib = document.getElementById('p-dm-glib').checked;
      const cvd = document.getElementById('p-dm-cvd').checked;
      const ret = document.getElementById('p-dm-ret').checked;
      const cadhf = document.getElementById('p-dm-cadhf').checked;

      const egfr = calcEgfr(cr, age, sex);
      const alerts = [];
      const lme = [];
      const ocis = [];
      const rec = [];
      let miss = 0;
      let unread = 0;

      slots.forEach(function (s) {
        const raw = (document.getElementById('p-gl-' + s[0]).value || '').trim();
        if (!raw) { miss++; return; }
        if (raw === '?') { unread++; return; }
        const v = Number(raw.replace(',', '.'));
        if (!Number.isFinite(v) || v < 0) { unread++; return; }
        rec.push({ id: s[0], label: s[1], v: v });
      });

      const h2 = rec.filter((x) => x.v < 54);
      const h1 = rec.filter((x) => x.v >= 54 && x.v < 70);
      if (h2.length) alerts.push('HIPOGLICEMIA NÍVEL 2 (< 54 mg/dL) em ' + h2.map((x) => x.label + ' (' + x.v + ')').join(', ') + ': reduzir dose antes de intensificar.');
      else if (h1.length) alerts.push('Hipoglicemia (< 70 mg/dL) em ' + h1.map((x) => x.label + ' (' + x.v + ')').join(', ') + '.');

      const fast = rec.find((x) => x.id === 'jejum');
      const dawn = rec.find((x) => x.id === 'madrugada');
      const fMax = frail ? 150 : 130;
      if (fast && fast.v > fMax && nn > 0 && !at22) alerts.push('Jejum elevado com NPH no jantar: transferir NPH noturna para 22h e aferir glicemia às 03h.');
      if (dawn && dawn.v < 70 && fast && fast.v > fMax) alerts.push('Hipoglicemia às 03h seguida de hiperglicemia matinal: reduzir NPH noturna.');
      if (unread > 0) alerts.push(unread + ' horário(s) ilegível(is) no mapa glicêmico: alinhar registro com UBS.');

      if (egfr !== null) {
        if (met > 0 && egfr < 30) alerts.push('SUSPENDER Metformina: TFGe ' + egfr + ' mL/min (< 30).');
        else if (met > 1000 && egfr < 45) alerts.push('REDUZIR Metformina para máx. 1.000 mg/dia (TFGe ' + egfr + ' mL/min).');
        if (glib && (egfr < 60 || age >= 65 || frail)) alerts.push('Suspender Glibenclamida por completo (risco de hipoglicemia prolongada em idoso/DRC).');
      } else if (glib && (age >= 65 || frail)) {
        alerts.push('Suspender Glibenclamida em idoso/frágil.');
      }

      const basal = nm + nl + nn;
      const nphApps = [nm, nl, nn].filter((d) => d > 0).length;
      const totIns = basal + reg;
      const tdiKg = wt > 0 && totIns > 0 ? (totIns / wt).toFixed(2) : null;
      if (wt > 0 && basal / wt > 0.5 && (!a1c || a1c > 7.5)) {
        alerts.push('Sobreinsulinização basal provável (' + (basal / wt).toFixed(2) + ' UI/kg/dia > 0,5): checar lipo-hipertrofia, homogeneização da NPH e pós-prandiais.');
      }
      if (dmType === 'DM2' && ((cvd && age >= 40) || age >= 65 || (egfr !== null && egfr >= 25 && egfr < 60)) && (egfr === null || egfr >= 25)) {
        lme.push('Avaliar Dapagliflozina 10 mg via LME/Farmácia Cidadã ES (confirmar critérios vigentes de idade, DCV/DRC e TFGe no PCDT MS).');
      }

      let glargineText = '';
      let glargineShort = '';
      if (basal > 0) {
        const hasHypoRule = hwk >= 2 || hnoc >= 1 || h2.length > 0 || (dawn && dawn.v < 70);
        let via = '';
        if (age >= 70 || (age >= 2 && age < 18 && dmType === 'DM1')) {
          via = 'ACESSO DIRETO UBS / FARMÁCIA MUNICIPAL (sem LME estadual): ' + age + ' anos (' + dmType + ') — prescrição direta conforme pactuação/estoque municipal.';
          glargineShort = 'UBS direta';
        } else {
          const normRef = dmType === 'DM1' ? 'PCDT MS DM1 / CEAF-ES' : 'Portaria SESA-ES nº 056-R';
          via = 'FARMÁCIA CIDADÃ ESTADUAL (Processo LME · ' + dmType + ', ' + age + 'a · ' + normRef + '): ' + (hasHypoRule ? 'critério de hipoglicemia atendido — anexar LME + Mapa 30 dias + HbA1c + Receita/TER.' : 'exige documentar >= 2 hipos/sem (<54 ou sintom <70) OU >= 1 noturna/sem em mapa de 30 dias.');
          glargineShort = 'LME CEAF';
        }
        const pend = [];
        if (!lipoOk) pend.push('palpar lipo-hipertrofia/rodízio');
        if (glib) pend.push('suspender glibenclamida');
        if (!homoOk) pend.push('conferir rolagem suave da NPH 10-20x sem sacudir');
        if (nn > 0 && !at22) pend.push('testar NPH noturna às 22h');

        const doseGlarg = nphApps >= 2 ? Math.max(1, Math.round(basal * 0.8)) : Math.round(basal);
        const highRisk = frail || age >= 70 || h2.length > 0 || hwk >= 2 || (egfr !== null && egfr < 45);
        const convStr = nphApps >= 2
          ? 'NPH ' + nphApps + 'x/dia (basal ' + basal + ' UI, sem somar Regular) -> -20% = ' + doseGlarg + ' UI de Glargina U100 1x/dia.'
          : 'NPH 1x/dia (' + basal + ' UI) -> 1:1 = ' + doseGlarg + ' UI/dia' + (highRisk ? ' (faixa prudente -10 a -20%: ' + Math.max(1, Math.round(basal * 0.8)) + ' a ' + Math.max(1, Math.round(basal * 0.9)) + ' UI por risco de hipo/fragilidade/DRC).' : '.');
        const jejumAlvo = (frail || age >= 70) ? '90-150 mg/dL (reduzir 2-4 UI se < 70 ou jejum < 90)' : '80-130 mg/dL (reduzir 2-4 UI se < 70 ou jejum < 80)';
        glargineShort = 'Glargina: ' + doseGlarg + ' UI (' + glargineShort + ')';
        glargineText = [
          'TRANSIÇÃO NPH -> GLARGINA U100:',
          '- Via: ' + via,
          '- Checklist pré-troca: ' + (pend.length ? 'PENDENTE -> ' + pend.join('; ') : '4 travas conferidas.'),
          '- Dose inicial: ' + convStr,
          '- Manejo: 1x/dia em horário fixo; solução límpida (NÃO AGITAR e não misturar com Regular); titular +2 UI a cada 3-7 dias pelo jejum (alvo ' + jejumAlvo + ').'
        ].join('\n');
      }

      if (ret) ocis.push('09.05.01.004-3 — OCI Avaliação de Retinopatia Diabética (consulta oftalmo + mapeamento de retina + retinografia binocular + biomicroscopia + tonometria).');
      if (cadhf) ocis.push('OCIs Cardiologia PMAE: 09.02.01.003-4 (DAC Crônica Inicial) ou 09.02.01.006-9 (IC — BNP/NT-proBNP + Holter + ECG).');

      const targetStr = (frail || age >= 70) ? 'HbA1c < 7,5-8,0% | Pré 90-150 | Pós < 190 mg/dL' : 'HbA1c < 7,0% | Pré 80-130 | Pós < 180 mg/dL';
      const head = dmType + ' · Idade ' + age + 'a (' + sex + ')' + (wt ? ' | Peso ' + wt + ' kg' : '') + (a1c ? ' | HbA1c ' + a1c + '%' : '') + (egfr !== null ? ' | TFGe CKD-EPI ' + egfr + ' mL/min' : '') + (totIns > 0 ? ' | NPH ' + nm + '-' + nl + '-' + nn + ' (' + (at22 ? '22h' : 'jantar') + ') + Reg ' + reg + ' UI' + (tdiKg ? ' [' + tdiKg + ' UI/kg]' : '') : '');

      document.getElementById('p-dm-st').textContent = (egfr !== null ? 'TFGe: ' + egfr + ' mL/min' : 'TFGe: sem Cr') + (glargineShort ? ' · ' + glargineShort : '') + ' · Alertas: ' + alerts.length;
      document.getElementById('p-dm-o1').value = [
        'ENDOCRINOLOGIA SUS — AVALIAÇÃO DE DIABETES (03.01.01.007-2 / 03.01.01.030-7)',
        'Resumo: ' + head,
        'Mapa (' + rec.length + ' medidos, ' + miss + ' ausentes, ' + unread + ' ilegíveis): ' + (rec.map((x) => x.label + ' ' + x.v).join(' | ') || 'sem leituras'),
        'Metas: ' + targetStr,
        'Alertas:\n' + (alerts.length ? '- ' + alerts.join('\n- ') : '- Sem alertas críticos imediatos.'),
        glargineText || null,
        'Checklist LME / Farmácia Cidadã:\n' + (lme.length ? '- ' + lme.join('\n- ') : '- Sem gatilho adicional imediato.'),
        'OCIs PMAE (NT 1/2025):\n' + (ocis.length ? '- ' + ocis.join('\n- ') : '- Nenhuma OCI transversal selecionada.')
      ].filter(Boolean).join('\n\n');

      document.getElementById('p-dm-o2').value = [
        'CONTRARREFERÊNCIA ARFT-ES — APS / UBS',
        '1. Síntese: ' + head,
        '2. Metas pactuadas: ' + targetStr,
        '3. Seguimento UBS: revisar técnica de aplicação/rodízio, insumos AMG, exame anual dos pés, retinopatia via OCI 09.05.01.004-3 quando pendente e HbA1c + Cr + RAC a cada 3-6 meses.',
        '4. Reencaminhar se: hipoglicemias < 54 mg/dL ou noturnas refratárias, TFGe < 30 mL/min ou refratariedade com adesão validada.',
        glargineText ? '5. ' + glargineText.replace(/\n/g, ' ') : null
      ].filter(Boolean).join('\n');
    });

    document.getElementById('p-dm-cp1').addEventListener('click', () => copyVal('p-dm-o1', 'p-dm-st'));
    document.getElementById('p-dm-cp2').addEventListener('click', () => copyVal('p-dm-o2', 'p-dm-st'));
  }

  function renderThyroid() {
    setTitle('Tireoide · ACR TI-RADS & Levotiroxina', 'TR1-TR5 · PAAF SIGTAP · LT4 e OCI Neuro-Oftalmo 09.05.01.006-0');
    workstation.innerHTML =
      '<div class="panel-box"><h3>ACR TI-RADS (2017) e Função Tireoidiana</h3><div class="f-grid">' +
      fSel('p-ty-c', 'Composição', [['0', 'Cística / espongiforme (0)'], ['1', 'Mista (1)'], ['2', 'Sólida (2)', true]]) +
      fSel('p-ty-e', 'Ecogenicidade', [['0', 'Anecoica (0)'], ['1', 'Iso/hiperecoica (1)'], ['2', 'Hipoecoica (2)', true], ['3', 'Muito hipoecoica (3)']]) +
      fSel('p-ty-s', 'Formato', [['0', 'Mais largo que alto (0)', true], ['3', 'Mais alto que largo (3)']]) +
      fSel('p-ty-m', 'Margem', [['0', 'Lisa / mal definida (0)', true], ['2', 'Lobulada / irregular (2)'], ['3', 'Extratireoidiana (3)']]) +
      fIn('p-ty-d', 'Diâmetro máx. (cm)', 'type="number" step="0.1" placeholder="1.6"') +
      fIn('p-ty-tsh', 'TSH (mUI/L)', 'type="number" step="0.01" placeholder="7.8"') +
      fIn('p-ty-wt', 'Peso (kg)', 'type="number" step="0.1" placeholder="68"') +
      fIn('p-ty-age', 'Idade (anos)', 'type="number" value="52"') +
      '</div><div class="chk-wrap">' +
      fChk('', 'Macrocalcificação (+1)', false, 'p-ty-f', '1') +
      fChk('', 'Casca periférica (+2)', false, 'p-ty-f', '2') +
      fChk('', 'Focos puntiformes (+3)', false, 'p-ty-f', '3') +
      fChk('p-ty-cad', 'Cardiopatia') +
      fChk('p-ty-preg', 'Gestante') +
      fChk('p-ty-orb', 'Orbitopatia Graves grave (OCI 09.05.01.006-0)') +
      '</div><div class="btn-row"><button type="button" class="btn-pri" id="p-ty-calc">Classificar TI-RADS e LT4</button><button type="button" class="btn-alt" id="p-ty-cp1">Copiar Prontuário</button></div>' +
      '<div id="p-ty-st" class="badge-bar" role="status"></div>' +
      '<div class="o-grid"><label class="f-item">Síntese clínica e Contrarreferência<textarea class="f-ctl" id="p-ty-o1" rows="8" readonly></textarea></label></div></div>';

    document.getElementById('p-ty-calc').addEventListener('click', function () {
      const comp = Number(document.getElementById('p-ty-c').value);
      let pts = 0;
      if (comp > 0) {
        pts = comp + Number(document.getElementById('p-ty-e').value) + Number(document.getElementById('p-ty-s').value) + Number(document.getElementById('p-ty-m').value);
        document.querySelectorAll('.p-ty-f:checked').forEach((c) => { pts += Number(c.value); });
      }
      const tr = pts <= 1 ? 'TR1' : pts === 2 ? 'TR2' : pts === 3 ? 'TR3' : pts <= 6 ? 'TR4' : 'TR5';
      const d = num('p-ty-d');
      let act = 'Sem indicação de PAAF (TR1/TR2).';
      const rules = { TR3: [2.5, 1.5, '1, 3 e 5 anos'], TR4: [1.5, 1.0, '1, 2, 3 e 5 anos'], TR5: [1.0, 0.5, 'anual até 5 anos'] };
      if (rules[tr]) {
        act = !d ? tr + ': informe o diâmetro para definir PAAF (>= ' + rules[tr][0] + ' cm).' : d >= rules[tr][0] ? 'INDICAR PAAF GUIADA POR USG (solicitação SIGTAP avulsa): ' + tr + ' com ' + d + ' cm >= ' + rules[tr][0] + ' cm.' : d >= rules[tr][1] ? 'Sem PAAF atual; seguimento ecográfico em ' + rules[tr][2] + '.' : 'Abaixo do corte habitual de PAAF/seguimento estrito.';
      }
      const age = num('p-ty-age') || 50;
      const wt = num('p-ty-wt');
      const cad = document.getElementById('p-ty-cad').checked;
      const preg = document.getElementById('p-ty-preg').checked;
      const orb = document.getElementById('p-ty-orb').checked;
      const lt4 = (cad || age >= 65) ? 'Idoso/cardiopata: iniciar LT4 com 12,5-25 mcg/dia e titular a cada 4-6 semanas.' : preg ? 'Gestante em uso de LT4: elevar dose semanal em ~20-30% imediatamente e vigiar TSH a cada 4 semanas.' : wt ? 'Dose plena estimada (~1,6 mcg/kg): ~' + (Math.round((wt * 1.6) / 12.5) * 12.5) + ' mcg/dia em jejum.' : 'Ajustar conforme TSH.';

      document.getElementById('p-ty-st').textContent = tr + ' (' + pts + ' pts) · ' + act;
      document.getElementById('p-ty-o1').value = [
        'ENDOCRINOLOGIA SUS — TIREOIDE',
        'ACR TI-RADS: ' + tr + ' (' + pts + ' pts) · Diâmetro: ' + (d || '—') + ' cm -> ' + act,
        'TSH: ' + (num('p-ty-tsh') || '—') + ' mUI/L | Plano LT4: ' + lt4,
        orb ? 'OCI PMAE: 09.05.01.006-0 (Neuro-Oftalmologia — campimetria + visão de cores + tonometria + fundo de olho).' : null,
        'Orientação UBS: tomar LT4 em jejum 30-60 min antes do café, longe de cálcio/ferro/omeprazol por 4h.'
      ].filter(Boolean).join('\n\n');
    });
    document.getElementById('p-ty-cp1').addEventListener('click', () => copyVal('p-ty-o1', 'p-ty-st'));
  }

  function renderBone() {
    setTitle('Metabolismo Ósseo & Mineral SUS', 'Cálcio corrigido · Ca/PTH/VitD · Trava renal de bisfosfonatos · LME');
    workstation.innerHTML =
      '<div class="panel-box"><h3>Avaliação Osteometabólica</h3><div class="f-grid">' +
      fIn('p-bo-ca', 'Cálcio total (mg/dL)', 'type="number" step="0.1" placeholder="10.5"') +
      fIn('p-bo-alb', 'Albumina (g/dL)', 'type="number" step="0.1" value="4.0"') +
      fIn('p-bo-pth', 'PTH (pg/mL)', 'type="number" placeholder="85"') +
      fIn('p-bo-vd', '25-OH-VitD (ng/mL)', 'type="number" placeholder="21"') +
      fIn('p-bo-cr', 'Creatinina (mg/dL)', 'type="number" step="0.01" placeholder="1.4"') +
      fIn('p-bo-age', 'Idade (anos)', 'type="number" value="71"') +
      fSel('p-bo-sex', 'Sexo', [['F', 'Feminino', true], ['M', 'Masculino']]) +
      fIn('p-bo-ts', 'Menor T-score', 'type="number" step="0.1" placeholder="-2.8"') +
      '</div><div class="chk-wrap">' +
      fChk('p-bo-fx', 'Fratura por fragilidade') +
      fChk('p-bo-al', 'Falha ou intolerância ao Alendronato') +
      '</div><div class="btn-row"><button type="button" class="btn-pri" id="p-bo-calc">Avaliar metabolismo ósseo</button><button type="button" class="btn-alt" id="p-bo-cp">Copiar Evolução + LME</button></div>' +
      '<div id="p-bo-st" class="badge-bar" role="status"></div>' +
      '<div class="o-grid"><label class="f-item">Parecer e Justificativa LME<textarea class="f-ctl" id="p-bo-o1" rows="8" readonly></textarea></label></div></div>';

    document.getElementById('p-bo-calc').addEventListener('click', function () {
      const ca = num('p-bo-ca');
      const alb = num('p-bo-alb') || 4.0;
      const pth = num('p-bo-pth');
      const vd = num('p-bo-vd');
      const egfr = calcEgfr(num('p-bo-cr'), num('p-bo-age') || 70, document.getElementById('p-bo-sex').value);
      const ts = num('p-bo-ts');
      const fx = document.getElementById('p-bo-fx').checked;
      const al = document.getElementById('p-bo-al').checked;
      const corr = ca ? Number((ca + 0.8 * (4.0 - alb)).toFixed(2)) : null;

      const notes = [];
      if (corr !== null && pth !== null) {
        if (corr > 10.2 && pth > 65) notes.push('Hipercalcemia PTH-dependente: investigar Hiperparatireoidismo Primário (calciúria 24h; risco cirúrgico via OCI 09.02.01.001-8).');
        else if (corr <= 10.2 && pth > 65) notes.push('PTH elevado com normocalcemia: corrigir Vitamina D (< 30 ng/mL) e avaliar DRC antes de firmar hiperpara primário.');
      }
      if (vd !== null && vd < 30) notes.push('Otimizar colecalciferol (25-OH-VitD ' + vd + ' ng/mL; alvo >= 30 ng/mL em osteoporose).');
      if (egfr !== null && egfr < 35) notes.push('TRAVA RENAL: TFGe ' + egfr + ' mL/min (< 35) contraindica Alendronato/Zoledronato.');
      if (al || (egfr !== null && egfr < 35)) notes.push('Instruir LME de 2ª linha na Farmácia Cidadã documentando DXA/fratura e impedimento/falha ao Alendronato da UBS.');

      const diag = fx ? 'Osteoporose estabelecida (fratura por fragilidade)' : (ts !== null && ts <= -2.5 ? 'Osteoporose densitométrica (T-score ' + ts + ')' : 'Avaliar T-score/FRAX');
      document.getElementById('p-bo-st').textContent = 'Ca corrigido: ' + (corr ?? '—') + ' mg/dL · TFGe: ' + (egfr ?? '—') + ' mL/min · ' + diag;
      document.getElementById('p-bo-o1').value = ['ENDOCRINOLOGIA SUS — METABOLISMO ÓSSEO', 'Diagnóstico: ' + diag + ' | Ca corrigido: ' + (corr ?? '—') + ' mg/dL | TFGe: ' + (egfr ?? '—') + ' mL/min', notes.length ? '- ' + notes.join('\n- ') : '- 1ª linha UBS: Alendronato 70 mg/sem (se TFGe >= 35) + cálcio e vitamina D + prevenção de quedas.'].join('\n\n');
    });
    document.getElementById('p-bo-cp').addEventListener('click', () => copyVal('p-bo-o1', 'p-bo-st'));
  }

  function renderObesity() {
    setTitle('Obesidade, Bariátrica SUS & OCIs PMAE', 'IMC · Cintura/estatura · Linha Bariátrica SUS · OCI 09.02.01.001-8');
    workstation.innerHTML =
      '<div class="panel-box"><h3>Estratificação de Obesidade</h3><div class="f-grid">' +
      fIn('p-ob-wt', 'Peso (kg)', 'type="number" step="0.1" placeholder="118"') +
      fIn('p-ob-ht', 'Estatura (cm)', 'type="number" step="0.5" placeholder="164"') +
      fIn('p-ob-wc', 'Cintura (cm)', 'type="number" placeholder="120"') +
      fIn('p-ob-yr', 'Seguimento SUS (anos)', 'type="number" step="0.5" value="2"') +
      '</div><div class="chk-wrap">' +
      fChk('', 'DM2', false, 'p-ob-c', 'DM2') +
      fChk('', 'HAS', false, 'p-ob-c', 'HAS') +
      fChk('', 'Apneia do sono', false, 'p-ob-c', 'SAOS') +
      fChk('', 'Artropatia grave (OCI 09.03.01.001-1)', false, 'p-ob-c', 'Artropatia') +
      '</div><div class="btn-row"><button type="button" class="btn-pri" id="p-ob-calc">Avaliar Linha Bariátrica SUS</button><button type="button" class="btn-alt" id="p-ob-cp">Copiar Parecer</button></div>' +
      '<div id="p-ob-st" class="badge-bar" role="status"></div>' +
      '<div class="o-grid"><label class="f-item">Parecer Endocrinológico e OCIs<textarea class="f-ctl" id="p-ob-o1" rows="7" readonly></textarea></label></div></div>';

    document.getElementById('p-ob-calc').addEventListener('click', function () {
      const wt = num('p-ob-wt');
      const ht = num('p-ob-ht');
      const yr = num('p-ob-yr') || 0;
      const com = Array.from(document.querySelectorAll('.p-ob-c:checked')).map((c) => c.value);
      const bmi = wt && ht ? Number((wt / Math.pow(ht / 100, 2)).toFixed(1)) : null;
      let status = 'Informe peso e altura.';
      let oci = '';
      if (bmi !== null) {
        if (bmi >= 50 || (bmi >= 40 && yr >= 2) || (bmi >= 35 && com.length && yr >= 2)) {
          status = 'IMC ' + bmi + ' kg/m²: elegível à Linha Bariátrica SUS.';
          oci = '\nOCI Pré-operatória: 09.02.01.001-8 (Avaliação de Risco Cirúrgico).';
        } else if (bmi >= 35) {
          status = 'IMC ' + bmi + ' kg/m²: manter documentação longitudinal APS/eMulti até completar 2 anos.';
        } else {
          status = 'IMC ' + bmi + ' kg/m²: manejo clínico longitudinal APS/eMulti.';
        }
      }
      if (com.indexOf('Artropatia') !== -1) oci += '\nOCI Ortopedia: 09.03.01.001-1 ou 09.03.01.002-0.';
      document.getElementById('p-ob-st').textContent = status;
      document.getElementById('p-ob-o1').value = 'ENDOCRINOLOGIA SUS — OBESIDADE\nIMC: ' + (bmi ?? '—') + ' kg/m² | Comorbidades: ' + (com.join(', ') || 'nenhuma') + '\nParecer: ' + status + oci;
    });
    document.getElementById('p-ob-cp').addEventListener('click', () => copyVal('p-ob-o1', 'p-ob-st'));
  }

  function renderLipids() {
    setTitle('Dislipidemias & Risco Cardiovascular', 'LDL-c · Não-HDL · Alerta de Pancreatite (TG >= 500) · OCI 09.02.01.003-4');
    workstation.innerHTML =
      '<div class="panel-box"><h3>Cálculo de Metas Lipídicas</h3><div class="f-grid">' +
      fSel('p-li-rk', 'Risco CV', [['50', 'Muito alto (LDL < 50)'], ['70', 'Alto (LDL < 70)', true], ['100', 'Intermediário (LDL < 100)'], ['130', 'Baixo (LDL < 130)']]) +
      fIn('p-li-ct', 'Colesterol Total', 'type="number" placeholder="230"') +
      fIn('p-li-hdl', 'HDL-c', 'type="number" placeholder="42"') +
      fIn('p-li-tg', 'Triglicerídeos', 'type="number" placeholder="260"') +
      '</div><div class="btn-row"><button type="button" class="btn-pri" id="p-li-calc">Calcular metas</button><button type="button" class="btn-alt" id="p-li-cp">Copiar Evolução</button></div>' +
      '<div id="p-li-st" class="badge-bar" role="status"></div>' +
      '<div class="o-grid"><label class="f-item">Conduta Lipídica<textarea class="f-ctl" id="p-li-o1" rows="6" readonly></textarea></label></div></div>';

    document.getElementById('p-li-calc').addEventListener('click', function () {
      const goal = Number(document.getElementById('p-li-rk').value);
      const ct = num('p-li-ct');
      const hdl = num('p-li-hdl');
      const tg = num('p-li-tg');
      const nhdl = ct && hdl ? Math.round(ct - hdl) : null;
      const ldl = ct && hdl && tg && tg < 400 ? Math.round(ct - hdl - tg / 5) : null;
      const msg = [];
      if (tg >= 500) msg.push('TG >= 500 mg/dL: risco de pancreatite aguda — iniciar fibrato (evitar Genfibrozila com estatina) e compensar DM.');
      else if (tg >= 400) msg.push('TG >= 400 mg/dL: Friedewald inválido — guiar pelo Não-HDL (< ' + (goal + 30) + ' mg/dL).');
      if (ldl !== null) msg.push(ldl > goal ? 'LDL-c (' + ldl + ') acima da meta (< ' + goal + ' mg/dL): otimizar estatina de alta potência.' : 'LDL-c (' + ldl + ') na meta (< ' + goal + ' mg/dL).');
      if (goal <= 70) msg.push('Se sintomas isquêmicos a esclarecer: encaminhar via OCI 09.02.01.003-4.');
      document.getElementById('p-li-st').textContent = 'LDL-c: ' + (ldl ?? 'N/A') + ' mg/dL · Não-HDL: ' + (nhdl ?? '—') + ' mg/dL';
      document.getElementById('p-li-o1').value = 'ENDOCRINOLOGIA SUS — DISLIPIDEMIA\nLDL-c: ' + (ldl ?? 'TG >= 400') + ' mg/dL (Meta < ' + goal + ') | Não-HDL: ' + (nhdl ?? '—') + ' mg/dL (Meta < ' + (goal + 30) + ')\n- ' + msg.join('\n- ');
    });
    document.getElementById('p-li-cp').addEventListener('click', () => copyVal('p-li-o1', 'p-li-st'));
  }

  function renderTriage() {
    setTitle('Adrenal, Hipófise, SOP & Mapa OCIs (NT 1/2025)', 'Exclusão de causas secundárias na UBS e Ofertas de Cuidados Integrados do PMAE');
    workstation.innerHTML =
      '<div class="panel-box"><h3>Protocolos de Bolso & OCIs Transversais (NT nº 1/2025-DAET/SAES/MS)</h3>' +
      '<p><strong>1. Regra PMAE para Endocrinologia:</strong> a 1ª etapa do PMAE não possui grupo 09.xx exclusivo de Endocrinologia/Tiroide. A consulta endocrinológica utiliza <code>03.01.01.007-2</code> (presencial) ou <code>03.01.01.030-7</code> (teleconsulta) e aciona OCIs transversais de valor fixo.</p>' +
      '<p><strong>2. Hipófise &amp; Macroadenomas:</strong> antes de RM e LME de Cabergolina, afastar gestação, hipotireoidismo primário, fármacos da UBS e Macroprolactina (PEG). Em macroadenoma próximo ao quiasma óptico, solicitar <strong>OCI 09.05.01.006-0 (Neuro-Oftalmologia)</strong>, com campimetria + visão de cores + tonometria + fundo de olho.</p>' +
      '<p><strong>3. Incidentaloma Adrenal:</strong> avaliar UH na TC (&lt; 10 UH = adenoma rico em lipídios), solicitar supressão com 1 mg de Dexametasona às 23h + Metanefrinas; relação Aldosterona/Renina se HAS ou K+ baixo.</p>' +
      '<p><strong>4. SOP (Rotterdam):</strong> diagnóstico de exclusão (TSH, Prolactina, beta-hCG e 17-OH-progesterona matinal folicular &lt; 200 ng/dL); proteção endometrial se amenorreia &gt; 90 dias.</p></div>';
  }

  function renderCards() {
    if (!cards) return;
    cards.replaceChildren();
    const q = normalize(search ? search.value.trim() : '');
    const list = catalogItems.filter((m) => (selected === 'all' || m.id === selected) && normalize(m.title + ' ' + m.description).includes(q));
    list.forEach(function (m) {
      const art = document.createElement('article');
      art.className = 'card';
      [['span', 'Módulo clínico · Zero-PHI', 'status'], ['h3', m.title, ''], ['p', m.description, '']].forEach(function (item) {
        const el = document.createElement(item[0]);
        el.textContent = item[1];
        if (item[2]) el.className = item[2];
        art.append(el);
      });
      cards.append(art);
    });
    if (!list.length) {
      const p = document.createElement('p');
      p.textContent = 'Nenhum módulo encontrado.';
      cards.append(p);
    }
  }

  function render() {
    if (!workstation) { renderCards(); return; }
    if (selected === 'diabetes') renderDiabetes();
    else if (selected === 'thyroid') renderThyroid();
    else if (selected === 'bone') renderBone();
    else if (selected === 'obesity' || selected === 'metabolism') renderObesity();
    else if (selected === 'lipids') renderLipids();
    else if (selected === 'triage' || selected === 'adrenal') renderTriage();
    else {
      setTitle('Catálogo Clínico & Governança', 'Visão consolidada dos módulos ambulatoriais SUS-ES e OCIs PMAE');
      workstation.innerHTML = '';
    }
    renderCards();
  }

  document.querySelectorAll('nav button').forEach(function (button) {
    button.addEventListener('click', function () {
      selected = button.dataset.module;
      document.querySelectorAll('nav button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      render();
    });
  });

  if (search) search.addEventListener('input', renderCards);
  render();
})();
