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
function render(){cards.replaceChildren();const q=normalize(search.value.trim());const results=modules.filter(m=>(selected==='all'||m.id===selected)&&normalize(m.title+' '+m.description).includes(q));document.getElementById('section-title').textContent=selected==='all'?'Módulos':modules.find(m=>m.id===selected).title;for(const m of results){const article=document.createElement('article');article.className='card';for(const [tag,value,cls] of [['span','Catálogo · em preparação','status'],['h3',m.title,''],['p',m.description,'']]){const el=document.createElement(tag);el.textContent=value;if(cls)el.className=cls;article.append(el)}cards.append(article)}if(!results.length){const p=document.createElement('p');p.textContent='Nenhum módulo encontrado.';cards.append(p)}}
document.querySelectorAll('nav button').forEach(button=>button.addEventListener('click',()=>{selected=button.dataset.module;document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render()}));search.addEventListener('input',render);render();