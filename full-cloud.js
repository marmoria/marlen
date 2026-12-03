import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.104.1';

// Cloud adapter for the original Marlen v3.1 interface. Only public publishable config is bundled.
const cfg = window.MARLEN_CONFIG || {};
const valid = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.url || '') && /^sb_publishable_/.test(cfg.key || '');
const sb = valid ? createClient(cfg.url, cfg.key) : null;
const el = id => document.getElementById(id);
const bucket = 'marlen-media';
const signed = new Map();
let user = null, meta = {}, revision = 0, ready = false, booting = false;
let queued = null, timer = null, writing = false, conflicted = false, liveState = null;

function setStatus(message, error = false) {
  const node = el('cloud-status');
  node.textContent = message;
  node.classList.add('on');
  node.classList.toggle('error', error);
  if (!error) {
    clearTimeout(setStatus.timeout);
    setStatus.timeout = setTimeout(() => { if (node.textContent === message) node.classList.remove('on'); }, 2600);
  }
}
function errorAtGate(message) { el('cloud-auth-status').textContent = message; }
function ownerData(payload) {
  return payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
}
function cloudPath(v) {
  return typeof v === 'string' && v.startsWith('storage:') ? v.slice('storage:'.length) : null;
}
async function signedURL(path) {
  if (signed.has(path)) return signed.get(path);
  const { data, error } = await sb.storage.from(bucket).createSignedUrl(path, 3600);
  if (error) throw error;
  signed.set(path, data.signedUrl);
  return data.signedUrl;
}
function mediaURL(url) { const path = cloudPath(url); return path ? (signed.get(path) || '') : (url || ''); }
function photoLocations(payload) {
  const items = [];
  for (const group of Object.values(payload.seasonBoards || {})) if (Array.isArray(group)) {
    for (const item of group) if (item && typeof item.src === 'string') items.push([item, 'src']);
  }
  for (const item of payload.wardrobe || []) if (item && typeof item.photo === 'string') items.push([item, 'photo']);
  for (const chapter of Object.values(payload.seasonLiving || {})) if (chapter && Array.isArray(chapter.entries)) {
    for (const item of chapter.entries) if (item && typeof item.photo === 'string') items.push([item, 'photo']);
  }
  return items;
}
async function hydrateMedia(payload) {
  const paths = new Set(photoLocations(payload).map(([x,k]) => cloudPath(x[k])).filter(Boolean));
  await Promise.allSettled([...paths].map(p => signedURL(p)));
}
async function encodePhoto(file) {
  if (!file || !String(file.type).startsWith('image/')) throw Error('Выберите изображение');
  if (file.size > 22 * 1024 * 1024) throw Error('Слишком большой файл');
  const img = await createImageBitmap(file);
  const ratio = Math.min(1, 1700 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * ratio));
  c.height = Math.max(1, Math.round(img.height * ratio));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  if (typeof img.close === 'function') img.close();
  const jpeg = await new Promise((res,rej) => c.toBlob(b => b ? res(b) : rej(Error('Не удалось обработать изображение')), 'image/jpeg', .82));
  if (jpeg.size > 10 * 1024 * 1024) throw Error('Слишком большое фото после обработки');
  return jpeg;
}
async function uploadBlob(blob) {
  if (!user) throw Error('Нужно войти в Марлен');
  const path = `${user.id}/v31/${crypto.randomUUID()}.jpg`;
  const { error } = await sb.storage.from(bucket).upload(path, blob, { contentType:'image/jpeg', upsert:false });
  if (error) throw error;
  await signedURL(path);
  return `storage:${path}`;
}
async function uploadImage(file) { return uploadBlob(await encodePhoto(file)); }
async function convertInlineImages(snapshot) {
  const current = photoLocations(snapshot);
  for (const [item, key] of current) {
    const val = item[key];
    if (typeof val !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/i.test(val)) continue;
    try {
      const blob = await (await fetch(val)).blob();
      const ref = await uploadBlob(await encodePhoto(blob));
      item[key] = ref;
      // Keep the live v3.1 state in step, without changing its UI or losing pending edits.
      if (liveState) {
        for (const [live, liveKey] of photoLocations(liveState)) if (live[liveKey] === val) live[liveKey] = ref;
      }
    } catch (err) {
      setStatus('Фото не перенесено в облако: ' + (err?.message || 'ошибка'), true);
      throw err;
    }
  }
}

