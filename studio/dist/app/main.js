import {mods,domains,matches,lookup} from '../modules/registry.js'
import {sources} from '../evidence/catalog.js'
import {icon,go,tile,heading,section,quick} from './ui.js'
import {diabetes} from '../modules/diabetes.js'
import {inbox,bindInbox} from '../modules/inbox.js'

const $=s=>document.querySelector(s);const view=$('#view'),nav=$('#nav'),dialog=$('#searchDialog'),globalQuery=$('#globalQuery');
$('#mark').innerHTML=icon('mark',27);$('#menu').innerHTML=icon('menu',22);$('#closeSearch').innerHTML=icon('close');$('#openSearch').insertAdjacentHTML('afterbegin',icon('search'));$('#safety').insertAdjacentHTML('afterbegin',icon('info',17));
const active=()=>mods.find(m=>location.hash==='#/'+m[0])||mods[0]
const refs=id=>sources.filter(s=>s.domain===id)
function renderNav(){
  const link=m=>`<a class="navlink" href="#/${m[0]}" ${m===active()?'aria-current="page"':''}>${icon(m[0])}<span>${m[1]}</span></a>`
  nav.innerHTML='<div class="navgroup">Área de trabalho</div>'+[mods[0],mods[9],mods[10]].map(link).join('')+
    '<div class="navgroup">Endocrinologia</div>'+domains.map(link).join('')
}
function overview(){
  return `<section class="hero"><div>
    <div class="eyebrow">Endon · Knowledge Studio</div>
    <h1>Endocrinologia<br>e metabolismo</h1>
    <p>Encontre diretrizes por tema, consulte documentos do SUS ou explore um diário glicêmico fictício.</p>
    <div class="actions">${go('evidence','Abrir biblioteca')} ${go('diabetes','Ver glicemias',true)}</div>
  </div><svg class="heroart" viewBox="0 0 250 205" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".85"><circle cx="125" cy="102" r="80" opacity=".5"/><circle cx="125" cy="102" r="57" opacity=".65"/><circle cx="125" cy="102" r="32"/><ellipse cx="125" cy="102" rx="36" ry="80" transform="rotate(45 125 102)"/><ellipse cx="125" cy="102" rx="36" ry="80" transform="rotate(-45 125 102)"/><path d="M45 102h160M125 22v160" opacity=".4"/></g><g fill="currentColor"><circle cx="125" cy="102" r="6"/><circle cx="125" cy="22" r="4"/><circle cx="205" cy="102" r="3"/><circle cx="68" cy="45" r="3"/><circle cx="182" cy="159" r="4"/></g></svg></section>
  ${section('Acesso rápido')}
  <div class="quickgrid">
    ${quick('diabetes','Diabetes','Compare a tabela com o gráfico por horário.','Diário glicêmico')}
    ${quick('evidence','Biblioteca científica','Pesquise por tema, instituição ou palavra-chave.',sources.length+' referências')}
    ${quick('inbox','Central de revisão','Confira e exporte o exemplo em JSON.','Dados fictícios')}
  </div>
  ${section('Temas',domains.length+' áreas')}
  <div class="domainlist">${domains.map(m=>`<a class="panel domain" href="#/${m[0]}">${tile(m[0])}<div class="body"><h3>${m[1]}</h3><p>${m[2]}</p></div><span class="mutedtag">${refs(m[0]).length} ${refs(m[0]).length===1?'fonte':'fontes'}</span></a>`).join('')}</div>`
}
const note='<p class="disclaimer">Acervo para estudo. Verifique a edição, a vigência e a aplicabilidade de cada documento na fonte original.</p>'
const card=s=>`<article class="panel source">${tile(s.domain)}<div>
  <div class="tags"><span class="tag">${s.type}</span><span class="tag neutral">${domains.find(d=>d[0]===s.domain)[1]}</span></div>
  <h3>${s.title}</h3><div class="meta">${s.publisher} · ${s.year}</div>
  <p>${s.description}</p></div>
  <a class="btn alt" href="${s.url}" target="_blank" rel="noopener noreferrer" aria-label="Consultar fonte sobre ${s.title} em nova aba">Consultar fonte</a></article>`
