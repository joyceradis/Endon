'use strict';

(function () {
  const catalogItems = [
    { id: 'diabetes', title: 'Diabetes & OCI 09.05.01.004-3', description: 'Mapa de 7 pontos, CKD-EPI 2021, travas RENAME, titulação NPH/Regular, LME Farmácia Cidadã ES e encaminhamento estruturado para OCI Retinopatia Diabética (09.05.01.004-3) e OCIs Cardiológicas.' },
    { id: 'thyroid', title: 'Tireoide (ACR TI-RADS 2017)', description: 'Pontuação ecográfica TR1-TR5 (PAAF avulsa SIGTAP vs. seguimento), Bethesda, dose segura de Levotiroxina e OCI Neuro-Oftalmologia (09.05.01.006-0) na orbitopatia compressiva.' },
    { id: 'bone', title: 'Metabolismo Ósseo (RENAME / CEAF)', description: 'Cálcio corrigido pela albumina, eixo Ca/PTH/Vitamina D, trava renal de bisfosfonatos (TFGe < 35) e justificativa LME pós-Alendronato.' },
    { id: 'obesity', title: 'Obesidade, Bariátrica & OCI Risco Cirúrgico', description: 'IMC, cintura/estatura, critérios longitudinais no SUS e integração com OCI 09.02.01.001-8 (Risco Cirúrgico) e OCIs Ortopédicas (09.03.01.001-1 / 002-0).' },
    { id: 'lipids', title: 'Dislipidemias & OCI Coronariana', description: 'LDL-c (Friedewald), Colesterol Não-HDL, alerta de pancreatite para TG >= 500 mg/dL, metas SBC/SBD e OCI 09.02.01.003-4.' },
    { id: 'triage', title: 'Adrenal, Hipófise & Mapa OCIs NT 1/2025', description: 'Incidentaloma adrenal, hiperprolactinemia, macroadenoma selar com OCI Neuro-Oftalmologia (09.05.01.006-0 — inclui campimetria), SOP e regras de faturamento PMAE.' }
  ];

  let selected = 'diabetes';
  const workstation = document.getElementById('workstation');
  const cards = document.getElementById('cards');
  const search = document.getElementById('search');
  const titleEl = document.getElementById('section-title');
  const subEl = document.getElementById('active-subtitle');

  const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function calcEgfr(cr, age, sex) {
    if (!(cr > 0) || !(age >= 18)) return null;
    const fem = sex === 'F';
    const k = fem ? 0.7 : 0.9;
    const a = fem ? -0.241 : -0.302;
    const m = fem ? 1.012 : 1.0;
    const r = cr / k;
    return Math.round(142 * Math.pow(Math.min(r, 1), a) * Math.pow(Math.max(r, 1), -1.2) * Math.pow(0.9938, age) * m);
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
    titleEl.textContent = 'Diabetes Ambulatorial SUS-ES';
    subEl.textContent = 'CKD-EPI 2021 · Travas RENAME · NPH/Regular · OCI Retinopatia 09.05.01.004-3 · LME & Contrarreferência';
    const slots = [
      ['jejum', 'Jejum'], ['pos-cafe', 'Pós-café (2h)'], ['pre-almoco', 'Pré-almoço'],
      ['pos-almoco', 'Pós-almoço (2h)'], ['pre-jantar', 'Pré-jantar'], ['pos-jantar', 'Pós-jantar (2h)'], ['madrugada', 'Madrugada (03h)']
    ];
    const slotHtml = slots.map(function (s) {
      return '<label class="f-item">' + s[1] + '<input class="f-ctl" id="p-gl-' + s[0] + '" type="text" inputmode="numeric" placeholder="mg/dL ou ?"><span>Vazio = ausente · ? = ilegível</span></label>';
    }).join('');

    workstation.innerHTML =
      '<div class="panel-box">' +
      '<h3>1. Dados clínicos e insulinoterapia</h3>' +
      '<div class="f-grid">' +
      '<label class="f-item">Idade (anos)<input class="f-ctl" id="p-dm-age" type="number" value="64"></label>' +
      '<label class="f-item">Sexo<select class="f-ctl" id="p-dm-sex"><option value="F">Feminino</option><option value="M">Masculino</option></select></label>' +
      '<label class="f-item">Peso (kg)<input class="f-ctl" id="p-dm-wt" type="number" step="0.1" placeholder="74"></label>' +
      '<label class="f-item">HbA1c (%)<input class="f-ctl" id="p-dm-a1c" type="number" step="0.1" placeholder="8.6"></label>' +
      '<label class="f-item">Creatinina (mg/dL)<input class="f-ctl" id="p-dm-cr" type="number" step="0.01" placeholder="1.35"></label>' +
      '<label class="f-item">Metformina (mg/dia)<input class="f-ctl" id="p-dm-met" type="number" step="250" value="2000"></label>' +
      '<label class="f-item">NPH Manhã (UI)<input class="f-ctl" id="p-dm-nm" type="number" value="0"></label>' +
      '<label class="f-item">NPH Almoço (UI)<input class="f-ctl" id="p-dm-nl" type="number" value="0"></label>' +
      '<label class="f-item">NPH Noite (UI)<input class="f-ctl" id="p-dm-nn" type="number" value="0"></label>' +
      '<label class="f-item">Regular Total/dia (UI)<input class="f-ctl" id="p-dm-reg" type="number" value="0"></label>' +
      '</div>' +
      '<div class="chk-wrap">' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-frail"> Idoso frágil</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-22h" checked> NPH noturna às 22h (desmarcar se jantar)</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-glib"> Usa Glibenclamida</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-cvd"> DCV estabelecida</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-ret" checked> Rastreio retinopatia pendente (OCI 09.05.01.004-3)</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-cadhf"> Investigar DAC / IC (OCIs 09.02.01.003-4 / 006-9)</label>' +
      '</div>' +
      '<h3 class="sub-h">2. Mapa glicêmico do caderninho</h3>' +
      '<div class="f-grid">' + slotHtml + '</div>' +
      '<div class="btn-row">' +
      '<button type="button" class="btn-pri" id="p-dm-calc">Calcular segurança e gerar textos</button>' +
      '<button type="button" class="btn-alt" id="p-dm-cp1">Copiar Evolução + LME + OCI</button>' +
      '<button type="button" class="btn-alt" id="p-dm-cp2">Copiar Contrarreferência UBS</button>' +
      '</div>' +
      '<div id="p-dm-st" class="badge-bar" role="status"></div>' +
      '<div class="o-grid">' +
      '<label class="f-item">Evolução, LME Farmácia Cidadã e OCIs PMAE<textarea class="f-ctl" id="p-dm-o1" rows="10" readonly></textarea></label>' +
      '<label class="f-item">Contrarreferência ARFT-ES (APS / UBS)<textarea class="f-ctl" id="p-dm-o2" rows="10" readonly></textarea></label>' +
      '</div></div>';

    document.getElementById('p-dm-calc').addEventListener('click', function () {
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
      const at22 = document.getElementById('p-dm-22h').checked;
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

      const h2 = rec.filter(function (x) { return x.v < 54; });
      const h1 = rec.filter(function (x) { return x.v >= 54 && x.v < 70; });
      if (h2.length) alerts.push('HIPOGLICEMIA NÍVEL 2 (< 54 mg/dL) em ' + h2.map(function (x) { return x.label + ' (' + x.v + ')'; }).join(', ') + ': reduzir dose antes de intensificar.');
      else if (h1.length) alerts.push('Hipoglicemia (< 70 mg/dL) em ' + h1.map(function (x) { return x.label + ' (' + x.v + ')'; }).join(', ') + '.');

      const fast = rec.find(function (x) { return x.id === 'jejum'; });
      const dawn = rec.find(function (x) { return x.id === 'madrugada'; });
      const fMax = frail ? 150 : 130;
      if (fast && fast.v > fMax && nn > 0 && !at22) alerts.push('Jejum elevado com NPH no jantar: transferir NPH noturna para 22h e aferir glicemia às 03h.');
      if (dawn && dawn.v < 70 && fast && fast.v > fMax) alerts.push('Hipoglicemia às 03h seguida de hiperglicemia matinal: reduzir NPH noturna.');
      if (unread > 0) alerts.push(unread + ' horário(s) ilegível(is) no mapa glicêmico: alinhar registro com UBS.');

      if (egfr !== null) {
        if (met > 0 && egfr < 30) alerts.push('SUSPENDER Metformina: TFGe ' + egfr + ' mL/min (< 30).');
        else if (met > 1000 && egfr < 45) alerts.push('REDUZIR Metformina para máx. 1.000 mg/dia (TFGe ' + egfr + ' mL/min).');
        if (glib && (egfr < 60 || age >= 65 || frail)) alerts.push('Suspender Glibenclamida (risco de hipoglicemia prolongada em idoso/DRC).');
      } else if (glib && (age >= 65 || frail)) {
        alerts.push('Suspender Glibenclamida em idoso/frágil.');
      }

      const basal = nm + nl + nn;
      const totIns = basal + reg;
      const tdiKg = wt > 0 && totIns > 0 ? (totIns / wt).toFixed(2) : null;
      if (wt > 0 && basal / wt > 0.5 && (!a1c || a1c > 7.5)) {
        alerts.push('Sobreinsulinização basal provável (' + (basal / wt).toFixed(2) + ' UI/kg/dia > 0,5): checar lipodistrofia, homogeneização da NPH e pós-prandiais.');
      }

      if (((cvd && age >= 40) || age >= 65 || (egfr !== null && egfr >= 25 && egfr < 60)) && (egfr === null || egfr >= 25)) {
        lme.push('Avaliar Dapagliflozina 10 mg via LME/Farmácia Cidadã ES (confirmar critérios vigentes de idade, DCV/DRC e TFGe no PCDT MS).');
      }
      if ((h2.length || (dawn && dawn.v < 70)) && basal > 0 && at22) {
        lme.push('Documentar episódios de hipoglicemia grave/noturna apesar de NPH às 22h e mapa AMG para eventual LME de Análogo de Insulina (SESA-ES).');
      }

      if (ret) ocis.push('09.05.01.004-3 — OCI Avaliação de Retinopatia Diabética (consulta oftalmo + mapeamento de retina + retinografia binocular + biomicroscopia de fundo de olho + tonometria).');
      if (cadhf) ocis.push('OCIs Cardiologia PMAE: 09.02.01.003-4 (Síndrome Coronariana Crônica Inicial) ou 09.02.01.006-9 (Insuficiência Cardíaca — inclui BNP/NT-proBNP + Holter + ECG; Eco opcional).');

      const targetStr = frail ? 'HbA1c < 7,5-8,0% | Pré 90-150 | Pós < 190 mg/dL' : 'HbA1c < 7,0% | Pré 80-130 | Pós < 180 mg/dL';
      const head = 'Idade ' + age + 'a (' + sex + ')' + (wt ? ' | Peso ' + wt + ' kg' : '') + (a1c ? ' | HbA1c ' + a1c + '%' : '') + (egfr !== null ? ' | TFGe CKD-EPI ' + egfr + ' mL/min' : '') + (totIns > 0 ? ' | NPH ' + nm + '-' + nl + '-' + nn + ' (' + (at22 ? '22h' : 'jantar') + ') + Reg ' + reg + ' UI' + (tdiKg ? ' [' + tdiKg + ' UI/kg]' : '') : '');

      document.getElementById('p-dm-st').textContent = (egfr !== null ? 'TFGe: ' + egfr + ' mL/min' : 'TFGe: sem Cr') + ' · Alertas: ' + alerts.length + ' · OCIs: ' + ocis.length;
      document.getElementById('p-dm-o1').value = [
        'ENDOCRINOLOGIA SUS — AVALIAÇÃO DE DIABETES (03.01.01.007-2 / 03.01.01.030-7)',
        'Resumo: ' + head,
        'Mapa (' + rec.length + ' medidos, ' + miss + ' ausentes, ' + unread + ' ilegíveis): ' + (rec.map(function (x) { return x.label + ' ' + x.v; }).join(' | ') || 'sem leituras'),
        'Metas: ' + targetStr,
        'Alertas:
' + (alerts.length ? '- ' + alerts.join('
- ') : '- Sem alertas críticos imediatos.'),
        'Checklist LME / Farmácia Cidadã:
' + (lme.length ? '- ' + lme.join('
- ') : '- Sem gatilho adicional imediato.'),
        'OCIs PMAE (NT 1/2025):
' + (ocis.length ? '- ' + ocis.join('
- ') : '- Nenhuma OCI transversal selecionada.')
      ].join('

');

      document.getElementById('p-dm-o2').value = [
        'CONTRARREFERÊNCIA ARFT-ES — APS / UBS',
        '1. Síntese: ' + head,
        '2. Metas pactuadas: ' + targetStr,
        '3. Seguimento UBS: revisar técnica de aplicação/rodízio e homogeneização da NPH, insumos AMG, exame anual dos pés, regulação de retinopatia via OCI 09.05.01.004-3 quando pendente e HbA1c + Cr + RAC a cada 3-6 meses.',
        '4. Reencaminhar se: hipoglicemias < 54 mg/dL ou noturnas refratárias, TFGe < 30 mL/min ou refratariedade com adesão validada.'
      ].join('
');
    });

    document.getElementById('p-dm-cp1').addEventListener('click', function () { copyVal('p-dm-o1', 'p-dm-st'); });
    document.getElementById('p-dm-cp2').addEventListener('click', function () { copyVal('p-dm-o2', 'p-dm-st'); });
  }

  function renderThyroid() {
    titleEl.textContent = 'Tireoide · ACR TI-RADS & Levotiroxina';
    subEl.textContent = 'TR1-TR5 · PAAF SIGTAP (sem OCI própria na 1ª etapa PMAE) · LT4 e OCI Neuro-Oftalmo 09.05.01.006-0';
    workstation.innerHTML =
      '<div class="panel-box">' +
      '<h3>ACR TI-RADS (2017) e Função Tireoidiana</h3>' +
      '<div class="f-grid">' +
      '<label class="f-item">Composição<select class="f-ctl" id="p-ty-c"><option value="0">Cística / espongiforme (0)</option><option value="1">Mista (1)</option><option value="2" selected>Sólida (2)</option></select></label>' +
      '<label class="f-item">Ecogenicidade<select class="f-ctl" id="p-ty-e"><option value="0">Anecoica (0)</option><option value="1">Iso/hiperecoica (1)</option><option value="2" selected>Hipoecoica (2)</option><option value="3">Muito hipoecoica (3)</option></select></label>' +
      '<label class="f-item">Formato<select class="f-ctl" id="p-ty-s"><option value="0">Mais largo que alto (0)</option><option value="3">Mais alto que largo (3)</option></select></label>' +
      '<label class="f-item">Margem<select class="f-ctl" id="p-ty-m"><option value="0">Lisa / mal definida (0)</option><option value="2">Lobulada / irregular (2)</option><option value="3">Extratireoidiana (3)</option></select></label>' +
      '<label class="f-item">Diâmetro máx. (cm)<input class="f-ctl" id="p-ty-d" type="number" step="0.1" placeholder="1.6"></label>' +
      '<label class="f-item">TSH (mUI/L)<input class="f-ctl" id="p-ty-tsh" type="number" step="0.01" placeholder="7.8"></label>' +
      '<label class="f-item">Peso (kg)<input class="f-ctl" id="p-ty-wt" type="number" step="0.1" placeholder="68"></label>' +
      '<label class="f-item">Idade (anos)<input class="f-ctl" id="p-ty-age" type="number" value="52"></label>' +
      '</div>' +
      '<div class="chk-wrap">' +
      '<label class="chk-lbl"><input type="checkbox" class="p-ty-f" value="1"> Macrocalcificação (+1)</label>' +
      '<label class="chk-lbl"><input type="checkbox" class="p-ty-f" value="2"> Casca periférica (+2)</label>' +
      '<label class="chk-lbl"><input type="checkbox" class="p-ty-f" value="3"> Focos puntiformes (+3)</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-ty-cad"> Cardiopatia</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-ty-preg"> Gestante</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-ty-orb"> Orbitopatia Graves moderada/grave (OCI 09.05.01.006-0)</label>' +
      '</div>' +
      '<div class="btn-row">' +
      '<button type="button" class="btn-pri" id="p-ty-calc">Classificar TI-RADS e LT4</button>' +
      '<button type="button" class="btn-alt" id="p-ty-cp1">Copiar Prontuário / PAAF</button>' +
      '</div>' +
      '<div id="p-ty-st" class="badge-bar" role="status"></div>' +
      '<div class="o-grid"><label class="f-item">Síntese clínica e Contrarreferência<textarea class="f-ctl" id="p-ty-o1" rows="8" readonly></textarea></label></div>' +
      '</div>';

    document.getElementById('p-ty-calc').addEventListener('click', function () {
      const comp = Number(document.getElementById('p-ty-c').value);
      let pts = 0;
      if (comp > 0) {
        pts = comp + Number(document.getElementById('p-ty-e').value) + Number(document.getElementById('p-ty-s').value) + Number(document.getElementById('p-ty-m').value);
        document.querySelectorAll('.p-ty-f:checked').forEach(function (c) { pts += Number(c.value); });
      }
      const tr = pts <= 1 ? 'TR1' : pts === 2 ? 'TR2' : pts === 3 ? 'TR3' : pts <= 6 ? 'TR4' : 'TR5';
      const d = num('p-ty-d');
      let act = 'Sem indicação de PAAF (TR1/TR2).';
      const rules = { TR3: [2.5, 1.5, '1, 3 e 5 anos'], TR4: [1.5, 1.0, '1, 2, 3 e 5 anos'], TR5: [1.0, 0.5, 'anual até 5 anos'] };
      if (rules[tr]) {
        if (!d) act = tr + ': informe o diâmetro para definir PAAF (>= ' + rules[tr][0] + ' cm).';
        else if (d >= rules[tr][0]) act = 'INDICAR PAAF GUIADA POR USG (solicitação SIGTAP avulsa — 1ª etapa PMAE sem OCI de tiroide): ' + tr + ' com ' + d + ' cm >= ' + rules[tr][0] + ' cm.';
        else if (d >= rules[tr][1]) act = 'Sem PAAF atual; seguimento ecográfico em ' + rules[tr][2] + '.';
        else act = 'Abaixo do corte habitual de PAAF/seguimento estrito.';
      }
      const age = num('p-ty-age') || 50;
      const wt = num('p-ty-wt');
      const cad = document.getElementById('p-ty-cad').checked;
      const preg = document.getElementById('p-ty-preg').checked;
      const orb = document.getElementById('p-ty-orb').checked;
      let lt4 = 'Ajustar conforme TSH.';
      if (cad || age >= 65) lt4 = 'Idoso/cardiopata: iniciar LT4 com 12,5-25 mcg/dia e titular a cada 4-6 semanas.';
      else if (preg) lt4 = 'Gestante em uso de LT4: elevar dose semanal em ~20-30% imediatamente e vigiar TSH a cada 4 semanas.';
      else if (wt) lt4 = 'Dose plena estimada (~1,6 mcg/kg): ~' + (Math.round((wt * 1.6) / 12.5) * 12.5) + ' mcg/dia em jejum.';

      document.getElementById('p-ty-st').textContent = tr + ' (' + pts + ' pts) · ' + act;
      document.getElementById('p-ty-o1').value = [
        'ENDOCRINOLOGIA SUS — TIREOIDE',
        'Classificação ACR TI-RADS: ' + tr + ' (' + pts + ' pts) · Diâmetro: ' + (d || '—') + ' cm -> ' + act,
        'TSH: ' + (num('p-ty-tsh') || '—') + ' mUI/L | Plano LT4: ' + lt4,
        orb ? 'OCI PMAE: encaminhar via 09.05.01.006-0 (OCI Avaliação Diagnóstica em Neuro-Oftalmologia — campimetria + visão de cores + tonometria + fundo de olho).' : null,
        'Orientação UBS: tomar LT4 em jejum 30-60 min antes do café, longe de cálcio/ferro/omeprazol por 4h.'
      ].filter(Boolean).join('

');
    });
    document.getElementById('p-ty-cp1').addEventListener('click', function () { copyVal('p-ty-o1', 'p-ty-st'); });
  }

  function renderBone() {
    titleEl.textContent = 'Metabolismo Ósseo & Mineral SUS';
    subEl.textContent = 'Cálcio corrigido · Eixo Ca/PTH/Vitamina D · Trava renal de bisfosfonatos · LME Farmácia Cidadã';
    workstation.innerHTML =
      '<div class="panel-box"><h3>Avaliação Osteometabólica</h3><div class="f-grid">' +
      '<label class="f-item">Cálcio total (mg/dL)<input class="f-ctl" id="p-bo-ca" type="number" step="0.1" placeholder="10.5"></label>' +
      '<label class="f-item">Albumina (g/dL)<input class="f-ctl" id="p-bo-alb" type="number" step="0.1" value="4.0"></label>' +
      '<label class="f-item">PTH (pg/mL)<input class="f-ctl" id="p-bo-pth" type="number" placeholder="85"></label>' +
      '<label class="f-item">25-OH-VitD (ng/mL)<input class="f-ctl" id="p-bo-vd" type="number" placeholder="21"></label>' +
      '<label class="f-item">Creatinina (mg/dL)<input class="f-ctl" id="p-bo-cr" type="number" step="0.01" placeholder="1.4"></label>' +
      '<label class="f-item">Idade (anos)<input class="f-ctl" id="p-bo-age" type="number" value="71"></label>' +
      '<label class="f-item">Sexo<select class="f-ctl" id="p-bo-sex"><option value="F">Feminino</option><option value="M">Masculino</option></select></label>' +
      '<label class="f-item">Menor T-score<input class="f-ctl" id="p-bo-ts" type="number" step="0.1" placeholder="-2.8"></label>' +
      '</div><div class="chk-wrap">' +
      '<label class="chk-lbl"><input type="checkbox" id="p-bo-fx"> Fratura por fragilidade</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-bo-al"> Falha ou intolerância ao Alendronato</label>' +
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
        if (corr > 10.2 && pth > 65) notes.push('Hipercalcemia PTH-dependente: investigar Hiperparatireoidismo Primário (calciúria 24h; se cirúrgico, risco pré-op via OCI 09.02.01.001-8).');
        else if (corr <= 10.2 && pth > 65) notes.push('PTH elevado com normocalcemia: corrigir Vitamina D (< 30 ng/mL) e avaliar DRC antes de firmar hiperpara primário.');
      }
      if (vd !== null && vd < 30) notes.push('Otimizar colecalciferol (25-OH-VitD atual ' + vd + ' ng/mL; alvo >= 30 ng/mL em osteoporose).');
      if (egfr !== null && egfr < 35) notes.push('TRAVA RENAL: TFGe ' + egfr + ' mL/min (< 35) contraindica Alendronato/Zoledronato.');
      if (al || (egfr !== null && egfr < 35)) notes.push('Instruir LME de 2ª linha na Farmácia Cidadã documentando DXA/fratura e impedimento/falha ao Alendronato da UBS.');

      const diag = fx ? 'Osteoporose estabelecida (fratura por fragilidade)' : (ts !== null && ts <= -2.5 ? 'Osteoporose densitométrica (T-score ' + ts + ')' : 'Avaliar T-score/FRAX');
      document.getElementById('p-bo-st').textContent = 'Ca corrigido: ' + (corr ?? '—') + ' mg/dL · TFGe: ' + (egfr ?? '—') + ' mL/min · ' + diag;
      document.getElementById('p-bo-o1').value = ['ENDOCRINOLOGIA SUS — METABOLISMO ÓSSEO', 'Diagnóstico: ' + diag + ' | Ca corrigido: ' + (corr ?? '—') + ' mg/dL | TFGe: ' + (egfr ?? '—') + ' mL/min', notes.length ? '- ' + notes.join('
- ') : '- Primeira linha UBS: Alendronato 70 mg/sem (se TFGe >= 35) + cálcio e vitamina D + prevenção de quedas.'].join('

');
    });
    document.getElementById('p-bo-cp').addEventListener('click', function () { copyVal('p-bo-o1', 'p-bo-st'); });
  }

  function renderObesity() {
    titleEl.textContent = 'Obesidade, Bariátrica SUS & OCIs PMAE';
    subEl.textContent = 'IMC · Cintura/estatura · Linha Bariátrica SUS · OCI Risco Cirúrgico 09.02.01.001-8';
    workstation.innerHTML =
      '<div class="panel-box"><h3>Estratificação de Obesidade</h3><div class="f-grid">' +
      '<label class="f-item">Peso (kg)<input class="f-ctl" id="p-ob-wt" type="number" step="0.1" placeholder="118"></label>' +
      '<label class="f-item">Estatura (cm)<input class="f-ctl" id="p-ob-ht" type="number" step="0.5" placeholder="164"></label>' +
      '<label class="f-item">Cintura (cm)<input class="f-ctl" id="p-ob-wc" type="number" placeholder="120"></label>' +
      '<label class="f-item">Seguimento SUS (anos)<input class="f-ctl" id="p-ob-yr" type="number" step="0.5" value="2"></label>' +
      '</div><div class="chk-wrap">' +
      '<label class="chk-lbl"><input type="checkbox" class="p-ob-c" value="DM2"> DM2</label>' +
      '<label class="chk-lbl"><input type="checkbox" class="p-ob-c" value="HAS"> HAS</label>' +
      '<label class="chk-lbl"><input type="checkbox" class="p-ob-c" value="SAOS"> Apneia do sono</label>' +
      '<label class="chk-lbl"><input type="checkbox" class="p-ob-c" value="Artropatia"> Artropatia grave (OCI 09.03.01.001-1)</label>' +
      '</div><div class="btn-row"><button type="button" class="btn-pri" id="p-ob-calc">Avaliar Linha Bariátrica SUS</button><button type="button" class="btn-alt" id="p-ob-cp">Copiar Parecer</button></div>' +
      '<div id="p-ob-st" class="badge-bar" role="status"></div>' +
      '<div class="o-grid"><label class="f-item">Parecer Endocrinológico e OCIs<textarea class="f-ctl" id="p-ob-o1" rows="7" readonly></textarea></label></div></div>';

    document.getElementById('p-ob-calc').addEventListener('click', function () {
      const wt = num('p-ob-wt');
      const ht = num('p-ob-ht');
      const yr = num('p-ob-yr') || 0;
      const com = Array.from(document.querySelectorAll('.p-ob-c:checked')).map(function (c) { return c.value; });
      const bmi = wt && ht ? Number((wt / Math.pow(ht / 100, 2)).toFixed(1)) : null;
      let status = 'Informe peso e altura.';
      let oci = '';
      if (bmi !== null) {
        if (bmi >= 50) { status = 'IMC ' + bmi + ' (>= 50): elegível à avaliação na Linha Bariátrica SUS.'; oci = '
OCI Pré-operatória: 09.02.01.001-8 (Avaliação de Risco Cirúrgico).'; }
        else if (bmi >= 40) { status = yr >= 2 ? 'IMC ' + bmi + ' com >= 2 anos clínicos: elegível à Linha Bariátrica SUS.' : 'IMC ' + bmi + ': completar registro longitudinal de 2 anos com APS/eMulti.'; if (yr >= 2) oci = '
OCI Pré-operatória: 09.02.01.001-8 (Avaliação de Risco Cirúrgico).'; }
        else if (bmi >= 35 && com.length) { status = yr >= 2 ? 'IMC ' + bmi + ' + comorbidades (' + com.join(', ') + ') + >= 2 anos: elegível à Linha Bariátrica SUS.' : 'IMC ' + bmi + ' + comorbidades: manter documentação longitudinal até completar 2 anos.'; if (yr >= 2) oci = '
OCI Pré-operatória: 09.02.01.001-8 (Avaliação de Risco Cirúrgico).'; }
        else status = 'IMC ' + bmi + ' kg/m²: manejo clínico longitudinal APS/eMulti.';
      }
      if (com.indexOf('Artropatia') !== -1) oci += '
OCI Ortopedia: 09.03.01.001-1 ou 09.03.01.002-0 para estadiamento articular.';
      document.getElementById('p-ob-st').textContent = status;
      document.getElementById('p-ob-o1').value = 'ENDOCRINOLOGIA SUS — OBESIDADE
IMC: ' + (bmi ?? '—') + ' kg/m² | Comorbidades: ' + (com.join(', ') || 'nenhuma') + '
Parecer: ' + status + oci;
    });
    document.getElementById('p-ob-cp').addEventListener('click', function () { copyVal('p-ob-o1', 'p-ob-st'); });
  }

  function renderLipids() {
    titleEl.textContent = 'Dislipidemias & Risco Cardiovascular';
    subEl.textContent = 'LDL-c (Friedewald) · Colesterol Não-HDL · Alerta de Pancreatite (TG >= 500) · OCI 09.02.01.003-4';
    workstation.innerHTML =
      '<div class="panel-box"><h3>Cálculo de Metas Lipídicas</h3><div class="f-grid">' +
      '<label class="f-item">Risco CV<select class="f-ctl" id="p-li-rk"><option value="50">Muito alto (LDL < 50)</option><option value="70" selected>Alto (LDL < 70)</option><option value="100">Intermediário (LDL < 100)</option><option value="130">Baixo (LDL < 130)</option></select></label>' +
      '<label class="f-item">Colesterol Total<input class="f-ctl" id="p-li-ct" type="number" placeholder="230"></label>' +
      '<label class="f-item">HDL-c<input class="f-ctl" id="p-li-hdl" type="number" placeholder="42"></label>' +
      '<label class="f-item">Triglicerídeos<input class="f-ctl" id="p-li-tg" type="number" placeholder="260"></label>' +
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
      if (goal <= 70) msg.push('Se sintomas isquêmicos a esclarecer: encaminhar via OCI 09.02.01.003-4 (Síndrome Coronariana Crônica Inicial).');
      document.getElementById('p-li-st').textContent = 'LDL-c: ' + (ldl ?? 'N/A') + ' mg/dL · Não-HDL: ' + (nhdl ?? '—') + ' mg/dL';
      document.getElementById('p-li-o1').value = 'ENDOCRINOLOGIA SUS — DISLIPIDEMIA
LDL-c: ' + (ldl ?? 'TG >= 400') + ' mg/dL (Meta < ' + goal + ') | Não-HDL: ' + (nhdl ?? '—') + ' mg/dL (Meta < ' + (goal + 30) + ')
- ' + msg.join('
- ');
    });
    document.getElementById('p-li-cp').addEventListener('click', function () { copyVal('p-li-o1', 'p-li-st'); });
  }

  function renderTriage() {
    titleEl.textContent = 'Adrenal, Hipófise, SOP & Mapa OCIs (NT 1/2025)';
    subEl.textContent = 'Protocolos de exclusão na UBS e articulação com as Ofertas de Cuidados Integrados do PMAE';
    workstation.innerHTML =
      '<div class="panel-box"><h3>Protocolos de Bolso & OCIs Transversais (NT nº 1/2025-DAET/SAES/MS)</h3>' +
      '<p><strong>1. Regra PMAE para Endocrinologia:</strong> a 1ª etapa do PMAE não possui grupo 09.xx exclusivo de Endocrinologia/Tiroide (contempla Oncologia 09.01, Cardiologia 09.02, Ortopedia 09.03, Otorrino 09.04 e Oftalmologia 09.05). A consulta endocrinológica fatura como <code>03.01.01.007-2</code> (presencial) ou <code>03.01.01.030-7</code> (teleconsulta) e aciona OCIs transversais de pacote fixo.</p>' +
      '<p><strong>2. Hipófise &amp; Macroadenomas:</strong> antes de RM e LME de Cabergolina, afastar gestação, hipotireoidismo primário, fármacos da UBS e Macroprolactina (PEG). Em macroadenoma próximo ao quiasma óptico, solicitar <strong>OCI 09.05.01.006-0 (Neuro-Oftalmologia)</strong>, que inclui campimetria + visão de cores + tonometria + fundo de olho.</p>' +
      '<p><strong>3. Incidentaloma Adrenal:</strong> avaliar UH na TC (&lt; 10 UH = adenoma rico em lipídios), solicitar supressão com 1 mg de Dexametasona às 23h + Metanefrinas; relação Aldosterona/Renina se HAS ou K+ baixo.</p>' +
      '<p><strong>4. SOP (Rotterdam):</strong> diagnóstico de exclusão (TSH, Prolactina, beta-hCG e 17-OH-progesterona matinal folicular &lt; 200 ng/dL); proteção endometrial se amenorreia &gt; 90 dias.</p>' +
      '</div>';
  }

  function renderCards() {
    cards.replaceChildren();
    const q = normalize(search.value.trim());
    const list = catalogItems.filter(function (m) {
      return (selected === 'all' || m.id === selected) && normalize(m.title + ' ' + m.description).includes(q);
    });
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
  }

  function render() {
    if (selected === 'diabetes') renderDiabetes();
    else if (selected === 'thyroid') renderThyroid();
    else if (selected === 'bone') renderBone();
    else if (selected === 'obesity') renderObesity();
    else if (selected === 'lipids') renderLipids();
    else if (selected === 'triage') renderTriage();
    else {
      titleEl.textContent = 'Catálogo Clínico & Governança';
      subEl.textContent = 'Visão consolidada dos módulos ambulatoriais SUS-ES e OCIs PMAE';
      workstation.innerHTML = '';
    }
    renderCards();
  }

  document.querySelectorAll('nav button').forEach(function (button) {
    button.addEventListener('click', function () {
      selected = button.dataset.module;
      document.querySelectorAll('nav button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === button));
      });
      render();
    });
  });

  search.addEventListener('input', renderCards);
  render();
})();