function queueSave(v31state) {
  if (!ready || !user) return;
  liveState = v31state;
  const snapshot = structuredClone(ownerData(v31state));
  if (!snapshot.__v31meta || !Object.keys(snapshot.__v31meta).length) snapshot.__v31meta = meta;
  queued = snapshot;
  if (conflicted) { setStatus('Данные изменились на другом устройстве. Сохраните резервную копию и обновите страницу.', true); return; }
  clearTimeout(timer);
  timer = setTimeout(flush, 650);
}
async function flush() {
  if (writing || !queued || conflicted || !user) return;
  writing = true;
  const payload = queued;
  queued = null;
  setStatus('Сохраняю в облаке…');
  try {
    await convertInlineImages(payload);
    const oldRevision = revision;
    const { data, error } = await sb.from('marlen_state')
      .update({ payload, revision: oldRevision + 1, updated_at: new Date().toISOString() })
      .eq('user_id', user.id).eq('revision', oldRevision).select('revision').maybeSingle();
    if (error) throw error;
    if (!data) {
      conflicted = true;
      queued = queued || payload;
      setStatus('На другом устройстве есть более новые записи. Экспортируйте копию перед обновлением.', true);
      return;
    }
    revision = data.revision;
    setStatus('Сохранено в Марлен');
  } catch (err) {
    queued = queued || payload;
    setStatus('Не удалось сохранить: ' + (err?.message || 'проверьте соединение'), true);
  } finally {
    writing = false;
    if (queued && !conflicted) { clearTimeout(timer); timer = setTimeout(flush, 1600); }
  }
}
async function bootstrap(u) {
  if (booting || ready) return;
  booting = true;
  user = u;
  try {
    let { data, error } = await sb.from('marlen_state').select('payload,revision').eq('user_id',u.id).maybeSingle();
    if (error) throw error;
    if (!data) {
      const inserted = await sb.from('marlen_state').insert({user_id:u.id,payload:{}}).select('payload,revision').single();
      if (inserted.error) throw inserted.error;
      data = inserted.data;
    }
    const payload = ownerData(data.payload);
    meta = ownerData(payload.__v31meta);
    revision = data.revision;
    window.MarlenCloud = Object.freeze({
      seed: (key,fallback) => meta[key] ?? fallback,
      meta: () => meta,
      initialState: () => structuredClone(payload),
      save: queueSave,
      uploadImage,
      mediaURL
    });
    await hydrateMedia(payload);
    el('cloud-gate').hidden = true;
    document.body.classList.remove('cloud-locked');
    ready = true;
    const appScript = document.createElement('script');
    appScript.src = './full-v31.js';
    appScript.onerror = () => setStatus('Не удалось загрузить интерфейс Марлен.',true);
    appScript.onload = () => {
      const seasonScript = document.createElement('script');
      seasonScript.src = './dark-gold-live.js?v=1';
      seasonScript.onerror = () => setStatus('Не удалось загрузить сезон «Тёмное золото».',true);
      document.body.appendChild(seasonScript);
      const faberScript = document.createElement('script');
      faberScript.src = './faber-seasons.js?v=1';
      faberScript.onerror = () => setStatus('Не удалось загрузить раздел Фабера.',true);
      document.body.appendChild(faberScript);
    };
    document.body.appendChild(appScript);
  } catch (err) {
    errorAtGate('Не удалось прочитать личные данные: '+(err?.message || 'ошибка подключения'));
  } finally { booting = false; }
}
async function start() {
  if (!sb) { errorAtGate('Не удалось настроить подключение к Supabase.'); return; }
  const {data:{session},error} = await sb.auth.getSession();
  if (error) { errorAtGate('Не удалось проверить авторизацию.'); return; }
  if (session) await bootstrap(session.user);
  sb.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') { ready=false; window.location.reload(); }
    if (event === 'SIGNED_IN' && session && !ready) setTimeout(() => bootstrap(session.user),0);
  });
}
el('cloud-login-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (!sb) return errorAtGate('Нет подключения к Supabase.');
  const email = el('cloud-email').value.trim(), password=el('cloud-pass').value;
  if (!email || !password) return errorAtGate('Введите почту и пароль.');
  const b=event.target.querySelector('button'); b.disabled=true;
  const {data,error} = await sb.auth.signInWithPassword({email,password});
  b.disabled=false;
  if (error) { errorAtGate('Не удалось войти. Проверьте адрес почты и пароль.'); return; }
  if (data.user) await bootstrap(data.user);
});
el('cloud-logout').addEventListener('click', async () => {
  if (writing || queued) {
    if (!window.confirm('Есть несохранённые изменения. Выйти всё равно?')) return;
  }
  await sb.auth.signOut();
  window.location.reload();
});
window.addEventListener('online', () => { if (queued && !conflicted) void flush(); });
window.addEventListener('beforeunload', event => { if ((queued || writing) && !conflicted) { event.preventDefault(); event.returnValue=''; } });
void start();