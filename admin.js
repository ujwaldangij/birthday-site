// Login sirf screen lock hai; asli suraksha GitHub token hai.
let people = [], editing = null;
const sha256 = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2,'0')).join('');
const say = t => $('#status').textContent = t;
async function gh(path, method = 'GET', body) {
  const r = await fetch(`https://api.github.com/repos/${$('#repo').value.trim()}/contents/${path}`, {
    method, cache:'no-store', body: body && JSON.stringify(body),
    headers:{Authorization:'Bearer ' + $('#token').value.trim(), Accept:'application/vnd.github+json'}});
  if (!r.ok) throw Object.assign(new Error(`GitHub error ${r.status}: ${(await r.json().catch(() => ({}))).message || ''}`), {status:r.status});
  return r.json();
}
const sha = async path => { try { return (await gh(path)).sha; } catch (e) { if (e.status === 404) return; throw e; } };
const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i+32768)); return btoa(s); };
const put = async (path, bytes) => gh(path, 'PUT', {message:'admin: ' + path, content:b64(bytes), sha:await sha(path)});
const putJSON = (path, obj) => put(path, new TextEncoder().encode(JSON.stringify(obj, null, 1)));
const remove = async path => { const s = await sha(path); if (s) await gh(path, 'DELETE', {message:'admin: delete ' + path, sha:s}); };
async function readPeople() {
  const f = await gh('data/people.json');
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\n/g,'')), c => c.charCodeAt(0))));
}
async function run(task) {
  $('#work').disabled = true; say('Kaam chal raha hai...');
  try { await task(); say('Ho gaya ✅ Live site par 1-2 minute mein dikhega.'); }
  catch (e) { say('❌ ' + e.message); }
  $('#work').disabled = false;
}
function btn(label, cls, fn) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sm ' + cls; b.textContent = label; b.onclick = fn; return b; }
function render() {
  $('#rows').replaceChildren(...people.map(p => {
    const row = document.createElement('div'); row.className = 'list-group-item d-flex gap-2 flex-wrap align-items-center';
    const n = document.createElement('span'); n.className = 'me-auto'; n.textContent = `${p.name} (${p.media.length} files)`;
    const link = new URL('view.html?p=' + p.id, location.href).href;
    row.append(n,
      btn('Link copy', 'btn-info', () => navigator.clipboard.writeText(link).then(() => say('Copied: ' + link))),
      btn('Edit', 'btn-primary', () => edit(p)),
      btn('Delete', 'btn-danger', () => confirm(p.name + ' ko delete karein?') && run(async () => {
        for (const m of p.media) await remove(m);
        people = (await readPeople()).filter(x => x.id !== p.id);
        await putJSON('data/people.json', people); $('#form').reset(); render();
      })));
    return row;
  }));
}
function edit(p) {
  $('#form').reset(); editing = p.id;
  for (const k of ['name','dob','theme','message']) $('#' + k).value = p[k];
  showMedia(p);
}
function showMedia(p) {
  $('#current').replaceChildren(...p.media.map(m => btn('✕ ' + m.split('/').pop(), 'btn-outline-danger', () => confirm('File delete karein?') && run(async () => {
    people = await readPeople(); const q = people.find(x => x.id === p.id);
    q.media = q.media.filter(x => x !== m);
    await putJSON('data/people.json', people); await remove(m); showMedia(q); render();
  }))));
}
$('#form').onreset = () => { editing = null; $('#current').replaceChildren(); };
$('#form').onsubmit = e => {
  e.preventDefault();
  run(async () => {
    const files = [...$('#files').files];
    if (files.some(f => f.size > 20e6)) throw new Error('Ek file 20 MB se badi hai');
    people = await readPeople();
    const name = $('#name').value.trim();
    let id = editing;
    if (!id) {
      const base = name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'friend';
      id = base; for (let n = 2; people.some(p => p.id === id); n++) id = base + '-' + n;
    }
    const old = people.find(p => p.id === id);
    const p = {id, name, dob:$('#dob').value, theme:$('#theme').value, message:$('#message').value.trim(), media:old ? old.media : []};
    for (const [i, f] of files.entries()) {
      say(`Upload ${i+1}/${files.length}...`);
      const path = `media/${id}/${Date.now()}-${i}.${f.name.split('.').pop().toLowerCase()}`;
      await put(path, new Uint8Array(await f.arrayBuffer())); p.media.push(path);
    }
    old ? people[people.indexOf(old)] = p : people.push(p);
    await putJSON('data/people.json', people);
    editing = id; $('#files').value = ''; showMedia(p); render();
  });
};
$('#pwform').onsubmit = e => { e.preventDefault(); run(async () => { await putJSON('data/config.json', {auth:await sha256('ujwal:' + $('#newpass').value)}); e.target.reset(); }); };
$('#login').onsubmit = async e => {
  e.preventDefault();
  const {auth} = await loadJSON('data/config.json');
  if (await sha256($('#user').value.trim() + ':' + $('#pass').value) !== auth) return alert('Galat user ya password');
  $('#login').hidden = true; $('#panel').hidden = false;
};
$('#theme').append(...Object.keys(THEMES).map(t => new Option(t, t)));
if (location.hostname.endsWith('.github.io')) $('#repo').value = location.hostname.split('.')[0] + '/' + (location.pathname.split('/').filter(s => s && !s.includes('.'))[0] || location.hostname);
$('#connect').onclick = async () => {
  try { people = await readPeople(); render(); $('#work').disabled = false; say('Connected ✅'); }
  catch (e) { say('❌ ' + e.message); }
};
