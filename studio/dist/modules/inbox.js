import {heading} from '../app/ui.js'
import {table} from './diabetes.js'
import {syntheticLog} from '../ingestion/fixtures.js'
import {validateRecord,exportReviewed} from '../core/records.js'
let reviewed=false
export function inbox(){return heading('Área de trabalho / Conferência','Central de revisão','Confira o exemplo fictício antes de exportá-lo. Atualizar a página reinicia a revisão.')+`<section class="panel pad" style="max-width:880px"><div class="reviewhead"><div><h2>DEMO-001</h2><p class="subtle">Exemplo fictício · 5 horários</p></div><span class="tag ${reviewed?'good':'warn'}">${reviewed?'Conferido':'Aguardando conferência'}</span></div>${table()}<div id="review-status" role="status" class="reviewstatus ${reviewed?'done':''}">${reviewed?'Estrutura conferida. Não equivale à validação clínica.':'Aguardando conferência do exemplo.'}</div><div class="actions"><button id="review" class="btn" ${reviewed?'disabled':''}>Conferir exemplo</button><button id="export" class="btn alt" ${reviewed?'':'disabled'}>Exportar JSON sintético</button>${reviewed?'<button class="reset" id="reset">Reiniciar</button>':''}</div></section>`;}
export function bindInbox(view,render){
  const button = view.querySelector('#export')
  view.querySelector('#review').onclick = () => {
    if (validateRecord(syntheticLog).length) {
      view.querySelector('#review-status').textContent = 'Registro inconsistente. Exportação bloqueada.'
      return
    }
    reviewed=true
    render()
    view.querySelector('#export').focus()
  }
  if (reviewed) view.querySelector('#reset').onclick=()=>{
    reviewed=false
    render()
    view.querySelector('#review').focus()
  }
  button.onclick=()=>{
    const json=exportReviewed(syntheticLog,reviewed)
    const url=URL.createObjectURL(new Blob([json],{type:'application/json'}))
    const a=document.createElement('a')
    a.href=url
    a.download='endon-demo-sintetico.json'
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),10000)
  }
}
