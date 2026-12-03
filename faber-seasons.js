/* Faber workspace and private Midjourney prompt library for Marlen. */
(() => {
  'use strict';
  const B = window.MarlenSeasonBridge;
  if (!B || document.getElementById('view-faber')) return;
  const state = B.getState(), el = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const f = state.faber && typeof state.faber === 'object' ? state.faber : {};
  const tabs = [
    ['Все запасы','Наличие, места хранения, что проверить'],
    ['Проекты и идеи','Задумки, материалы и следующий шаг'],
    ['Покупки','Недостающее после проверки запасов'],
    ['Технологии','Материалы, инструменты, безопасность'],
    ['Что можно сделать','Меню творческих возможностей'],
    ['Виды творчества','Направления мастерской'],
    ['БАЗА','Базовые материалы и инструменты'],
    ['Справочник','Категории и обозначения']
  ];
  const nav = document.querySelector('nav.nav [data-view="wardrobe"]');
  if (nav) {
    const tab=document.createElement('button');
    tab.type='button';tab.dataset.view='faber';tab.role='tab';
    tab.setAttribute('aria-selected','false');tab.textContent='Фабер';nav.after(tab);
  }
  const view=document.createElement('section');view.id='view-faber';view.className='view';
  view.innerHTML='<div class="eyebrow">Мастерская · материалы · технологии</div><h2>Фабер</h2><p class="pult-intro">Фабер ведёт всё рукоделие: запасы, инструменты, творческие проекты, покупки, технологии и хранение. Записи остаются в существующей Google-таблице, а Марлен служит входом в неё.</p>'+
  '<div class="fb-intro"><div class="eyebrow">Тёмное золото · 1–20 декабря</div><h3>Предзимняя мастерская</h3><p>Венки, сургуч и печати, бархатные мухоморы, открытки и подарочная упаковка. Идеи сезона, не обязательные задачи.</p><button type="button" class="btn small" data-goto="seasons">Открыть сезон</button></div>'+
  '<div class="fb-grid" id="fb-grid"></div><p class="hint">Основной реестр единственный. Количество материалов и состояние проектов здесь не дублируются.</p>';
  document.querySelector('main')?.appendChild(view);
  const src=String(f.sheetUrl||'');
  const sourceOK=/^https:\/\/docs\.google\.com\/spreadsheets\/d\/[a-zA-Z0-9_-]+\/edit/.test(src);
  el('fb-grid').innerHTML=tabs.map((tab,i)=>{
    const gid=f.sheetIds?.[tab[0]];
    const link=sourceOK&&Number.isInteger(gid)?src.split('#')[0]+'#gid='+gid:'';
    return '<div class="fb-tile"><div class="fb-number">0'+(i+1)+'</div><h3>'+esc(tab[0])+'</h3><p>'+esc(tab[1])+'</p>'+(link?'<a href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">Открыть в Google Sheets</a>':'<span>Реестр пока не подключён</span>')+'</div>';
  }).join('');
  const more=el('view-more');
  if(more){
    const tile=document.createElement('button');tile.type='button';tile.className='hub-tile';tile.dataset.goto='faber';
    tile.innerHTML='Фабер <span>Материалы, проекты, покупки и технологии</span>';
    (more.querySelector('.hub-grid')||more).appendChild(tile);
  }
  const house=el('view-things');
  if(house&&!house.querySelector('.fb-household')){
    const p=document.createElement('div');p.className='panel fb-household';
    p.innerHTML='<h3>Где живут бытовые дела</h3><p>Текущие домашние дела ведём в «Неделе», вещи и места хранения здесь, в «Доме и вещах». Дела с датой относятся к «Событиям», новые мысли сначала к «Входящим».</p><div class="fb-actions"><button class="btn small" data-goto="week">Неделя</button><button class="btn ghost small" data-goto="plans">События</button><button class="btn ghost small" data-goto="inbox">Входящие</button></div>';
    (house.querySelector('.pult-intro')||house).after(p);
  }
  const seasons=el('view-seasons');
  if(seasons&&!el('fb-prompt-box')){
    const box=document.createElement('div');box.className='panel fb-prompt-box';box.id='fb-prompt-box';
    box.innerHTML='<details><summary>Промты Midjourney · личные и дружеские карточки всех 21 сезонов</summary><p class="hint">По два отдельных вертикальных изображения на сезон. Русские названия и даты добавляем позже в редакторе, не просим Midjourney рисовать надписи.</p>'+
    '<div class="fb-actions"><label>Сезон<select class="select" id="fb-prompt-season"></select></label><label>Карточка<select class="select" id="fb-prompt-type"><option value="personal">Личная</option><option value="friends">Для друзей</option></select></label></div>'+
    '<textarea class="field" rows="9" id="fb-prompt-text" aria-label="Промт Midjourney"></textarea><div class="fb-actions"><button class="btn small" id="fb-prompt-copy">Копировать</button><button class="btn ghost small" id="fb-prompt-save">Сохранить правку</button><span class="hint" id="fb-prompt-status"></span></div></details>';
    seasons.insertBefore(box,el('seasonsList'));
    const select=el('fb-prompt-season'),kind=el('fb-prompt-type'),area=el('fb-prompt-text'),status=el('fb-prompt-status');
    select.innerHTML=B.seasons.map(s=>'<option value="'+esc(s.from)+'">'+esc(s.name)+'</option>').join('');
    const day=new Date().toISOString().slice(0,10),current=B.seasons.find(s=>day>=s.from&&day<=s.to);
    select.value=current?.from||'2026-12-01';
    const prompts=()=>state.seasonPrompts||{};
    const fill=()=>{area.value=prompts()[select.value]?.[kind.value]||'';status.textContent=area.value?'':'Промт ещё не загружен';};
    select.addEventListener('change',fill);kind.addEventListener('change',fill);
    el('fb-prompt-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(area.value);status.textContent='Скопировано';}catch{area.focus();area.select();status.textContent='Выделено для копирования';}});
    el('fb-prompt-save').addEventListener('click',()=>{state.seasonPrompts??={};state.seasonPrompts[select.value]??={};state.seasonPrompts[select.value][kind.value]=area.value.trim();B.save();status.textContent='Правка передана на сохранение';});
    fill();
  }
})();