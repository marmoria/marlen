/* Марлен / Тёмное золото. 1–20 декабря 2026. Private notes live in Supabase. */
(() => {
  'use strict';
  const B = window.MarlenSeasonBridge;
  const list = document.getElementById('seasonsList');
  if (!B || !list || document.getElementById('dg-focus')) return;
  const KEY = '2026-12-01';
  const season = B.seasons.find(s => s.from === KEY);
  if (!season) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const COLORS = [['#66696d','Графит'],['#858c96','Зимнее небо'],['#536b62','Хвоя'],['#743f52','Амариллисы'],['#ad916a','Старое золото']];
  const OPTIONS = [
    {id:'home',symbol:'⌂',title:'Дом',sub:'Первый зимний свет',ideas:['Разложить ветви и хвою в вазах','Добавить амариллисы или мох','Включить первые гирлянды, не наряжая ёлку']},
    {id:'faber',symbol:'✂',title:'Мастерская Фабера',sub:'Материалы, запасы, технологии',ideas:['Сделать зимний венок','Заняться поталью и сургучом','Собрать упаковку для подарков и открытки']},
    {id:'kitchen',symbol:'♨',title:'Кухня',sub:'Имбирь, пряности, тесто',ideas:['Испечь имбирные пряники','Приготовить зимний кекс или штоллен','Придумать напиток для вечера с друзьями']},
    {id:'city',symbol:'⌘',title:'Петербург',sub:'Тёмные улицы, светлые окна',ideas:['Найти зимнюю выставку','Пройтись по вечернему Петербургу','Заглянуть в любимую кофейню после прогулки']},
    {id:'style',symbol:'◇',title:'Стиль Люсьена',sub:'Тёплые фактуры и спокойные цвета',ideas:['Собрать образ из шерсти и кашемира','Добавить бордовый или золотой акцент','Проверить, что уже есть в гардеробе']},
    {id:'friends',symbol:'✧',title:'С друзьями',sub:'Встречи на протяжении всего сезона',ideas:['Мастерская пряников и зимних венков','Вечер упаковки подарков и открыток','Вместе сходить на выставку или прогулку']}
  ];
  const FRIENDS_TEXT = 'ТЁМНОЕ ЗОЛОТО · ПРЕДЗИМЬЕ · 1–20 ДЕКАБРЯ\n\nСерое зимнее небо, хвоя, немного бордо и приглушённого золота.\n\nВарианты встреч:\n• Мастерская имбирных пряников и зимних венков\n• Вечер открыток, сургуча и упаковки подарков\n• Выставка и прогулка по вечернему Петербургу\n• Домашняя мастерская зимнего декора с тёплыми напитками\n\nЭто меню идей на весь период, а не приглашение на назначенную дату.';
  let active = 'atmosphere';
  const root = document.createElement('section');
  root.id = 'dg-focus';
  root.setAttribute('aria-label','Живой сезон: Тёмное золото');
  list.before(root);
  const archive = document.createElement('details');
  archive.id = 'dg-archive';
  archive.innerHTML = '<summary>Годовой круг · все 21 сезона</summary>';
  list.before(archive);
  archive.append(list);
  function data(){
    const s = B.getState();
    if (!s.seasonLiving || typeof s.seasonLiving !== 'object' || Array.isArray(s.seasonLiving)) s.seasonLiving = {};
    if (!s.seasonLiving[KEY]) s.seasonLiving[KEY] = {wanted:[],entries:[]};
    const value = s.seasonLiving[KEY];
    if (!Array.isArray(value.wanted)) value.wanted = [];
    if (!Array.isArray(value.entries)) value.entries = [];
    return value;
  }
  const art = `<svg role="img" aria-label="Коллаж: графитовое зимнее небо, хвоя, бордовые цветы и золото" viewBox="0 0 500 415" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="dgSky" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#56636a"/><stop offset=".58" stop-color="#333e43"/><stop offset="1" stop-color="#6a6760"/></linearGradient><radialGradient id="dgMoon"><stop stop-color="#cdbb8a"/><stop offset=".75" stop-color="#b29563"/><stop offset="1" stop-color="#84724e"/></radialGradient><filter id="dgGrain"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="12" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".085"/></feComponentTransfer></filter></defs>
    <rect width="500" height="415" fill="url(#dgSky)"/><rect width="500" height="415" filter="url(#dgGrain)" opacity=".32"/>
    <path d="M25 72 L217 -19 L338 -6 L73 161 Z" fill="#aaa39a" opacity=".16"/><path d="M292 367 L477 206 L548 323 L405 446 Z" fill="#c9bba5" opacity=".12"/>
    <circle cx="355" cy="138" r="85" fill="url(#dgMoon)" opacity=".9"/><circle cx="355" cy="138" r="91" fill="none" stroke="#e6d9b0" stroke-width="1" opacity=".35"/>
    <g transform="translate(38 14) rotate(-22)"><path d="M28 0 Q55 183 72 435" fill="none" stroke="#1d2c29" stroke-width="6"/>
    ${Array.from({length:17},(_,i)=>{const y=i*23;const x=30+i*2.2;return `<path d="M${x} ${y} l${-49+(i%3)*5} ${14+(i%4)*4} M${x} ${y} l${49-(i%3)*5} ${12+(i%4)*6}" fill="none" stroke="${i%3===0?'#72847b':'#475f55'}" stroke-width="${i%4===0?3:2}" stroke-linecap="round"/>`;}).join('')}
    </g><g transform="translate(424 244) rotate(17)"><path d="M0 0 Q-13 77 -24 179" fill="none" stroke="#26352e" stroke-width="4"/>
    ${Array.from({length:9},(_,i)=>`<path d="M${-i*2} ${i*18} l-31 ${12+i%4} M${-i*2} ${i*18} l29 ${13+i%3}" stroke="#51695a" stroke-width="2" fill="none"/>`).join('')}</g>
    <g transform="translate(292 302)"><path d="M0 0 Q-40 -45 -35 -88 Q-2 -84 0 0" fill="#7d3c50"/><path d="M0 0 Q-3 -79 28 -103 Q47 -66 0 0" fill="#9a5261"/><path d="M0 0 Q50 -42 84 -25 Q67 5 0 0" fill="#753c51"/><path d="M0 0 Q-62 4 -78 38 Q-29 52 0 0" fill="#854458"/><path d="M0 0 Q12 34 44 43 Q61 21 0 0" fill="#af6971"/><circle r="12" fill="#c4a267"/><circle r="3" fill="#584533"/><path d="M0 12 Q17 70 11 111" fill="none" stroke="#5d6b58" stroke-width="6"/></g>
    <g fill="#bba275" opacity=".8"><circle cx="127" cy="288" r="2"/><circle cx="148" cy="326" r="3"/><circle cx="449" cy="33" r="2"/><circle cx="412" cy="113" r="3"/><circle cx="93" cy="382" r="2"/></g>
    <path d="M40 378 Q247 357 465 377" stroke="#e2d2b7" stroke-width="1" fill="none" opacity=".35"/></svg>`;
  function palette(){return COLORS.map(([color,name])=>`<span class="dg-color"><b style="background:${color}"></b>${esc(name)}</span>`).join('');}
  function menuHTML(){
    const wanted = new Set(data().wanted);
    return `<div class="dg-section-head"><div><h3>Меню сезона</h3><p>Выбрать можно что угодно. Отметка «Хочу» не становится задачей или дедлайном.</p></div></div>
    <div class="dg-menu-grid">${OPTIONS.map(o=>`<article class="dg-menu-card"><header><div class="dg-menu-symbol" aria-hidden="true">${o.symbol}</div><div><h4>${esc(o.title)}</h4><p>${esc(o.sub)}</p></div></header>${o.ideas.map((idea,i)=>{const id=o.id+':'+i,selected=wanted.has(id);return `<div class="dg-idea"><span>${esc(idea)}</span><button type="button" class="dg-button" data-dg-want="${id}" aria-pressed="${selected}">${selected?'Выбрано':'Хочу'}</button></div>`;}).join('')}${o.id==='style'?'<button type="button" class="dg-link" data-dg-nav="wardrobe">Открыть гардероб Люсьена</button>':''}${o.id==='faber'?'<p style="font-size:11px;color:#65716e;margin:11px 0 0">Фабер ведёт материалы, запасы, покупки и технологии. Его отдельную мастерскую подключим следующим этапом.</p>':''}</article>`).join('')}</div>
    <section class="dg-friends"><div class="dg-kicker">ОТДЕЛЬНАЯ КАРТОЧКА · ДЛЯ ДРУЗЕЙ</div><h3>Предзимние встречи</h3><p>Не приглашение на определённую дату, а идеи для всего сезона. Личные записи сюда не попадают.</p><ul><li>Мастерская пряников и зимних венков</li><li>Открытки, сургуч и упаковка подарков</li><li>Выставка и вечерний Петербург</li><li>Домашний декор и тёплые напитки</li></ul><button type="button" class="dg-button" data-dg-copy>Скопировать программу для друзей</button></section>`;
  }
  function atmosphereHTML(){
    const idx=B.seasons.findIndex(s=>s.from===KEY);
    const old=list.querySelectorAll('.timeitem')[idx];
    const mood=old?.querySelector('.season-visual')?.outerHTML || '<p class="dg-empty">Здесь появится ваш коллаж.</p>';
    const meta=B.archive[KEY];
    return `<div class="dg-section-head"><div><h3>Атмосфера</h3><p>Предчувствие зимы. Пока без новогодней ёлки и рождественской пестроты.</p></div></div>
      <div class="dg-panel"><div class="dg-story"><strong>Тёмное золото:</strong> иней, хвойные ветви, графитовый воздух, бархатный бордо амариллисов. Тихое свечение латуни, первые огни в окнах. Подарки ещё готовятся, праздник ещё впереди.</div>
      ${meta?.personal?`<div class="dg-atmo-archive"><details><summary>Открыть исходный личный альманах</summary><p class="dg-story">${esc(meta.personal)}</p></details></div>`:''}</div>
      <div class="dg-panel dg-gallery"><div class="dg-section-head"><div><h3>Личный коллаж</h3><p>Референсы, фотографии, материалы и будущие идеи. Фото доступны только в вашем аккаунте.</p></div></div>${mood}</div>`;
  }
  function diaryHTML(){
    const notes=data().entries.slice().reverse();
    return `<div class="dg-section-head"><div><h3>Дневник сезона</h3><p>То, что случилось на самом деле. Без отчётов и обязательной ежедневной записи.</p></div></div>
    <div class="dg-panel"><div class="dg-diary-form"><div><label for="dg-entry-text" style="font-size:12px;color:#67717b">Заметка, рецепт, прогулка, сделанная вещь или просто кадр</label><textarea id="dg-entry-text" maxlength="3500" placeholder="Что хочется сохранить из этого предзимья?"></textarea><label class="dg-add-photo">Фотография (необязательно) <input id="dg-entry-photo" type="file" accept="image/jpeg,image/png,image/webp"></label></div><button type="button" class="dg-button" data-dg-add>Сохранить в дневник</button></div><p class="dg-status" id="dg-entry-status" role="status"></p></div>
    <div class="dg-panel"><h3 style="font:normal 24px Georgia,serif;margin:0 0 13px">Прожитое</h3>${notes.length?notes.map(n=>`<article class="dg-diary-card"><div class="dg-diary-date">${esc(n.date||'')}</div><div>${n.text?`<p>${esc(n.text)}</p>`:''}${n.photo&&B.mediaURL(n.photo)?`<img loading="lazy" src="${esc(B.mediaURL(n.photo))}" alt="Фотография сезона">`:''}<button type="button" class="dg-link" data-dg-delete="${esc(n.id)}">Удалить запись</button></div></article>`).join(''):'<p class="dg-empty">Здесь пока пусто. Первой записью может стать что угодно.</p>'}</div>`;
  }
  function render(){
    const key=data();
    root.innerHTML=`<div class="dg-cover"><div class="dg-intro"><span class="dg-kicker">Петербург · 1–20 декабря 2026 · Предзимье</span><h3>Тёмное<br><em>золото</em></h3><p>Графит зимнего неба. Хвоя, бордовый амариллис и едва заметный блеск потали. Праздник ещё только обещает себя.</p></div><div class="dg-art">${art}</div></div>
    <div class="dg-palettes" aria-label="Палитра сезона">${palette()}</div><p class="dg-footnote">Основной цвет — серый. Золото здесь только акцент.</p>
    <div class="dg-tabs" role="tablist" aria-label="Разделы Тёмного золота">${[['atmosphere','Атмосфера'],['menu','Меню сезона'],['diary','Дневник']].map(([key,title])=>`<button type="button" role="tab" data-dg-tab="${key}" aria-selected="${active===key}" tabindex="${active===key?'0':'-1'}">${title}${key==='menu'&&data().wanted.length?' · '+data().wanted.length:''}${key==='diary'&&data().entries.length?' · '+data().entries.length:''}</button>`).join('')}</div>
    <div role="tabpanel" aria-label="${active==='atmosphere'?'Атмосфера':active==='menu'?'Меню сезона':'Дневник'}">${active==='atmosphere'?atmosphereHTML():active==='menu'?menuHTML():diaryHTML()}</div>`;
  }
  root.addEventListener('click',async e=>{
    const b=e.target.closest('[data-dg-tab],[data-dg-want],[data-dg-add],[data-dg-delete],[data-dg-copy],[data-dg-nav]');
    if(!b)return;
    if(b.dataset.dgTab){active=b.dataset.dgTab;render();return;}
    if(b.dataset.dgWant){const d=data(),id=b.dataset.dgWant;d.wanted=d.wanted.includes(id)?d.wanted.filter(x=>x!==id):d.wanted.concat(id);B.save();render();return;}
    if(b.dataset.dgNav){B.show(b.dataset.dgNav);return;}
    if(b.hasAttribute('data-dg-copy')){
      try{await navigator.clipboard.writeText(FRIENDS_TEXT);B.toast('Программа для друзей скопирована');}
      catch{B.toast('Не удалось скопировать. Разрешите доступ к буферу обмена.');}
      return;
    }
    if(b.dataset.dgDelete){if(!confirm('Удалить запись из дневника?'))return;const d=data();d.entries=d.entries.filter(x=>x.id!==b.dataset.dgDelete);B.save();render();return;}
    if(b.hasAttribute('data-dg-add')){
      const text=root.querySelector('#dg-entry-text')?.value.trim()||'';
      const file=root.querySelector('#dg-entry-photo')?.files?.[0];
      const status=root.querySelector('#dg-entry-status');
      if(!text&&!file){status.textContent='Добавьте запись или фотографию.';return;}
      b.disabled=true;status.textContent='Готовлю запись…';
      try{
        const photo=file?await B.uploadImage(file):'';
        const date=new Date().toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric'});
        data().entries.push({id:crypto.randomUUID(),date,text,photo});
        B.save();render();B.toast('Запись добавлена. Марлен сохраняет её в облаке.');
      }catch(err){status.textContent='Не удалось добавить запись: '+(err?.message||'ошибка');b.disabled=false;}
    }
  });
  // Original v3.1 redraws the year list after gallery edits. Keep the new chapter in sync.
  let pending=false;
  const observer=new MutationObserver(()=>{if(pending)return;pending=true;queueMicrotask(()=>{pending=false;render();});});
  observer.observe(list,{childList:true,subtree:true});
  render();
})();