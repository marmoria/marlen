
(function(){'use strict';
const STORAGE='marlen_winter_2027_dashboard_v1';
const AREA=window.MarlenCloud.seed('AREA',[])||[];
const SEASONS=window.MarlenCloud.seed('SEASONS',[])||[]; if(!SEASONS.length)SEASONS.push({name:'Сезоны',from:'2026-01-01',to:'2028-12-31',range:'',text:'Добавьте личный архив, чтобы открыть альманах.',colors:['#626875','#b89c6b']});
const FIRST_KEY='2026-11-28';
const FIRST_TASKS=window.MarlenCloud.seed('FIRST_TASKS',[]);
const $=id=>document.getElementById(id);
const makeId=()=>String(Date.now())+'-'+Math.random().toString(36).slice(2,8);
function parseDate(s){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)}
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function plus(s,days){const d=parseDate(s);d.setDate(d.getDate()+days);return iso(d)}
function currentKey(){const now=new Date();const s=iso(now);if(s<='2026-12-06')return FIRST_KEY; const d=parseDate(s),diff=(d.getDay()+6)%7;d.setDate(d.getDate()-diff);return iso(d)}
function keyRange(k){return {from:k,to:k===FIRST_KEY?'2026-12-06':plus(k,6)}}
function niceDate(s){return parseDate(s).toLocaleDateString('ru-RU',{day:'numeric',month:'short'})}
function labelRange(k){const r=keyRange(k);return niceDate(r.from)+' – '+niceDate(r.to)}
function changeWeek(k,delta){return k===FIRST_KEY?(delta<0?'2026-11-23':'2026-12-07'):delta<0&&k==='2026-12-07'?FIRST_KEY:plus(k,delta*7)}
let state=window.MarlenCloud.initialState();
if(!state||typeof state!=='object')state={};
state.tasks=state.tasks&&!Array.isArray(state.tasks)&&typeof state.tasks==='object'?state.tasks:{};
state.notes=state.notes&&typeof state.notes==='object'?state.notes:{};
state.reviews=state.reviews&&typeof state.reviews==='object'?state.reviews:{};
state.steps=state.steps&&typeof state.steps==='object'?state.steps:{};
// Personal history is loaded from the authenticated private record.
let selectedWeek=currentKey();let activeView='overview';
function save(){window.MarlenCloud.save(state)}
function tasksFor(k){if(!Array.isArray(state.tasks[k])){state.tasks[k]=k===FIRST_KEY?FIRST_TASKS.map(t=>({id:makeId(),text:t,done:false})):[];save()}return state.tasks[k]}
function notesFor(k){return Array.isArray(state.notes[k])?state.notes[k]:[]}
function mediaSrc(u){return window.MarlenCloud.mediaURL(u)}
function escape(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(message){const el=$('toast');el.textContent=message;el.classList.add('on');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('on'),2600)}
function seasonNow(){const t=iso(new Date());return SEASONS.find(s=>t>=s.from&&t<=s.to)||SEASONS[0]}
function renderSeason(){const s=seasonNow();$('currentSeasonName').textContent=s.name;$('currentSeasonRange').textContent=s.range;$('currentSeasonText').textContent=s.text;$('currentPalette').innerHTML=s.colors.map(c=>'<span class="swatch" style="background:'+c+'"></span>').join('');$('seasonsList').innerHTML=SEASONS.map(s=>'<div class="timeitem"><div class="eyebrow">'+escape(s.range)+'</div><h3>'+escape(s.name)+'</h3><div class="palette" style="margin:8px 0">'+s.colors.map(c=>'<span class="swatch" style="height:9px;width:31px;background:'+c+'"></span>').join('')+'</div><p>'+escape(s.text)+'</p></div>').join('')}
function renderTasks(containerId,k,limit){const list=tasksFor(k);const items=typeof limit==='number'?list.slice(0,limit):list;if(!items.length){$(containerId).innerHTML='<p class="empty">Список пока пуст. Добавьте только то, что действительно хотите сделать.</p>';return}
$(containerId).innerHTML=items.map(t=>'<div class="task '+(t.done?'done':'')+'"><input type="checkbox" aria-label="Отметить дело" data-k="'+escape(k)+'" data-task="'+escape(t.id)+'" '+(t.done?'checked':'')+'><label data-check="'+escape(t.id)+'" data-k="'+escape(k)+'">'+escape(t.text)+'</label>'+(containerId==='weekTasks'?'<button class="x" title="Удалить" data-remove="'+escape(t.id)+'" data-k="'+escape(k)+'">×</button>':'')+'</div>').join('')}
function renderOverview(){const k=currentKey();const list=tasksFor(k),done=list.filter(t=>t.done).length;let allDone=0,allNotes=0;Object.values(state.tasks).forEach(a=>{if(Array.isArray(a))allDone+=a.filter(t=>t.done).length});Object.values(state.notes).forEach(a=>{if(Array.isArray(a))allNotes+=a.length});$('statDone').textContent=allDone;$('statNotes').textContent=allNotes;renderTasks('overviewTasks',k,5);$('overviewBar').style.width=(list.length?Math.round(done/list.length*100):0)+'%';$('overviewProgress').textContent=done+' из '+list.length+' дел отмечено. Это не оценка недели.';const n=notesFor(k).slice().reverse().slice(0,3);$('overviewNotes').innerHTML=n.length?n.map(a=>'<div class="note"><div class="meta">'+escape(a.area)+' · '+escape(niceDate(a.date||k))+'</div><div class="body">'+escape(a.text)+'</div></div>').join(''):'Пока записей нет. Начните с небольшого фактического изменения.'}
function renderWeek(){$('weekLabel').textContent=labelRange(selectedWeek);renderTasks('weekTasks',selectedWeek)}
function renderAreas(){renderAreaRoadmaps()}
function renderReview(){$('reviewWeekLabel').textContent=labelRange(selectedWeek);const review=state.reviews[selectedWeek]||{};document.querySelectorAll('[data-review]').forEach(el=>el.value=review[el.dataset.review]||'');const notes=notesFor(selectedWeek);$('notesList').innerHTML=notes.length?notes.slice().reverse().map(n=>'<div class="note"><button data-note-remove="'+escape(n.id)+'" title="Удалить запись">Удалить</button><div class="meta">'+escape(n.area)+' · '+escape(niceDate(n.date||selectedWeek))+'</div><div class="body">'+escape(n.text)+'</div></div>').join(''):'<p class="empty">Пока фактов не записано.</p>'}
function renderNorm(){document.querySelectorAll('[data-norm]').forEach(el=>{el.checked=!!state.steps['norm-'+el.dataset.norm]});document.querySelectorAll('[data-norm-note]').forEach(el=>{el.value=state.steps['norm-note-'+el.dataset.normNote]||''})}
function render(){renderSeason();renderOverview();renderWeek();renderAreas();renderReview();renderExtra();renderNorm()}
function show(view){if(!['overview','week','areas','seasons','review','menu','plans','library','things','movement','standards','more','commitments','delegated','wardrobe','faber','inbox','private'].includes(view))return;activeView=view;document.querySelectorAll('.view').forEach(el=>el.classList.toggle('active',el.id==='view-'+view));document.querySelectorAll('.nav button').forEach(el=>{let yes=el.dataset.view===view;el.classList.toggle('active',yes);el.setAttribute('aria-selected',yes?'true':'false')});document.querySelectorAll('[data-bottom]').forEach(el=>{const group=['review','plans','menu','library','things','movement','standards','more','commitments','delegated','wardrobe','faber','inbox','private'].includes(view)?'more':view;el.classList.toggle('active',el.dataset.bottom===group)});window.scrollTo({top:0,behavior:'smooth'})}
function toggleTask(k,id){const t=tasksFor(k).find(x=>x.id===id);if(t){t.done=!t.done;save();renderOverview();renderWeek()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-view],[data-goto],[data-check],[data-remove],[data-note-remove]');if(!b)return;if(b.dataset.view||b.dataset.goto){show(b.dataset.view||b.dataset.goto)}else if(b.dataset.check)toggleTask(b.dataset.k,b.dataset.check);else if(b.dataset.remove){if(confirm('Удалить это дело?')){state.tasks[b.dataset.k]=tasksFor(b.dataset.k).filter(t=>t.id!==b.dataset.remove);save();renderOverview();renderWeek()}}else if(b.dataset.noteRemove){state.notes[selectedWeek]=notesFor(selectedWeek).filter(n=>n.id!==b.dataset.noteRemove);save();renderOverview();renderReview()}});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.task)toggleTask(el.dataset.k,el.dataset.task);if(el.dataset.norm){state.steps['norm-'+el.dataset.norm]=el.checked;save();}if(el.dataset.step!==undefined){state.steps[el.dataset.step]=el.value;save()}});
document.addEventListener('input',e=>{const el=e.target;if(el.dataset.step!==undefined){state.steps[el.dataset.step]=el.value;save()}if(el.dataset.review){state.reviews[selectedWeek]??={};state.reviews[selectedWeek][el.dataset.review]=el.value;save()}if(el.dataset.normNote){state.steps['norm-note-'+el.dataset.normNote]=el.value;save()}});

// Раздел «Новая норма»: без обязательных нормативов и дублирования задач.
const MAGIC_CARDS=[
 'Воспользуйтесь сегодня чем-то красивым из уже имеющегося.',
 'Проведите пятнадцать минут с книгой или альбомом без рабочей цели.',
 'Выберите одну вещь, которую хочется трогать, и обратите внимание на её фактуру.',
 'Поставьте любимую чашку на стол и устройте себе маленькую сервировку.',
 'Найдите один способ сделать дом уютнее без покупок.',
 'Наденьте вещь, которую берегли для «подходящего случая».',
 'Придумайте красивую подробность ближайшего сезонного дня.',
 'Откажитесь от одного лишнего дела, которое можно не делать сегодня.'
];
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-practice-add],[data-norm-to-review],#magicPick'); if(!action)return;
 if(action.id==='magicPick'){$('magicPrompt').textContent=MAGIC_CARDS[Math.floor(Math.random()*MAGIC_CARDS.length)];return}
 if(action.dataset.practiceAdd){const id='norm-practice-'+action.dataset.practiceAdd, list=tasksFor(selectedWeek);if(list.some(x=>x.id===id)){toast('Это уже есть в плане недели');return}list.push({id,text:action.dataset.practiceTitle,done:false});save();renderWeek();renderOverview();toast('Добавлено в план недели');return}
 if(action.dataset.normToReview){const val=(state.steps['norm-note-'+action.dataset.normToReview]||'').trim();if(!val){toast('Сначала запишите приятный момент');return}state.notes[selectedWeek]??=[];const id='norm-evidence-'+selectedWeek+'-'+val.slice(0,24);if(state.notes[selectedWeek].some(x=>x.id===id)){toast('Такая запись уже есть');return}state.notes[selectedWeek].push({id,area:'Радость',text:val,date:iso(new Date())});save();renderReview();renderOverview();toast('Сохранено в дневнике изменений');}
});
$('prevWeek').addEventListener('click',()=>{selectedWeek=changeWeek(selectedWeek,-1);renderWeek();renderReview()});$('nextWeek').addEventListener('click',()=>{selectedWeek=changeWeek(selectedWeek,1);renderWeek();renderReview()});$('thisWeek').addEventListener('click',()=>{selectedWeek=currentKey();renderWeek();renderReview()});$('prevReview').addEventListener('click',()=>{selectedWeek=changeWeek(selectedWeek,-1);renderWeek();renderReview()});$('nextReview').addEventListener('click',()=>{selectedWeek=changeWeek(selectedWeek,1);renderWeek();renderReview()});
function addTask(){const el=$('newTask'),t=el.value.trim();if(!t)return;tasksFor(selectedWeek).push({id:makeId(),text:t,done:false});el.value='';save();renderWeek();renderOverview();el.focus()}
$('addTask').addEventListener('click',addTask);$('newTask').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addTask()}});
function addNote(){const t=$('newNote').value.trim(),a=$('noteArea').value;if(!t)return toast('Сначала напишите, что изменилось');state.notes[selectedWeek]??=[];state.notes[selectedWeek].push({id:makeId(),area:a,text:t,date:iso(new Date())});$('newNote').value='';save();renderReview();renderOverview();toast('Факт сохранён')}
$('addNote').addEventListener('click',addNote);
$('export').addEventListener('click',()=>{const content=JSON.stringify({format:'marlen-winter-2027',version:1,exported:iso(new Date()),data:state},null,2),file=new Blob([content],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='marlen-zima-2027-backup-'+iso(new Date())+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Резервная копия скачана')});
$('importFile').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const imported=JSON.parse(reader.result);if(imported.format!=='marlen-winter-2027'||!imported.data||typeof imported.data!=='object')throw Error('Другой формат');if(!confirm('Импорт заменит записи на этом устройстве. Продолжить?'))return;state=imported.data;state.__v31meta=state.__v31meta||window.MarlenCloud.meta();state.tasks=state.tasks||{};state.notes=state.notes||{};state.reviews=state.reviews||{};state.steps=state.steps||{};hydrateExtra();save();render();toast('Резервная копия восстановлена')}catch(err){alert('Файл не похож на резервную копию Марлен.')}};reader.readAsText(file);e.target.value=''});
$('print').addEventListener('click',()=>window.print());
$('noteArea').innerHTML=AREA.map(x=>'<option value="'+escape(x.name)+'">'+escape(x.name)+'</option>').join('');

