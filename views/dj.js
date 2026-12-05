const { esc, page, avatar } = require('./layout');

function djPage(user, tracks) {
  const list = tracks.map(t => `
    <li>
      <button data-load="A" data-id="${t.id}">A</button>
      <button data-load="B" data-id="${t.id}">B</button>
      ${avatar(t, 28)} <strong>${esc(t.title)}</strong>
      <span>@${esc(t.username)}${t.is_mix ? ' · mix' : ''}</span>
    </li>`).join('');

  const body = `
  <section class="dj">
    <h1>DJ Mixer</h1>
    <div class="decks">
      <div class="deck" id="deckA">
        <h2>Deck A</h2>
        <p class="now" id="nowA">No track loaded</p>
        <button id="playA">Play</button>
        <label>Volume <input type="range" id="volA" min="0" max="1" step="0.01" value="0.8"></label>
        <label>Bass <input type="range" id="lowA" min="-12" max="12" value="0"></label>
        <label>Mid <input type="range" id="midA" min="-12" max="12" value="0"></label>
        <label>High <input type="range" id="highA" min="-12" max="12" value="0"></label>
      <div class="tempo-row">
        <span id="bpmA">tap TAP to set BPM</span>
        <span id="speedA">0%</span>
        <button type="button" id="tapA">TAP</button>
      </div>
      <div class="tempo-ctl"><button type="button" class="nudge" id="nudgeDownA" aria-label="Tempo down">−</button><label>Tempo <input type="range" id="tempoA" min="0.7" max="1.3" step="0.001" value="1"></label><button type="button" class="nudge" id="nudgeUpA" aria-label="Tempo up">+</button></div>
      
        <label><input type="checkbox" id="loopA"> Loop</label>
      </div>
      <div class="deck" id="deckB">
        <h2>Deck B</h2>
        <p class="now" id="nowB">No track loaded</p>
        <button id="playB">Play</button>
        <label>Volume <input type="range" id="volB" min="0" max="1" step="0.01" value="0.8"></label>
        <label>Bass <input type="range" id="lowB" min="-12" max="12" value="0"></label>
        <label>Mid <input type="range" id="midB" min="-12" max="12" value="0"></label>
        <label>High <input type="range" id="highB" min="-12" max="12" value="0"></label>
      <div class="tempo-row">
        <span id="bpmB">tap TAP to set BPM</span>
        <span id="speedB">0%</span>
        <button type="button" id="tapB">TAP</button>
      </div>
      <div class="tempo-ctl"><button type="button" class="nudge" id="nudgeDownB" aria-label="Tempo down">−</button><label>Tempo <input type="range" id="tempoB" min="0.7" max="1.3" step="0.001" value="1"></label><button type="button" class="nudge" id="nudgeUpB" aria-label="Tempo up">+</button></div>
      
        <label><input type="checkbox" id="loopB"> Loop</label>
      </div>
    </div>
    <label class="xfade">Crossfader
      <input type="range" id="xfade" min="0" max="1" step="0.01" value="0.5">
    </label>
    <div class="record">
      <button id="recBtn">Record mix</button>
      <button id="saveBtn" disabled>Save mix to my wall</button>
    </div>
    <form method="post" action="/dj/upload" enctype="multipart/form-data">
      <input name="title" placeholder="Track title">
      <input type="file" name="track" accept="audio/*" required>
      <button>Upload track</button>
    </form>
    <h2>Tracks</h2>
    <ul class="tracklist">${list || '<li>No tracks yet — upload the first one.</li>'}</ul>
  </section>
  <script src="/dj.js"></script>`;

  return page({ user, title: 'DJ Mixer', body, active: 'dj' });
}

module.exports = { djPage };
