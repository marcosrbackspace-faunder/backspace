// Backspace DJ mixer engine — two decks, 3-band EQ, crossfader, mix recording.
// Loaded by views/dj.js. Talks to: GET /track/:id (stream), POST /dj/save-mix.
const ctx = new (window.AudioContext || window.webkitAudioContext)();
const master = ctx.createGain();
const recDest = ctx.createMediaStreamDestination();
master.connect(ctx.destination);
master.connect(recDest);

function makeDeck() {
  const audio = new Audio();
  audio.crossOrigin = 'anonymous';
  const src = ctx.createMediaElementSource(audio);
  const low = ctx.createBiquadFilter();
  low.type = 'lowshelf';
  low.frequency.value = 200;
  const mid = ctx.createBiquadFilter();
  mid.type = 'peaking';
  mid.frequency.value = 1000;
  const high = ctx.createBiquadFilter();
  high.type = 'highshelf';
  high.frequency.value = 4000;
  const gain = ctx.createGain();
  const xf = ctx.createGain();
  src.connect(low);
  low.connect(mid);
  mid.connect(high);
  high.connect(gain);
  gain.connect(xf);
  xf.connect(master);
  return { audio, low, mid, high, gain, xf };
}

const A = makeDeck();
const B = makeDeck();
const decks = { A, B };

function applyXfade() {
  const v = Number(document.getElementById('xfade').value);
  A.xf.gain.value = Math.cos(v * Math.PI / 2);
  B.xf.gain.value = Math.cos((1 - v) * Math.PI / 2);
}
document.getElementById('xfade').addEventListener('input', applyXfade);
applyXfade();

document.querySelectorAll('[data-load]').forEach(btn => {
  btn.addEventListener('click', () => {
    const d = decks[btn.dataset.load];
    d.audio.src = '/track/' + btn.dataset.id;
    document.getElementById('now' + btn.dataset.load).textContent =
      btn.closest('li').querySelector('strong').textContent;
  });
});

for (const name of ['A', 'B']) {
  const d = decks[name];
  document.getElementById('play' + name).addEventListener('click', async () => {
    await ctx.resume();
    if (d.audio.paused) { d.audio.play(); } else { d.audio.pause(); }
  });
  document.getElementById('vol' + name).addEventListener('input', e => {
    d.gain.gain.value = Number(e.target.value);
  });
  document.getElementById('low' + name).addEventListener('input', e => {
    d.low.gain.value = Number(e.target.value);
  });
  document.getElementById('mid' + name).addEventListener('input', e => {
    d.mid.gain.value = Number(e.target.value);
  });
  document.getElementById('high' + name).addEventListener('input', e => {
    d.high.gain.value = Number(e.target.value);
  });
  document.getElementById('loop' + name).addEventListener('change', e => {
    d.audio.loop = e.target.checked;
  });
}

let recorder = null;
let chunks = [];
document.getElementById('recBtn').addEventListener('click', async () => {
  await ctx.resume();
  if (recorder && recorder.state === 'recording') {
    recorder.stop();
    document.getElementById('recBtn').textContent = 'Record mix';
    document.getElementById('saveBtn').disabled = false;
    return;
  }
  chunks = [];
  recorder = new MediaRecorder(recDest.stream);
  recorder.ondataavailable = e => chunks.push(e.data);
  recorder.start();
  document.getElementById('recBtn').textContent = 'Stop recording';
});

document.getElementById('saveBtn').addEventListener('click', async () => {
  const btn = document.getElementById('saveBtn');
  btn.disabled = true;
  btn.textContent = 'Saving…';
  const blob = new Blob(chunks, { type: 'audio/webm' });
  const fd = new FormData();
  fd.append('track', blob, 'mix.webm');
  fd.append('title', 'My mix — ' + new Date().toLocaleString());
  const r = await fetch('/dj/save-mix', { method: 'POST', body: fd });
  if (r.ok) {
    const data = await r.json();
    btn.textContent = 'Saved to your wall';
    setTimeout(() => { location.href = data.redirect; }, 800);
  } else {
    btn.textContent = 'Save failed — try again';
    btn.disabled = false;
  }
});