// Пульт v2. Не удаляем старые задачи, недельные заметки и решения.
const MENU_SEED=window.MarlenCloud.seed('MENU_SEED',[]);
const EXTRA_SEASONS=[];


const EVENTS_SEED=window.MarlenCloud.seed('EVENTS_SEED',[]);
const GOALS_SEED=window.MarlenCloud.seed('GOALS_SEED',[]);
const BOOKS_SEED=window.MarlenCloud.seed('BOOKS_SEED',[]);
function hydrateExtra(){
  if(!Array.isArray(state.menuCustom))state.menuCustom=[];
  if(!Array.isArray(state.events))state.events=EVENTS_SEED.map(x=>({...x}));
  if(!Array.isArray(state.goals))state.goals=GOALS_SEED.map(x=>({...x}));
  if(!Array.isArray(state.library))state.library=BOOKS_SEED.map(x=>({...x}));
  if(!Array.isArray(state.clutter))state.clutter=[];
  if(!state.extraSeed20261128)state.extraSeed20261128=true;
}
hydrateExtra();
let menuFilter='Все', libFilter='Все';
function allMenu(){return MENU_SEED.concat(state.menuCustom)}
function renderExtra(){renderMenu();renderEvents();renderGoals();renderLibrary();renderClutter();renderMovement();renderUrgent();enhanceSeasons()}
function renderMenu(){const groups=['Все',...new Set(allMenu().map(x=>x.group))];$('menuFilters').innerHTML=groups.map(g=>'<button class="chip '+(menuFilter===g?'on':'')+'" data-menu-filter="'+escape(g)+'">'+escape(g)+'</button>').join('');const items=allMenu().filter(x=>menuFilter==='Все'||x.group===menuFilter);$('menuCards').innerHTML=items.map(x=>'<article class="menu-card"><span class="minor">'+escape(x.group)+' · '+escape(x.minutes)+' мин. примерно</span><h3>'+escape(x.title)+'</h3><p>'+escape(x.detail||'')+'</p><div class="actions"><button class="btn" data-menu-plan="'+escape(x.id)+'">Взять на неделю</button><button class="btn ghost" data-menu-done="'+escape(x.id)+'">Сделала</button>'+(x.custom?'<button class="mini-del" data-menu-remove="'+escape(x.id)+'" title="Убрать из меню">×</button>':'')+'</div></article>').join('')}
function renderEvents(){const items=state.events.slice().sort((a,b)=>(Number(a.done)-Number(b.done)) || (a.date||'9999').localeCompare(b.date||'9999'));$('eventsList').innerHTML=items.length?items.map(e=>'<div class="item-card"><div class="shelf-head"><div><div class="target-range">'+escape(e.date||'Дата пока неизвестна')+'</div><h3>'+escape(e.title)+'</h3><div class="muted">'+escape(e.detail||'')+'</div></div><span class="event-pill '+(e.done?'done':e.date?'dated':'')+'">'+(e.done?'Сделано':e.date?'В календаре':'Ожидаем')+'</span></div><div class="rowbuttons" style="margin-top:8px"><button class="btn neutral small" data-event-toggle="'+escape(e.id)+'">'+(e.done?'Вернуть':'Отметить выполнение')+'</button><button class="mini-del" data-event-remove="'+escape(e.id)+'" title="Убрать">Удалить</button></div></div>').join(''):'<p class="empty">Пока нет событий.</p>'}
function renderGoals(){$('goalsList').innerHTML=state.goals.map(g=>'<div class="item-card"><div class="target-range">'+escape(g.horizon)+'</div><h3>'+escape(g.title)+'</h3><div class="rowbuttons"><select class="select" data-goal-status="'+escape(g.id)+'"><option '+(g.status==='В процессе'?'selected':'')+'>В процессе</option><option '+(g.status==='На паузе'?'selected':'')+'>На паузе</option><option '+(g.status==='Достигнуто'?'selected':'')+'>Достигнуто</option></select><button class="mini-del" data-goal-remove="'+escape(g.id)+'">Удалить</button></div></div>').join('')}
function renderLibrary(){const filters=['Все','Книга','Фильм','Сериал','Альбом','Марлен'];$('libraryFilters').innerHTML=filters.map(f=>'<button class="chip '+(libFilter===f?'on':'')+'" data-lib-filter="'+escape(f)+'">'+escape(f)+'</button>').join('');let items=state.library.filter(x=>libFilter==='Все'||(libFilter==='Марлен'?x.tag==='Марлен':x.kind===libFilter));$('libraryList').innerHTML=items.length?items.map(x=>'<div class="item-card"><div class="shelf-head"><div><div class="target-range">'+escape(x.kind)+' · '+escape(x.tag)+'</div><h3>'+escape(x.title)+'</h3><div class="muted">'+escape(x.source||'Добавлено вами')+'</div></div><div class="rowbuttons"><select class="select" data-lib-status="'+escape(x.id)+'">'+['Хочу','Начато','Завершено','Любимое'].map(t=>'<option '+(x.status===t?'selected':'')+'>'+t+'</option>').join('')+'</select><button class="mini-del" data-lib-remove="'+escape(x.id)+'" title="Убрать">×</button></div></div></div>').join(''):'<p class="empty">Пока здесь пусто. Добавляйте названия, которые хотите посмотреть или прочитать. Подтверждённого списка фильмов из старых разговоров не нашлось.</p>'}
function renderClutter(){$('clutterList').innerHTML=state.clutter.length?state.clutter.map(x=>'<div class="item-card"><h3>'+escape(x.name)+'</h3><div class="rowbuttons"><select class="select" data-clutter-status="'+escape(x.id)+'">'+['Решить','Оставить','Продать','Отдать','Выбросить'].map(t=>'<option '+(x.decision===t?'selected':'')+'>'+t+'</option>').join('')+'</select><button class="mini-del" data-clutter-remove="'+escape(x.id)+'">Удалить</button></div></div>').join(''):'<p class="empty">Вы ещё не выбрали первую категорию. Начните с одной коробки или полки, а не со всей квартиры.</p>'}
function allNotes(){return Object.entries(state.notes).flatMap(([k,a])=>(Array.isArray(a)?a:[]).map(x=>({...x,week:k}))).sort((a,b)=>(b.date||b.week).localeCompare(a.date||a.week))}
function renderMovement(){const notes=allNotes(),areas=new Set(notes.map(n=>n.area)),closed=state.goals.filter(x=>x.status==='Достигнуто').length,home=state.clutter.filter(x=>x.decision!=='Решить').length;const vals=[[notes.length,'зафиксированных фактов'],[areas.size,'направлений с изменениями'],[closed,'достигнутых целей'],[home,'решений по вещам']];$('movementStats').innerHTML=vals.map(([v,l])=>'<div class="smallstat"><strong>'+v+'</strong><small>'+escape(l)+'</small></div>').join('');$('movementList').innerHTML=notes.length?notes.map(n=>'<div class="note-row"><span class="dot"></span><div class="body"><small>'+escape(n.area)+' · '+escape(n.date||n.week)+'</small><div>'+escape(n.text)+'</div></div></div>').join(''):'<p class="empty">Первые изменения ещё предстоит зафиксировать.</p>'}
function renderUrgent(){const list=state.events.filter(e=>!e.done).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')).slice(0,4);$('urgentList').innerHTML=list.map(e=>'<div class="note-row"><span class="dot"></span><div class="body"><small>'+escape(e.date||'Ожидаем')+'</small><div>'+escape(e.title)+'</div></div></div>').join('')}
function enhanceSeasons(){const els=$('seasonsList').querySelectorAll('.timeitem');els.forEach((el,i)=>{const a=SEASONS[i];if(!a)return;const saved=state.seasonNotes?.[a.from]||'';el.innerHTML+='<details class="season-detail"><summary>Что хочу сделать в этот сезон</summary><textarea class="field" rows="2" data-season-note="'+escape(a.from)+'" placeholder="Несколько идей, не обязательств">'+escape(saved)+'</textarea></details>'})}
function addToWeek(title){const week=tasksFor(currentKey());if(week.some(t=>t.text===title&&!t.done)){toast('Уже есть в плане недели');return}week.push({id:makeId(),text:title,done:false});save();renderWeek();renderOverview();toast('Добавлено в неделю')}
function logToday(area,text){const key=currentKey();state.notes[key]??=[];state.notes[key].push({id:makeId(),area,text,date:iso(new Date())});save();renderOverview();renderReview();renderMovement();toast('Факт записан')}
document.addEventListener('click',e=>{let el=e.target.closest('[data-menu-filter],[data-menu-plan],[data-menu-done],[data-menu-remove],[data-lib-filter],[data-event-toggle],[data-event-remove],[data-goal-remove],[data-lib-remove],[data-clutter-remove]');if(!el)return;
if(el.dataset.menuFilter){menuFilter=el.dataset.menuFilter;renderMenu()}
if(el.dataset.menuPlan){const a=allMenu().find(x=>x.id===el.dataset.menuPlan);if(a)addToWeek(a.title)}
if(el.dataset.menuDone){const a=allMenu().find(x=>x.id===el.dataset.menuDone);if(a)logToday(a.group,a.title)}
if(el.dataset.menuRemove){state.menuCustom=state.menuCustom.filter(x=>x.id!==el.dataset.menuRemove);save();renderMenu()}
if(el.dataset.libFilter){libFilter=el.dataset.libFilter;renderLibrary()}
if(el.dataset.eventToggle){const x=state.events.find(x=>x.id===el.dataset.eventToggle);if(x){x.done=!x.done;if(x.done)logToday('Дом и пространство',x.title);save();renderEvents();renderUrgent()}}
if(el.dataset.eventRemove){if(confirm('Убрать это событие?')){state.events=state.events.filter(x=>x.id!==el.dataset.eventRemove);save();renderEvents();renderUrgent()}}
if(el.dataset.goalRemove){if(confirm('Убрать эту цель?')){state.goals=state.goals.filter(x=>x.id!==el.dataset.goalRemove);save();renderGoals();renderMovement()}}
if(el.dataset.libRemove){if(confirm('Убрать с полки?')){state.library=state.library.filter(x=>x.id!==el.dataset.libRemove);save();renderLibrary()}}
if(el.dataset.clutterRemove){state.clutter=state.clutter.filter(x=>x.id!==el.dataset.clutterRemove);save();renderClutter();renderMovement()}
});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.goalStatus){let x=state.goals.find(x=>x.id===el.dataset.goalStatus);if(x){x.status=el.value;save();renderMovement()}}if(el.dataset.libStatus){let x=state.library.find(x=>x.id===el.dataset.libStatus);if(x){x.status=el.value;save()}}if(el.dataset.clutterStatus){let x=state.clutter.find(x=>x.id===el.dataset.clutterStatus);if(x){x.decision=el.value;save();renderMovement()}}});
document.addEventListener('input',e=>{const el=e.target;if(el.dataset.seasonNote){state.seasonNotes??={};state.seasonNotes[el.dataset.seasonNote]=el.value;save()}});
$('menuAdd').addEventListener('click',()=>{const title=$('menuNewName').value.trim();if(!title)return toast('Напишите название');state.menuCustom.push({id:makeId(),title,group:$('menuNewGroup').value,minutes:45,detail:$('menuNewDesc').value.trim(),custom:true});$('menuNewName').value='';$('menuNewDesc').value='';save();renderMenu()});
$('eventAdd').addEventListener('click',()=>{const title=$('eventNewTitle').value.trim();if(!title)return toast('Напишите событие');state.events.push({id:makeId(),title,date:$('eventNewDate').value,detail:$('eventNewDetail').value.trim(),done:false});$('eventNewTitle').value='';$('eventNewDate').value='';$('eventNewDetail').value='';save();renderEvents();renderUrgent()});
$('goalAdd').addEventListener('click',()=>{const title=$('goalNewTitle').value.trim();if(!title)return toast('Напишите цель');state.goals.push({id:makeId(),title,horizon:$('goalNewHorizon').value,status:'В процессе'});$('goalNewTitle').value='';save();renderGoals()});
$('libAdd').addEventListener('click',()=>{const title=$('libNewTitle').value.trim();if(!title)return toast('Напишите название');state.library.push({id:makeId(),title,kind:$('libNewKind').value,tag:$('libNewTag').value,status:'Хочу',source:'Добавлено вами'});$('libNewTitle').value='';save();renderLibrary()});
$('clutterAdd').addEventListener('click',()=>{const name=$('clutterName').value.trim();if(!name)return toast('Напишите название места или вещи');state.clutter.push({id:makeId(),name,decision:$('clutterDecision').value});$('clutterName').value='';save();renderClutter();renderMovement()});