function topic(m){
  const id=m[0]
  return (id==='diabetes'?diabetes()+section('Referências de diabetes'):heading('Biblioteca científica',m[1],m[2]))+
   '<div class="sources">'+refs(id).map(card).join('')+'</div>'+note+'<div class="actions">'+go('evidence','Todas as referências',true)+go('overview','Início',true)+'</div>'
}
function evidence(){
  return heading('Endocrinologia e metabolismo','Biblioteca científica','Busque por assunto, sociedade médica ou documento. Cada referência abre na página da instituição ou no PubMed.')+`
   <div class="librarytools"><div class="tabs" role="group" aria-label="Filtrar fontes">
    ${['Todos','SUS','Diretrizes'].map(t=>`<button class="tab" data-filter="${t}" aria-pressed="${t==='Todos'}">${t}</button>`).join('')}
   </div><label class="libsearch">${icon('search')}<input id="libQuery" type="search" maxlength="120" placeholder="Pesquisar referências" aria-label="Pesquisar referências" autocomplete="off"></label></div>
   <p class="subtle" id="sourceCount" role="status" style="margin-bottom:10px"></p>
   <div class="sources" id="sourceList"></div>${note}`
}
function bindLibrary(){
  let filter='Todos'
  const q=$('#libQuery')
  function show(){
    const selected=sources.filter(s=>(filter==='Todos'||s.type===filter)&&lookup(s,q.value))
    $('#sourceCount').textContent=selected.length+' de '+sources.length+' referências'
    $('#sourceList').innerHTML=selected.map(card).join('')||'<div class="empty">Nenhum resultado. <button class="reset" id="clear">Limpar busca e filtros</button></div>'
    if(!selected.length) $('#clear').onclick=()=>{q.value='';view.querySelector('[data-filter="Todos"]').click();q.focus()}
  }
  q.addEventListener('input',show)
  const buttons=view.querySelectorAll('[data-filter]')
  for (const btn of buttons) btn.onclick=()=>{
    filter=btn.dataset.filter
    for(const x of buttons) x.setAttribute('aria-pressed',String(x===btn))
    show()
  }
  show()
}
function render(){
  const m=active(),id=m[0]
  renderNav()
  $('#crumb').textContent=m[1]
  document.title=m[1]+' · Endon'
  view.innerHTML=id==='overview'?overview():id==='inbox'?inbox():id==='evidence'?evidence():topic(m)
  if(id==='inbox') bindInbox(view,render)
  if(id==='evidence') bindLibrary()
}
function setMenu(open){$('#sidebar').classList.toggle('open',open);$('#scrim').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',String(open));$('#menu').setAttribute('aria-label',open?'Fechar navegação':'Abrir navegação');if(open)$('#sidebar').querySelector('a').focus();}$('#menu').onclick=()=>setMenu(!$('#sidebar').classList.contains('open'));$('#scrim').onclick=()=>{setMenu(false);$('#menu').focus()};nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
function globalResults(){const q=globalQuery.value;const ms=mods.filter(m=>matches(m.join(' '),q));const ss=sources.filter(s=>lookup(s,q));$('#results').innerHTML=(ms.length?'<div class="resultlabel">Áreas</div>'+ms.map(m=>`<a class="result" href="#/${m[0]}" data-route="${m[0]}">${icon(m[0])}<span class="text"><strong>${m[1]}</strong><small>${m[2]}</small></span></a>`).join(''):'')+(ss.length?'<div class="resultlabel">Referências</div>'+ss.map(s=>`<a class="result" href="${s.url}" target="_blank" rel="noopener noreferrer">${icon('evidence')}<span class="text"><strong>${s.title}</strong><small>${s.publisher}</small></span></a>`).join(''):'')||'<div class="empty">Nenhum resultado encontrado.</div>';}
function openSearch(){globalQuery.value='';globalResults();dialog.showModal();globalQuery.focus()}$('#openSearch').onclick=openSearch;$('#closeSearch').onclick=()=>dialog.close();globalQuery.addEventListener('input',globalResults);$('#results').addEventListener('click',e=>{if(e.target.closest('a'))dialog.close()});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog.open){e.preventDefault();dialog.close();return}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!dialog.open)openSearch()}if(e.key==='Escape'&&$('#sidebar').classList.contains('open')){setMenu(false);$('#menu').focus()}});
function visit(){
  setMenu(false)
  render()
  window.scrollTo(0,0)
  view.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const anchor=e.target.closest('a[href^="#/"]')
 if(anchor && anchor.hash===location.hash){e.preventDefault();visit()}
})
window.addEventListener('hashchange',visit)
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();view.focus()});
render()
