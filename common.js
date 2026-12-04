// id: [background, accent, text, floating emoji, heading font, layout]
const THEMES = {
  rose:['#3b0a24,#8e1e55','#ff7eb3','#fff','🌹','Great Vibes','grid'],
  galaxy:['#050518,#2b1b5e','#9d8cff','#fff','⭐','Orbitron','circle'],
  gold:['#14100a,#4a3710','#ffd25a','#fff8e1','✨','Playfair Display','polaroid'],
  ocean:['#012a3a,#05668d','#5ef2e0','#fff','🐚','Pacifico','grid'],
  party:['#41107a,#e0396b','#ffe14d','#fff','🎉','Fredoka','polaroid'],
  balloon:['#dff3ff,#ffe3f1','#d6336c','#26233a','🎈','Fredoka','circle'],
  forest:['#08231a,#1f5c41','#b7f07a','#fff','🍃','Dancing Script','grid'],
  sunset:['#2d1342,#d9534f','#ffc371','#fff','🌅','Pacifico','polaroid'],
  royal:['#10104a,#4b1478','#f5c542','#fff','👑','Playfair Display','circle'],
  candy:['#fff0f6,#e5dbff','#9c36b5','#2b2140','🍭','Fredoka','polaroid'],
  neon:['#000000,#12002b','#00ffc6','#fff','⚡','Orbitron','grid'],
  snow:['#0b2545,#5b84b1','#e8f6ff','#fff','❄️','Dancing Script','circle']
};
const $ = s => document.querySelector(s);
const isVideo = u => /\.(mp4|webm)$/i.test(u);
async function loadJSON(path) {
  if (location.protocol === 'file:') { const m = 'File ko double-click se mat kholo. start.bat chalao ya GitHub Pages link use karo.'; alert(m); throw new Error(m); }
  const r = await fetch(path + '?t=' + Date.now(), {cache:'no-store'});
  if (!r.ok) throw new Error(path + ' load nahi hua');
  return r.json();
}
