'use strict';
const modules=[
{id:'diabetes',title:'Diabetes',description:'Referências e revisão de evidências sobre diabetes.'},
{id:'thyroid',title:'Tireoide',description:'Organização temática de estudos sobre função e doenças tireoidianas.'},
{id:'metabolism',title:'Metabolismo',description:'Biblioteca de fisiologia metabólica e estudos clínicos.'},
{id:'adrenal',title:'Adrenal e hipófise',description:'Referências de endocrinologia adrenal e hipofisária.'},
{id:'bone',title:'Metabolismo ósseo',description:'Literatura sobre metabolismo mineral e saúde óssea.'},
{id:'governance',title:'Governança de evidências',description:'Controle de fontes, versões e revisão editorial.'}
];
let selected='all';const cards=document.getElementById('cards'),search=document.getElementById('search');
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function renderDiabetes() {
    titleEl.textContent = 'Diabetes Ambulatorial SUS-ES & Conversão Glargina';
    subEl.textContent = 'CKD-EPI 2021 · Travas RENAME · NPH -> Glargina U100 (UBS vs. Portaria 056-R) · OCI 09.05.01.004-3';
    const slots = [
      ['jejum', 'Jejum'], ['pos-cafe', 'Pós-café (2h)'], ['pre-almoco', 'Pré-almoço'],
      ['pos-almoco', 'Pós-almoço (2h)'], ['pre-jantar', 'Pré-jantar'], ['pos-jantar', 'Pós-jantar (2h)'], ['madrugada', 'Madrugada (03h)']
    ];
    const slotHtml = slots.map(function (s) {
      return '<label class="f-item">' + s[1] + '<input class="f-ctl" id="p-gl-' + s[0] + '" type="text" inputmode="numeric" placeholder="mg/dL ou ?"><span>Vazio = ausente · ? = ilegível</span></label>';
    }).join('');

    workstation.innerHTML =
      '<div class="panel-box">' +
      '<h3>1. Dados clínicos, insulinoterapia e critérios Glargina (SUS-ES)</h3>' +
      '<div class="f-grid">' +
      '<label class="f-item">Tipo de DM<select class="f-ctl" id="p-dm-type"><option value="DM2" selected>DM2</option><option value="DM1">DM1</option></select></label>' +
      '<label class="f-item">Idade (anos)<input class="f-ctl" id="p-dm-age" type="number" min="2" max="115" value="64"></label>' +
      '<label class="f-item">Sexo<select class="f-ctl" id="p-dm-sex"><option value="F">Feminino</option><option value="M">Masculino</option></select></label>' +
      '<label class="f-item">Peso (kg)<input class="f-ctl" id="p-dm-wt" type="number" step="0.1" placeholder="74"></label>' +
      '<label class="f-item">HbA1c (%)<input class="f-ctl" id="p-dm-a1c" type="number" step="0.1" placeholder="8.6"></label>' +
      '<label class="f-item">Creatinina (mg/dL)<input class="f-ctl" id="p-dm-cr" type="number" step="0.01" placeholder="1.35"></label>' +
      '<label class="f-item">Metformina (mg/dia)<input class="f-ctl" id="p-dm-met" type="number" step="250" value="2000"></label>' +
      '<label class="f-item">NPH Manhã (UI)<input class="f-ctl" id="p-dm-nm" type="number" min="0" value="0"></label>' +
      '<label class="f-item">NPH Almoço (UI)<input class="f-ctl" id="p-dm-nl" type="number" min="0" value="0"></label>' +
      '<label class="f-item">NPH Noite (UI)<input class="f-ctl" id="p-dm-nn" type="number" min="0" value="0"></label>' +
      '<label class="f-item">Regular Total/dia (UI)<input class="f-ctl" id="p-dm-reg" type="number" min="0" value="0"></label>' +
      '<label class="f-item">Hipos/sem (mapa 30d)<input class="f-ctl" id="p-dm-hwk" type="number" min="0" value="0"></label>' +
      '<label class="f-item">Hipos noturnas/sem<input class="f-ctl" id="p-dm-hnoc" type="number" min="0" value="0"></label>' +
      '</div>' +
      '<div class="chk-wrap">' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-frail"> Idoso frágil</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-22h" checked> NPH noturna às 22h (desmarcar se jantar)</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-lipo"> Lipo-hipertrofia afastada</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-homo"> Homogeneização suave NPH conferida</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-glib"> Usa Glibenclamida</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-cvd"> DCV estabelecida</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-ret" checked> Retinopatia pendente (OCI 09.05.01.004-3)</label>' +
      '<label class="chk-lbl"><input type="checkbox" id="p-dm-cadhf"> Investigar DAC / IC (OCIs 09.02.01.003-4 / 006-9)</label>' +
      '</div>' +
      '<h3 class="sub-h">2. Mapa glicêmico do caderninho</h3>' +
      '<div class="f-grid">' + slotHtml + '</div>' +
      '<div class="btn-row">' +
      '<button type="button" class="btn-pri" id="p-dm-calc">Calcular segurança, Glargina e textos</button>' +
      '<button type="button" class="btn-alt" id="p-dm-cp1">Copiar Evolução + Glargina + LME</button>' +
      '<button type="button" class="btn-alt" id="p-dm-cp2">Copiar Contrarreferência UBS</button>' +
      '</div>' +
      '<div id="p-dm-st" class="badge-bar" role="status"></div>' +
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
        if (glib && (egfr < 60 || age >= 65 || frail)) alerts.push('Suspender Glibenclamida por completo (risco de hipoglicemia prolongada em idoso/DRC).');
      } else if (glib && (age >= 65 || frail)) {
        alerts.push('Suspender Glibenclamida em idoso/frágil.');
      }

      const basal = nm + nl + nn;
      const nphApps = [nm, nl, nn].filter(function (d) { return d > 0; }).length;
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
        let via = '';
        const hasHypoRule = hwk >= 2 || hnoc >= 1 || h2.length > 0 || (dawn && dawn.v < 70);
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
      if (cadhf) ocis.push('OCIs Cardiologia PMAE: 09.02.01.003-4 (Síndrome Coronariana Crônica Inicial) ou 09.02.01.006-9 (Insuficiência Cardíaca — BNP/NT-proBNP + Holter + ECG).');

      const targetStr = (frail || age >= 70) ? 'HbA1c < 7,5-8,0% | Pré 90-150 | Pós < 190 mg/dL' : 'HbA1c < 7,0% | Pré 80-130 | Pós < 180 mg/dL';
      const head = dmType + ' · Idade ' + age + 'a (' + sex + ')' + (wt ? ' | Peso ' + wt + ' kg' : '') + (a1c ? ' | HbA1c ' + a1c + '%' : '') + (egfr !== null ? ' | TFGe CKD-EPI ' + egfr + ' mL/min' : '') + (totIns > 0 ? ' | NPH ' + nm + '-' + nl + '-' + nn + ' (' + (at22 ? '22h' : 'jantar') + ') + Reg ' + reg + ' UI' + (tdiKg ? ' [' + tdiKg + ' UI/kg]' : '') : '');

      document.getElementById('p-dm-st').textContent = (egfr !== null ? 'TFGe: ' + egfr + ' mL/min' : 'TFGe: sem Cr') + (glargineShort ? ' · ' + glargineShort : '') + ' · Alertas: ' + alerts.length;
      document.getElementById('p-dm-o1').value = [
        'ENDOCRINOLOGIA SUS — AVALIAÇÃO DE DIABETES (03.01.01.007-2 / 03.01.01.030-7)',
        'Resumo: ' + head,
        'Mapa (' + rec.length + ' medidos, ' + miss + ' ausentes, ' + unread + ' ilegíveis): ' + (rec.map(function (x) { return x.label + ' ' + x.v; }).join(' | ') || 'sem leituras'),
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
        '3. Seguimento UBS: revisar técnica de aplicação/rodízio, insumos AMG, exame anual dos pés, regulação de retinopatia via OCI 09.05.01.004-3 quando pendente e HbA1c + Cr + RAC a cada 3-6 meses.',
        '4. Reencaminhar se: hipoglicemias < 54 mg/dL ou noturnas refratárias, TFGe < 30 mL/min ou refratariedade com adesão validada.',
        glargineText ? '5. ' + glargineText.replace(/\n/g, ' ') : null
      ].filter(Boolean).join('\n');
    });

    document.getElementById('p-dm-cp1').addEventListener('click', function () { copyVal('p-dm-o1', 'p-dm-st'); });
    document.getElementById('p-dm-cp2').addEventListener('click', function () { copyVal('p-dm-o2', 'p-dm-st'); });
  }
function render(){cards.replaceChildren();const q=normalize(search.value.trim());const results=modules.filter(m=>(selected==='all'||m.id===selected)&&normalize(m.title+' '+m.description).includes(q));document.getElementById('section-title').textContent=selected==='all'?'Módulos':modules.find(m=>m.id===selected).title;for(const m of results){const article=document.createElement('article');article.className='card';for(const [tag,value,cls] of [['span','Catálogo · em preparação','status'],['h3',m.title,''],['p',m.description,'']]){const el=document.createElement(tag);el.textContent=value;if(cls)el.className=cls;article.append(el)}cards.append(article)}if(!results.length){const p=document.createElement('p');p.textContent='Nenhum módulo encontrado.';cards.append(p)}}
document.querySelectorAll('nav button').forEach(button=>button.addEventListener('click',()=>{selected=button.dataset.module;document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render()}));search.addEventListener('input',render);render();