// --- Марлен v3: планы внутри всех десяти направлений. Данные живут в прежнем общем хранилище. ---
const AREA_ROUTE_SEED=window.MarlenCloud.seed('AREA_ROUTE_SEED',[])||[];
let expandedAreas=new Set([0]);
function areaRouteInit(){
 if(!state.areaRoutes || typeof state.areaRoutes!=='object')state.areaRoutes={};
 AREA_ROUTE_SEED.forEach((a,i)=>{
  const old=state.areaRoutes[i];
  if(!old || !Array.isArray(old.steps)){
    state.areaRoutes[i]={steps:a.steps.map((s,j)=>({id:'route-'+i+'-'+j,text:s[0],detail:s[1],done:false,custom:false}))};
  }else{
    const ids=new Set(old.steps.map(x=>x.id));
    a.steps.forEach((pair,j)=>{const id='route-'+i+'-'+j;if(!ids.has(id))old.steps.push({id,text:pair[0],detail:pair[1],done:false,custom:false})});
  }
 });
}
areaRouteInit();
function renderAreaRoadmaps(){
  const all=AREA.map((a,i)=>state.areaRoutes[i].steps);
  const done=all.flat().filter(x=>x.done).length, total=all.flat().length;
  $('areaTotals').innerHTML='<span class="area-total-text"><strong>'+done+'</strong> завершённых шагов из '+total+' · это история, не норматив</span>';
  $('areaCards').innerHTML=AREA.map((a,i)=>{
    const all=state.areaRoutes[i].steps,completed=all.filter(x=>x.done).length,percent=all.length?Math.round(100*completed/all.length):0;
    const status=a.status,cl=status==='Сохранить'||status==='Продолжать'||status==='Возобновить'?'keep':status==='Сократить'?'reduce':'change';
    const line=all.map((x,j)=>'<div class="step-entry"><div class="step-no">'+(j+1)+'</div><input class="step-check" type="checkbox" data-route-check="'+i+'" data-route-id="'+escape(x.id)+'" aria-label="Отметить шаг: '+escape(x.text)+'" '+(x.done?'checked':'')+'><div class="step-copy '+(x.done?'finished':'')+'"><div class="step-title">'+escape(x.text)+'</div>'+(x.detail?'<div class="step-note">'+escape(x.detail)+'</div>':'')+'<div class="route-actions"><button class="btn neutral small" data-route-week="'+i+'" data-route-id="'+escape(x.id)+'">В план недели</button></div></div>'+(x.custom?'<button class="step-remove" data-route-remove="'+i+'" data-route-id="'+escape(x.id)+'" title="Убрать свой шаг">×</button>':'')+'</div>').join('');
    const choice=AREA_ROUTE_SEED[i].choices.map((c,j)=>'<div class="choice-entry"><strong>'+escape(c[0])+'</strong><p>'+escape(c[1])+'</p><button class="btn ghost small" data-route-choice="'+i+'" data-route-choice-idx="'+j+'">Выбрать на неделю</button></div>').join('');
    return '<details class="area-route" data-route-open="'+i+'" '+(expandedAreas.has(i)?'open':'')+'><summary><div class="route-left"><div class="route-eyebrow">Направление '+(i+1)+' · '+escape(status)+'</div><div class="route-main">'+escape(a.name)+'</div><div class="route-desc">'+escape(a.description)+'</div></div><div class="route-count"><span class="route-progress-track"><span style="width:'+percent+'%"></span></span><span>'+completed+'/'+all.length+'</span><span class="route-chevron" aria-hidden="true">⌄</span></div></summary><div class="route-body"><div class="route-columns"><div><div class="route-section-label">Последовательность действий</div>'+line+'<div class="route-add"><input class="field" data-route-input="'+i+'" maxlength="150" placeholder="Добавить собственный шаг…"><button class="btn small" data-route-add="'+i+'">Добавить</button></div></div><aside class="route-side"><div class="route-section-label">Если хочется сделать что-то прямо сейчас</div><h4>Небольшое меню</h4>'+choice+'<div class="route-foot">Идеи не имеют срока. Выбирайте по желанию и силам.</div></aside></div></div></details>';
  }).join('');
}
// Persist accordion state before updating UI.
document.addEventListener('toggle',e=>{
 const el=e.target;if(!el.matches?.('details[data-route-open]'))return;
 const i=Number(el.dataset.routeOpen);if(el.open)expandedAreas.add(i);else expandedAreas.delete(i);
},true);
document.addEventListener('change',e=>{
 const el=e.target;if(!el.dataset.routeCheck)return;
 const i=Number(el.dataset.routeCheck),item=state.areaRoutes[i]?.steps.find(x=>x.id===el.dataset.routeId);
 if(!item)return; item.done=el.checked;save();renderAreaRoadmaps();
 // Completion of a step is recorded in the roadmap; it does not auto-create a journal fact.
});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-route-week],[data-route-choice],[data-route-add],[data-route-remove]');if(!el)return;
 if(el.dataset.routeWeek!==undefined){const i=Number(el.dataset.routeWeek),item=state.areaRoutes[i]?.steps.find(x=>x.id===el.dataset.routeId);if(item)addToWeek(item.text)}
 else if(el.dataset.routeChoice!==undefined){const i=Number(el.dataset.routeChoice),j=Number(el.dataset.routeChoiceIdx);const item=AREA_ROUTE_SEED[i]?.choices[j];if(item)addToWeek(item[0])}
 else if(el.dataset.routeAdd!==undefined){const i=Number(el.dataset.routeAdd),inp=document.querySelector('[data-route-input="'+i+'"]');const v=inp?.value.trim();if(!v)return toast('Напишите действие');state.areaRoutes[i].steps.push({id:makeId(),text:v,detail:'',done:false,custom:true});save();expandedAreas.add(i);renderAreaRoadmaps();toast('Добавлено в маршрут')}
 else if(el.dataset.routeRemove!==undefined){const i=Number(el.dataset.routeRemove);state.areaRoutes[i].steps=state.areaRoutes[i].steps.filter(x=>x.id!==el.dataset.routeId);save();expandedAreas.add(i);renderAreaRoadmaps()}
});
$('areaExpandAll').addEventListener('click',()=>{expandedAreas=new Set(AREA.map((_,i)=>i));renderAreaRoadmaps()});
$('areaCollapseAll').addEventListener('click',()=>{expandedAreas=new Set();renderAreaRoadmaps()});
// When importing a v1/v2 backup, hydrate the new route catalog, retaining existing steps.
const oldHydrateExtra=hydrateExtra;
hydrateExtra=function(){oldHydrateExtra();areaRouteInit()};
// Important: old hydrateExtra called earlier, and areaRouteInit above initializes this live state.

