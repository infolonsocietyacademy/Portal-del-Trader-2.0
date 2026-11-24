import './portal-modules.mjs';
import './portal-appearance.mjs';
import './portal-layout.mjs';
import {canonicalRoute,PAGE_INFO} from './portal-navigation.mjs';
import {state,activeAccount} from './portal-store.mjs';
import {metrics} from './portal-model.mjs';
import {money} from './calendar-model.mjs';
function navigate(focus=false){
 const page=canonicalRoute(location.hash);document.querySelectorAll('[data-view]').forEach(view=>view.hidden=view.dataset.view!==page);document.title=PAGE_INFO[page].title+' · Portal del Trader';
 window.scrollTo({top:0,behavior:'instant'});if(focus)document.querySelector('#view-'+page+' h1')?.focus({preventScroll:true});
}
window.addEventListener('hashchange',()=>navigate(true));navigate();
let period='month';
function drawPeriod(key){
 period=key;const data=metrics(state.accountId,key),account=activeAccount();
 const cards=[['Balance',money(account.depositCents+metrics(state.accountId).netCents,true).replace('+',''),'Total de la cuenta'],['WinRate',data.count?data.winRate.toFixed(1)+'%':'—','Operaciones ganadoras'],['Operaciones',data.count,'Cerradas en el período'],['Profit factor',data.profitFactor===null?'—':data.profitFactor.toFixed(2),'Ganancias / pérdidas'],['Drawdown cerrado',money(data.drawdownCents,true).replace('+',''),'Retroceso en cierres']];
 const mount=document.getElementById('summary-metrics');mount.replaceChildren();
 for(const [label,value,detail] of cards){const card=document.createElement('div'),name=document.createElement('span'),number=document.createElement('strong'),note=document.createElement('small');name.textContent=label;number.textContent=value;note.textContent=detail;card.append(name,number,note);mount.append(card);}
 const net=document.getElementById('home-net');net.textContent=money(data.netCents,true);net.dataset.tone=data.netCents<0?'negative':'positive';
 const daily=new Map();for(const trade of [...data.trades].sort((a,b)=>a.date.localeCompare(b.date)))daily.set(trade.date,(daily.get(trade.date)||0)+trade.netCents);
 let cumulative=0;const values=[0,...[...daily.values()].map(value=>cumulative+=value)],min=Math.min(...values),max=Math.max(...values),spread=Math.max(1,max-min);
 const points=values.map((value,i)=>[i/(values.length-1||1)*784+8,181-(value-min)/spread*157]);
 const line=points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' '),last=points.at(-1);
 document.getElementById('equity-line').setAttribute('d',data.count?line:'');document.getElementById('equity-area').setAttribute('d',data.count?line+' L'+last[0]+' 205 L8 205 Z':'');
 const end=document.getElementById('equity-end');end.setAttribute('cx',last[0]);end.setAttribute('cy',last[1]);end.hidden=!data.count;end.style.display=data.count?'':'none';
 document.getElementById('equity-chart').dataset.tone=data.netCents<0?'negative':'positive';document.getElementById('summary-empty').hidden=!!data.count;
 const description=data.count?data.count+' operaciones · '+data.wins+' ganadoras · '+data.losses+' perdedoras · '+data.breakeven+' BE':'Sin historial en esta selección.';
 document.getElementById('home-chart-description').textContent=description;document.getElementById('equity-description').textContent='Cuenta '+account.number+'. '+description+' Resultado acumulado: '+money(data.netCents,true)+'.';
 document.getElementById('summary-period-label').textContent=key==='week'?'16–20 noviembre 2026':'Noviembre 2026';document.getElementById('axis-start').textContent=key==='week'?'16 NOV':'02 NOV';document.getElementById('axis-end').textContent='20 NOV';document.querySelectorAll('[data-period]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.period===key)));
}
function drawWelcome(){
 document.getElementById('home-name').textContent=state.profile.name;
 document.getElementById('home-real-name').textContent=state.profile.realName;
 document.getElementById('home-check-count').textContent=state.checklist.filter(Boolean).length+' de '+state.checklist.length+' pasos';
 const next=[...state.classes].filter(c=>new Date(c.when+':00-04:00')>Date.now()).sort((a,b)=>a.when.localeCompare(b.when))[0];
 const date=next?new Date(next.when+':00-04:00'):null;
 document.getElementById('home-class-day').textContent=date?new Intl.DateTimeFormat('es-PR',{day:'2-digit',timeZone:'America/Puerto_Rico'}).format(date):'—';
 document.getElementById('home-class-month').textContent=date?new Intl.DateTimeFormat('es-PR',{month:'long',timeZone:'America/Puerto_Rico'}).format(date):'Agenda abierta';
 document.getElementById('home-class-time').textContent=date?new Intl.DateTimeFormat('es-PR',{hour:'numeric',minute:'2-digit',timeZone:'America/Puerto_Rico'}).format(date)+' · PR':'';
 document.getElementById('home-class-title').textContent=next?.title||'Tu próxima oportunidad de aprender.';
 document.getElementById('home-class-note').textContent=next?'Sesión de muestra · '+next.duration+' minutos':'Aún no hay clases próximas programadas.';
}
document.querySelectorAll('[data-period]').forEach(button=>button.addEventListener('click',()=>drawPeriod(button.dataset.period)));
window.addEventListener('portal:account',()=>drawPeriod(period));window.addEventListener('portal:change',()=>{drawPeriod(period);drawWelcome();});drawPeriod('month');drawWelcome();setInterval(drawWelcome,60000);
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));document.querySelectorAll('[data-category]').forEach(card=>card.hidden=button.dataset.filter!=='all'&&card.dataset.category!==button.dataset.filter);}));
const lessons={estructura:{title:'Estructura del mercado',items:['Reconocer máximos y mínimos.','Distinguir continuidad y cambio de estructura.','Revisar ejemplos con contexto.']},disciplina:{title:'Disciplina y ejecución',items:['Preparar una rutina personal.','Reconocer decisiones impulsivas.','Revisar el proceso al cerrar la plataforma.']},bitacora:{title:'Bitácora de trading',items:['Guardar el contexto de una operación.','Añadir notas y observaciones.','Hacer una revisión semanal.']}};
const dialog=document.getElementById('detail-dialog');
document.querySelectorAll('[data-lesson]').forEach(button=>button.addEventListener('click',()=>{const lesson=lessons[button.dataset.lesson];document.getElementById('dialog-kicker').textContent='TEMARIO';document.getElementById('dialog-title').textContent=lesson.title;const list=document.createElement('ol');for(const item of lesson.items){const li=document.createElement('li');li.textContent=item;list.append(li);}document.getElementById('dialog-body').replaceChildren(list);dialog.showModal();}));
document.querySelectorAll('.dialog-close,.dialog-done').forEach(button=>button.addEventListener('click',()=>dialog.close()));
