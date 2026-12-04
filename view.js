const make = (u, controls) => {
  const e = document.createElement(isVideo(u) ? 'video' : 'img');
  e.src = u;
  if (isVideo(u)) { e.controls = controls; e.muted = !controls; e.playsInline = true; } else e.alt = 'Yaadein';
  return e;
};
function float(icon) {
  const s = document.createElement('span'); s.className = 'float'; s.textContent = icon;
  s.style.cssText = `left:${Math.random()*95}%;font-size:${16+Math.random()*26}px;animation-duration:${5+Math.random()*5}s`;
  s.onanimationend = () => s.remove(); document.body.append(s);
}
(async () => {
  const id = new URLSearchParams(location.search).get('p');
  const p = (await loadJSON('data/people.json')).find(x => x.id === id);
  if (!p) { $('#name').textContent = 'Link nahi mila'; return; }
  const [bg, ac, fg, icon, font, layout] = THEMES[p.theme] || THEMES.rose;
  for (const [k, v] of Object.entries({bg, ac, fg, font:`'${font}'`})) document.body.style.setProperty('--' + k, v);
  document.title = 'Happy Birthday ' + p.name;
  $('#name').textContent = p.name; $('#msg').textContent = p.message;
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [, m, d] = p.dob.split('-').map(Number);
  let next = new Date(today.getFullYear(), m-1, d);
  if (next < today) next = new Date(today.getFullYear()+1, m-1, d);
  const days = Math.round((next - today) / 864e5);
  $('#count').textContent = days ? `Birthday mein ${days} din baaki ⏳` : 'Aaj aapka din hai! 🥳';
  const list = p.media.length ? p.media : [1,2,3,4,5,6].map(n => `https://picsum.photos/seed/${p.id}${n}/900/600`);
  let i = 0;
  (function slide() {
    const u = list[i++ % list.length], e = make(u, false);
    $('#stage').replaceChildren(e);
    if (isVideo(u)) { e.onended = e.onerror = slide; e.play().catch(() => setTimeout(slide, 4000)); }
    else setTimeout(slide, 4000);
  })();
  $('#gallery').className = 'gallery ' + layout;
  list.forEach(u => { const e = make(u, false); e.onclick = () => { $('#box div').replaceChildren(make(u, true)); $('#box').showModal(); }; $('#gallery').append(e); });
  $('#box').onclose = () => $('#box div').replaceChildren();
  setInterval(() => document.hidden || float(icon), 700);
  $('#wish').onclick = () => { for (let n = 0; n < 60; n++) setTimeout(float, n*40, n % 2 ? icon : '🎊'); };
  window.gsap?.from('.hero > *', {opacity:0, y:50, stagger:.2, duration:1});
})().catch(e => $('#name').textContent = e.message);
const s = document.createElement('style'); s.textContent = '#box img,#box video{max-width:85vw;max-height:75vh}'; document.head.append(s);