// Verified human-authored update 03.12.2026: no speculation about completed contacts, meetings or transfers.
function seedHandoff20261203(){}
const hydrationBeforeHandoff=hydrateExtra;
hydrateExtra=function(){hydrationBeforeHandoff();seedHandoff20261203()};
seedHandoff20261203();


// MARLEN CONCEPT v3 · Incremental extension. Keep STORAGE and all legacy state keys intact.
const COMMITMENT_SEED=window.MarlenCloud.seed('COMMITMENT_SEED',[]);
const DELEGATED_SEED=window.MarlenCloud.seed('DELEGATED_SEED',[]);
const FINANCE_SEED=window.MarlenCloud.seed('FINANCE_SEED',[]);
const SAFETY_SEED=window.MarlenCloud.seed('SAFETY_SEED',[]);
const DELEGATED_STATUS={idea:'Кандидат',assigned:'Поручено',working:'Работа подтверждена',result:'Результат получен',decision:'Нужно решение'};
if(!Array.isArray(state.commitments))state.commitments=COMMITMENT_SEED.map(x=>({...x}));
if(!Array.isArray(state.delegated))state.delegated=DELEGATED_SEED.map(x=>({...x}));
if(!Array.isArray(state.privateFinance))state.privateFinance=FINANCE_SEED.map(x=>({...x}));
if(!Array.isArray(state.privateSafety))state.privateSafety=SAFETY_SEED.map(x=>({...x}));
if(!Array.isArray(state.inbox))state.inbox=[];
if(!Array.isArray(state.wardrobe))state.wardrobe=[];
if(!state.seasonBoards||typeof state.seasonBoards!=='object')state.seasonBoards={};
if(!state.menuMeta||typeof state.menuMeta!=='object')state.menuMeta={};
const CATEGORIES={low:'Мало сил',medium:'Средние силы',high:'Нужны силы',free:'Без затрат',small:'Небольшие траты',purchase:'Нужна покупка',yes:'Можно начать сейчас',no:'Нужна подготовка'};
function ruDay(d){return d?parseDate(d).toLocaleDateString('ru-RU',{day:'numeric',month:'long'}):'Без точной даты'}
function renderHomeConcept(){
 const today=iso(new Date()); const upcoming=state.commitments.filter(x=>x.status==='open'&&(!x.date||x.date>=today)).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')).slice(0,4);
 $('homeObligations').innerHTML=upcoming.length?upcoming.map(x=>'<div class="home-row"><div class="home-body"><div class="minor">'+escape(x.group)+' · '+(x.date?escape(ruDay(x.date)):'Согласовать следующий шаг')+'</div><div class="home-title">'+escape(x.title)+'</div><div class="tiny">'+escape(x.note||'')+'</div></div></div>').join(''):'<p class="memo-empty">Срочных обязательств здесь нет.</p>';
 const options=allMenu().filter(x=>x.group==='Творчество'||x.group==='Сезонное'||x.group==='Чтение').slice(0,3);
 $('homeChoices').innerHTML=options.map(x=>'<div class="home-row optional"><div class="home-body"><div class="minor">'+escape(x.group)+' · '+escape(x.minutes||'')+' минут примерно</div><div class="home-title">'+escape(x.title)+'</div></div><button class="btn neutral small" data-home-choice="'+escape(x.id)+'">Выбрать</button></div>').join('');
 const active=state.delegated.filter(x=>x.status!=='result').slice(0,3);
 $('homeDelegated').innerHTML=active.length?active.map(x=>'<div class="home-row delegated"><div class="home-body"><div class="minor">'+escape(x.who)+' · '+escape(DELEGATED_STATUS[x.status]||'Неизвестно')+'</div><div class="home-title">'+escape(x.title)+'</div></div></div>').join(''):'<p class="memo-empty">Открытых поручений нет.</p>';
 const notes=allNotes().slice(0,2);$('homeRecent').innerHTML=notes.length?notes.map(x=>'<div class="note-mini"><small>'+escape(x.area)+' · '+escape(x.date||x.week)+'</small><p>'+escape(x.text)+'</p></div>').join(''):'<p class="memo-empty">Пока без новых записей.</p>';
}
function renderCommitments(){
 const items=state.commitments.slice().sort((a,b)=>(a.status==='done')-(b.status==='done')||(a.date||'9999').localeCompare(b.date||'9999'));
 $('commitmentCards').innerHTML=items.length?items.map(x=>'<div class="home-row '+(x.status==='done'?'done-item':'')+'"><div class="home-body"><div class="minor">'+escape(x.group)+' · '+(x.date?escape(ruDay(x.date)):'Без назначенного срока')+'</div><div class="home-title">'+escape(x.title)+'</div><div class="note-mini">'+escape(x.note||'')+'</div></div><button class="btn neutral small" data-commit-toggle="'+escape(x.id)+'">'+(x.status==='done'?'Вернуть':'Выполнено')+'</button><button class="mini-del" data-commit-remove="'+escape(x.id)+'" aria-label="Убрать">×</button></div>').join(''):'<p class="memo-empty">Пока пусто.</p>';
}
function renderDelegated(){
 $('delegatedCards').innerHTML=state.delegated.map(x=>'<div class="panel"><div class="eyebrow">'+escape(x.who)+'</div><h3>'+escape(x.title)+'</h3><p class="note-mini">'+escape(x.note||'')+'</p><div class="rowbuttons"><select class="field status-select" data-delegated-status="'+escape(x.id)+'">'+Object.entries(DELEGATED_STATUS).map(([val,label])=>'<option value="'+val+'" '+(x.status===val?'selected':'')+'>'+label+'</option>').join('')+'</select><button class="mini-del" data-delegated-remove="'+escape(x.id)+'">Убрать</button></div></div>').join('');
}
function renderPrivate(){
 $('privateFinances').innerHTML=state.privateFinance.map(x=>'<div class="secure-bullet"><strong>'+escape(x.title)+' · '+escape(x.amount)+'</strong><small>'+escape(x.date?ruDay(x.date):'Дата уточняется')+' · '+escape(x.note||'')+'</small></div>').join('');
 $('privateSafety').innerHTML=state.privateSafety.map(x=>'<div class="secure-bullet"><strong>'+escape(x.title)+'</strong><small>'+escape(x.note||'')+'</small></div>').join('');
}
function renderWardrobe(){
 $('wardrobeCards').innerHTML=state.wardrobe.length?state.wardrobe.map(x=>'<article class="wardrobe-tile">'+(x.photo?'<img src="'+escape(mediaSrc(x.photo))+'" alt="'+escape(x.title)+'">':'<div style="aspect-ratio:4/5;background:#ddd1c0;display:grid;place-items:center;font:32px Georgia,serif;color:#857456">✦</div>')+'<div class="wardrobe-body"><small>'+escape(x.kind)+' · '+escape(x.status)+'</small><h3>'+escape(x.title)+'</h3><p class="note-mini">'+escape(x.note||'')+'</p>'+(x.season?'<small>Сезон: '+escape(SEASONS.find(s=>s.from===x.season)?.name||x.season)+'</small>':'')+'<div class="rowbuttons"><button class="btn small neutral" data-wardrobe-week="'+escape(x.id)+'">В план</button><button class="mini-del" data-wardrobe-remove="'+escape(x.id)+'">Удалить</button></div></div></article>').join(''):'<div class="wardrobe-empty">Первая фотография ещё впереди. Начните с одной реальной вещи.</div>';
}
function renderInbox(){
 $('inboxCards').innerHTML=state.inbox.length?state.inbox.slice().reverse().map(x=>'<div class="panel"><div class="eyebrow">'+escape(x.date)+'</div><p>'+escape(x.text)+'</p><div class="rowbuttons"><button class="btn neutral small" data-inbox-menu="'+escape(x.id)+'">В меню</button><button class="btn neutral small" data-inbox-commit="'+escape(x.id)+'">В обязательства</button><button class="mini-del" data-inbox-remove="'+escape(x.id)+'">Удалить</button></div></div>').join(''):'<p class="memo-empty">Мыслей пока нет. Их не нужно придумывать специально.</p>';
}
function ensureConceptState(){
 if(!Array.isArray(state.commitments))state.commitments=COMMITMENT_SEED.map(x=>({...x}));
 if(!Array.isArray(state.delegated))state.delegated=DELEGATED_SEED.map(x=>({...x}));
 if(!Array.isArray(state.privateFinance))state.privateFinance=FINANCE_SEED.map(x=>({...x}));
 if(!Array.isArray(state.privateSafety))state.privateSafety=SAFETY_SEED.map(x=>({...x}));
 if(!Array.isArray(state.inbox))state.inbox=[];
 if(!Array.isArray(state.wardrobe))state.wardrobe=[];
 if(!state.seasonBoards||typeof state.seasonBoards!=='object')state.seasonBoards={};
 if(!state.menuMeta||typeof state.menuMeta!=='object')state.menuMeta={};
}
// Importing an older v1/v2 backup must rehydrate *new* sections without deleting original records.
const hydrateBeforeConcept=hydrateExtra;
hydrateExtra=function(){hydrateBeforeConcept();ensureConceptState()};
function renderNewConcept(){renderHomeConcept();renderCommitments();renderDelegated();renderPrivate();renderWardrobe();renderInbox()}
const originalRenderApp=render;
render=function(){originalRenderApp();renderNewConcept()};
// Revise events urgent widget: history remains in event archive, only future confirmed dates are urgent.
renderUrgent=function(){const today=iso(new Date());const list=state.events.filter(e=>!e.done&&e.date&&e.date>=today&&!/Начало сезона/.test(e.title)).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4);$('urgentList').innerHTML=list.map(e=>'<div class="note-row"><div>'+escape(e.date)+' · '+escape(e.title)+'</div></div>').join('')};
// Smart activity filters + optional editing of conditions; retains original seed and custom records.
renderMenu=function(){
 const groups=['Все',...new Set(allMenu().map(x=>x.group))];$('menuFilters').innerHTML=groups.map(g=>'<button class="chip '+(menuFilter===g?'on':'')+'" data-menu-filter="'+escape(g)+'">'+escape(g)+'</button>').join('');
 let items=allMenu().filter(x=>menuFilter==='Все'||x.group===menuFilter);
 const t=Number($('menuTimeFilter').value||0),energy=$('menuEnergyFilter').value,budget=$('menuBudgetFilter').value,ready=$('menuReadyFilter').value;
 items=items.filter(x=>{const m=state.menuMeta[x.id]||{};return (!t||Number(m.minutes||x.minutes)<=t)&&(!energy||m.energy===energy)&&(!budget||m.budget===budget)&&(!ready||m.ready===ready)});
 $('menuCards').innerHTML=items.length?items.map(x=>{const m=state.menuMeta[x.id]||{};return '<article class="menu-card"><span class="minor">'+escape(x.group)+' · '+escape(m.minutes||x.minutes)+' мин. примерно</span><h3>'+escape(x.title)+'</h3><p>'+escape(x.detail||'')+'</p><div class="conditions">'+[m.energy&&CATEGORIES[m.energy],m.budget&&CATEGORIES[m.budget],m.ready&&CATEGORIES[m.ready],m.cost&&('≈ '+m.cost+' ₽')].filter(Boolean).map(escape).join(' · ')+'</div><div class="actions"><button class="btn" data-menu-plan="'+escape(x.id)+'">Взять на неделю</button><button class="btn ghost" data-menu-done="'+escape(x.id)+'">Сделала</button>'+(x.custom?'<button class="mini-del" data-menu-remove="'+escape(x.id)+'">×</button>':'')+'</div><details class="menu-settings"><summary>Условия и готовность</summary><div class="formgrid"><label>Минуты<input class="field" type="number" min="5" max="999" data-menu-meta="minutes" data-menu-id="'+escape(x.id)+'" value="'+escape(m.minutes||x.minutes)+'"></label><label>Силы<select class="field" data-menu-meta="energy" data-menu-id="'+escape(x.id)+'">'+[['','Пока не указано'],['low','Мало сил'],['medium','Средние'],['high','Много сил']].map(([v,l])=>'<option value="'+v+'" '+(m.energy===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Расходы<select class="field" data-menu-meta="budget" data-menu-id="'+escape(x.id)+'">'+[['','Пока не указано'],['free','Без затрат'],['small','Небольшие'],['purchase','Нужна покупка']].map(([v,l])=>'<option value="'+v+'" '+(m.budget===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Готовность<select class="field" data-menu-meta="ready" data-menu-id="'+escape(x.id)+'">'+[['','Не указано'],['yes','Можно сейчас'],['no','Подготовить материалы']].map(([v,l])=>'<option value="'+v+'" '+(m.ready===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Примерный бюджет, ₽<input class="field" data-menu-meta="cost" data-menu-id="'+escape(x.id)+'" inputmode="numeric" placeholder="не обязательно" value="'+escape(m.cost||'')+'"></label><label>Ссылка / материалы<input class="field" data-menu-meta="link" data-menu-id="'+escape(x.id)+'" placeholder="https://…" value="'+escape(m.link||'')+'"></label></div>'+(m.link&&/^https:\/\//.test(m.link)?'<a href="'+escape(m.link)+'" target="_blank" rel="noopener noreferrer">Открыть материалы</a>':'')+'</details></article>'}).join(''):'<p class="memo-empty">Нет занятий с указанными условиями. Уберите фильтр или дополните карточку.</p>';
};
renderLibrary=function(){
 const filters=['Все','Книга','Фильм','Сериал','Альбом','Выставка','Место','Марлен'];$('libraryFilters').innerHTML=filters.map(f=>'<button class="chip '+(libFilter===f?'on':'')+'" data-lib-filter="'+escape(f)+'">'+escape(f)+'</button>').join('');
 let items=state.library.filter(x=>libFilter==='Все'||(libFilter==='Марлен'?x.tag==='Марлен':x.kind===libFilter));
 $('libraryList').innerHTML=items.length?items.map(x=>'<div class="item-card"><div class="shelf-head"><div><div class="target-range">'+escape(x.kind)+' · '+escape(x.tag)+'</div><h3>'+escape(x.title)+'</h3><div class="muted">'+escape(x.source||'Добавлено вами')+'</div></div><div class="rowbuttons"><select class="select" data-lib-status="'+escape(x.id)+'">'+['Хочу','Начато','Завершено','Любимое'].map(t=>'<option '+(x.status===t?'selected':'')+'>'+t+'</option>').join('')+'</select><button class="mini-del" data-lib-remove="'+escape(x.id)+'">×</button></div></div></div>').join(''):'<p class="memo-empty">Пока здесь пусто. Выбирайте по интересу, а не по долгу.</p>';
};
// Seasons: notes preserved. Galleries accept photos and links; source data stays exportable with old JSON backup mechanism.
const SEASON_ARCHIVE=window.MarlenCloud.seed('SEASON_ARCHIVE',{});
const previousEnhanceSeasons=enhanceSeasons;
enhanceSeasons=function(){previousEnhanceSeasons();const els=$('seasonsList').querySelectorAll('.timeitem');els.forEach((el,i)=>{const season=SEASONS[i];if(!season)return;const gallery=state.seasonBoards[season.from]||[];let section=document.createElement('div');section.className='season-visual';const fromArchive=SEASON_ARCHIVE[season.from];const archiveIntro=fromArchive?'<details class="season-archive"><summary>Открыть альманах · идеи для себя и друзей</summary><div class="archive-columns"><div class="archive-piece"><div class="eyebrow">Личный сезон</div><p>'+escape(fromArchive.personal)+'</p></div><div class="archive-piece"><div class="eyebrow">Для друзей</div><p>'+escape(fromArchive.friends||'Сценарии можно дополнить позже.')+'</p></div></div></details>':'';section.innerHTML=archiveIntro+'<div class="eyebrow">Мудборд · настроение · идеи</div><div class="gallery-grid">'+gallery.map(x=>'<figure class="gallery-figure"><img loading="lazy" src="'+escape(mediaSrc(x.src))+'" alt="'+escape(x.caption||season.name)+'"><button class="remove-img" data-season-img-remove="'+escape(x.id)+'" data-season-key="'+escape(season.from)+'" aria-label="Удалить фото">×</button><figcaption>'+escape(x.caption||'Без подписи')+'</figcaption></figure>').join('')+'</div><div class="image-controls"><label>Добавить фото<input type="file" accept="image/*" data-season-upload="'+escape(season.from)+'"></label><button type="button" data-season-link="'+escape(season.from)+'">Добавить ссылку</button></div><p class="season-board-note">Ваши новые фотографии сохраняются в защищённом облаке. Старые изображения из отдельного архива «Сезоны» можно добавить самостоятельно.</p>';el.appendChild(section)})};
function acceptableImageUrl(url){return String(url).startsWith('storage:') || /^(https:\/\/[^\s]+|data:image\/(jpeg|png|webp|gif);base64,[a-z0-9+/=]+)$/i.test(url)}
function storeImage(key,src,caption){if(!acceptableImageUrl(src))return toast('Нужна ссылка https:// или файл изображения');const arr=state.seasonBoards[key]??=[];arr.push({id:makeId(),src,caption:caption.slice(0,160)});if(JSON.stringify(state).length>4100000){arr.pop();return toast('Память браузера почти заполнена. Сохраните резервную копию и используйте меньше фото.')}save();renderSeason();enhanceSeasons();toast('Добавлено в сезон')}
async function fileToPhoto(file){return window.MarlenCloud.uploadImage(file)}
let wardrobePhoto='';
$('wardrobeSeason').innerHTML='<option value="">Без привязки к сезону</option>'+SEASONS.map(x=>'<option value="'+escape(x.from)+'">'+escape(x.name)+'</option>').join('');
$('wardrobePhoto').addEventListener('change',async e=>{try{wardrobePhoto=await fileToPhoto(e.target.files[0]);$('wardrobePhotoStatus').textContent='Фотография готова'}catch(err){wardrobePhoto='';toast(err.message)} });
$('wardrobeAdd').addEventListener('click',()=>{const t=$('wardrobeTitle').value.trim();if(!t)return toast('Напишите название');const next={id:makeId(),title:t,kind:$('wardrobeKind').value,status:$('wardrobeStatus').value,season:$('wardrobeSeason').value,note:$('wardrobeNote').value.trim(),photo:wardrobePhoto};state.wardrobe.push(next);if(JSON.stringify(state).length>4100000){state.wardrobe.pop();return toast('Место для фотографий заканчивается. Сохраните резервную копию.')}save();$('wardrobeTitle').value='';$('wardrobeNote').value='';$('wardrobePhoto').value='';wardrobePhoto='';$('wardrobePhotoStatus').textContent='Фото необязательно';renderWardrobe();toast('Добавлено к Люсьену')});
$('quickThoughtAdd').addEventListener('click',()=>{const el=$('quickThought'),t=el.value.trim();if(!t)return toast('Напишите мысль');state.inbox.push({id:makeId(),date:iso(new Date()),text:t});el.value='';save();renderInbox();toast('Мысль сохранена без обязательства')});
$('commitAdd').addEventListener('click',()=>{const t=$('commitTitle').value.trim();if(!t)return toast('Напишите обязательство');state.commitments.push({id:makeId(),title:t,date:$('commitDate').value,group:$('commitGroup').value,note:$('commitNote').value.trim(),status:'open',confirmed:true});$('commitTitle').value='';$('commitDate').value='';$('commitNote').value='';save();renderCommitments();renderHomeConcept()});
$('delegatedAdd').addEventListener('click',()=>{const t=$('delegatedTitle').value.trim(),who=$('delegatedWho').value.trim();if(!t||!who)return toast('Нужны поручение и исполнитель');state.delegated.push({id:makeId(),title:t,who,note:'Добавлено вручную; не означает, что сообщение исполнителю отправлено.',status:$('delegatedStatus').value});$('delegatedTitle').value='';$('delegatedWho').value='';save();renderDelegated();renderHomeConcept()});
for(const id of ['menuTimeFilter','menuEnergyFilter','menuBudgetFilter','menuReadyFilter'])$(id).addEventListener('change',renderMenu);
document.addEventListener('change',async e=>{
 const el=e.target;
 if(el.dataset.seasonUpload){const key=el.dataset.seasonUpload;try{const src=await fileToPhoto(el.files[0]);const caption=prompt('Подпись или идея для коллажа (необязательно)')||'';storeImage(key,src,caption)}catch(err){toast(err.message)}el.value='';}
 if(el.dataset.menuMeta){const id=el.dataset.menuId;state.menuMeta[id]??={};state.menuMeta[id][el.dataset.menuMeta]=el.value;save();}
 if(el.dataset.delegatedStatus){const x=state.delegated.find(x=>x.id===el.dataset.delegatedStatus);if(x){x.status=el.value;save();renderHomeConcept()}}
});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-home-choice],[data-commit-toggle],[data-commit-remove],[data-delegated-remove],[data-wardrobe-remove],[data-wardrobe-week],[data-inbox-menu],[data-inbox-commit],[data-inbox-remove],[data-season-link],[data-season-img-remove]');if(!el)return;
 if(el.dataset.homeChoice){const x=allMenu().find(x=>x.id===el.dataset.homeChoice);if(x)addToWeek(x.title)}
 if(el.dataset.commitToggle){const x=state.commitments.find(x=>x.id===el.dataset.commitToggle);if(x){x.status=x.status==='done'?'open':'done';save();renderNewConcept()}}
 if(el.dataset.commitRemove){if(!confirm('Удалить обязательство?'))return;state.commitments=state.commitments.filter(x=>x.id!==el.dataset.commitRemove);save();renderNewConcept()}
 if(el.dataset.delegatedRemove){if(!confirm('Убрать поручение из пульта?'))return;state.delegated=state.delegated.filter(x=>x.id!==el.dataset.delegatedRemove);save();renderNewConcept()}
 if(el.dataset.wardrobeRemove){if(!confirm('Удалить вещь/образ?'))return;state.wardrobe=state.wardrobe.filter(x=>x.id!==el.dataset.wardrobeRemove);save();renderWardrobe()}
 if(el.dataset.wardrobeWeek){const x=state.wardrobe.find(x=>x.id===el.dataset.wardrobeWeek);if(x)addToWeek('Люсьен: '+x.title)}
 if(el.dataset.inboxMenu){const x=state.inbox.find(x=>x.id===el.dataset.inboxMenu);if(x){state.menuCustom.push({id:makeId(),title:x.text.slice(0,140),group:'Своё',minutes:30,detail:'Перенесено из входящих.',custom:true});state.inbox=state.inbox.filter(a=>a.id!==x.id);save();renderInbox();renderMenu()}}
 if(el.dataset.inboxCommit){const x=state.inbox.find(x=>x.id===el.dataset.inboxCommit);if(x){state.commitments.push({id:makeId(),title:x.text.slice(0,170),group:'Личное',date:'',note:'Добавлено из входящих вручную. Дату ещё нужно определить.',status:'open'});state.inbox=state.inbox.filter(a=>a.id!==x.id);save();renderInbox();renderCommitments();renderHomeConcept()}}
 if(el.dataset.inboxRemove){state.inbox=state.inbox.filter(x=>x.id!==el.dataset.inboxRemove);save();renderInbox()}
 if(el.dataset.seasonLink){const url=(prompt('Ссылка на изображение (https://)')||'').trim();if(!url)return;const caption=prompt('Подпись или идея (необязательно)')||'';storeImage(el.dataset.seasonLink,url,caption)}
 if(el.dataset.seasonImgRemove){const k=el.dataset.seasonKey;state.seasonBoards[k]=(state.seasonBoards[k]||[]).filter(x=>x.id!==el.dataset.seasonImgRemove);save();renderSeason();enhanceSeasons()}
});

$('today').textContent=new Date().toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',weekday:'long',day:'numeric',month:'long',year:'numeric'});

window.MarlenSeasonBridge = Object.freeze({
  getState: () => state,
  save,
  seasons: SEASONS,
  archive: SEASON_ARCHIVE,
  mediaURL: mediaSrc,
  uploadImage: fileToPhoto,
  toast,
  show
});
save();render();
})();