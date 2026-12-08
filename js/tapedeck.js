// =====================================================================
//  A cassette deck with all the buttons, drawn for the site-wide player.
//  Used twice: the big one in Ch.3 and the mini one under the ♪ button.
//  Everything on it takes the colours of the tape that's loaded.
// =====================================================================
import { SITE } from "./config.js";
import { esc } from "./util.js";
import { say } from "./mascot.js";
import { TRACKS, onPlayer, play, toggle, next, prev, seek, setVolume, toggleMute, setShuffle, state, paint, ensurePalettes } from "./player.js";

// small inline icons, so they take the deck's colours (font symbols look different on every device)
const svg = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const line = 'style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"';
const ICON = {
  play: svg('<path d="M7.5 4.5v15L19.5 12z"/>'),
  pause: svg('<path d="M6 4.5h4.4v15H6zM13.6 4.5H18v15h-4.4z"/>'),
  prev: svg('<path d="M5 5h3v14H5zM20 5v14L9 12z"/>'),
  next: svg('<path d="M16 5h3v14h-3zM4 5v14l11-7z"/>'),
  shuffle: svg(`<path ${line} d="M3 7h3c4.5 0 6.5 10 11 10h3.5M3 17h3c1.7 0 3-1.5 4.1-3.4M13.9 10.4C15 8.5 16.3 7 18 7h2.5M18 4l3 3-3 3M18 14l3 3-3 3"/>`),
  vol: svg(`<path d="M3 9h4l5.5-4.5v15L7 15H3z"/><path ${line} d="M16 9.2a4 4 0 0 1 0 5.6M18.6 6.4a8 8 0 0 1 0 11.2"/>`),
  mute: svg(`<path d="M3 9h4l5.5-4.5v15L7 15H3z"/><path ${line} d="M16 9.5l5 5M21 9.5l-5 5"/>`),
};

const fmt = (t) => {
  if (!Number.isFinite(t) || t < 0) t = 0;
  return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
};

/** Draw a deck into `root`. mini = the compact one for the top bar. Returns an unmount function. */
export function mountDeck(root, { mini = false } = {}) {
  root.innerHTML = `
    <div class="deck ${mini ? "mini" : "panel"}">
      <div class="cassette">
        <div class="cassette-label">
          <div class="np-art"><img alt=""><b aria-hidden="true">♪</b></div>
          <div class="np-text"><span class="np-title">— insert tape —</span><small class="np-artist">pick a track</small></div>
        </div>
        <div class="reels" aria-hidden="true"><div class="reel"></div><div class="tape-window"></div><div class="reel"></div></div>
        <div class="seek-row">
          <span class="t-now mono">0:00</span>
          <input class="seek" type="range" min="0" max="1000" step="1" value="0" aria-label="Song position" disabled>
          <span class="t-total mono">0:00</span>
        </div>
        <div class="ctl-row">
          <button class="ctl shuffle" aria-pressed="false" title="Shuffle" aria-label="Shuffle">${ICON.shuffle}</button>
          <button class="ctl prev" title="Previous" aria-label="Previous">${ICON.prev}</button>
          <button class="ctl play" title="Play" aria-label="Play">${ICON.play}</button>
          <button class="ctl next" title="Next" aria-label="Next">${ICON.next}</button>
          <div class="volume-box">
            <button class="ctl mute" title="Mute" aria-label="Mute">${ICON.vol}</button>
            <input class="volume" type="range" min="0" max="100" step="1" aria-label="Volume">
          </div>
        </div>
      </div>
      <ol class="tracklist">
        ${TRACKS.map((t, i) => `
          <li><button class="track" data-i="${i}">
            ${mini ? "" : `<span class="track-no mono">${String(i).padStart(2, "0")}</span>`}
            ${t.cover ? `<img class="track-thumb" src="${esc(encodeURI(t.cover))}" alt="" loading="lazy">` : `<span class="track-thumb theme" aria-hidden="true">♪</span>`}
            <span class="track-text"><b>${esc(t.title)}${t.jp ? ` <i lang="ja">${esc(t.jp)}</i>` : ""}</b><small>${esc(t.artist)}${t.album && !mini ? ` · ${esc(t.album)}` : ""}</small></span>
            <span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>
          </button>
          ${t.url && !mini ? `<a class="listen" href="${esc(t.url)}" target="_blank" rel="noopener">listen ↗</a>` : ""}</li>`).join("")}
      </ol>
    </div>`;

  const q = (s) => root.querySelector(s);
  const deck = q(".deck");
  const cassette = q(".cassette");
  const art = q(".np-art");
  const artImg = q(".np-art img");
  const title = q(".np-title");
  const artist = q(".np-artist");
  const seekBar = q(".seek");
  const tNow = q(".t-now");
  const tTotal = q(".t-total");
  const playBtn = q(".ctl.play");
  const shuffleBtn = q(".ctl.shuffle");
  const muteBtn = q(".ctl.mute");
  const vol = q(".volume");
  const rows = [...root.querySelectorAll(".track")];

  // ---- buttons ----
  rows.forEach((b) =>
    b.addEventListener("click", () => {
      const i = +b.dataset.i;
      const was = state().i;
      play(i);
      if (was === i) return;
      const t = TRACKS[i];
      if (t.theme) say("That's MY song! Turn it up!");
      else if (t.audio) say(`Now playing: ${t.title}!`);
      else say(t.url ? `Now spinning: ${t.title}. Hit "listen" to hear it!` : `Now spinning: ${t.title}.`);
    })
  );
  playBtn.addEventListener("click", toggle);
  q(".ctl.next").addEventListener("click", () => next());
  q(".ctl.prev").addEventListener("click", prev);
  shuffleBtn.addEventListener("click", () => {
    const on = !state().shuffle;
    setShuffle(on);
    say(on ? "Shuffle ON. Surprise me!" : "Shuffle off. In order, like a proper mixtape.");
  });
  muteBtn.addEventListener("click", toggleMute);

  // the song bar: drag to scrub (the label follows your finger), let go to jump there
  let scrubbing = false;
  const fill = (input, frac) => input.style.setProperty("--pct", `${(frac * 100).toFixed(2)}%`);
  seekBar.addEventListener("input", () => {
    scrubbing = true;
    const f = seekBar.value / 1000;
    fill(seekBar, f);
    tNow.textContent = fmt(f * state().duration);
  });
  seekBar.addEventListener("change", () => {
    seek(seekBar.value / 1000);
    scrubbing = false;
  });
  vol.addEventListener("input", () => setVolume(vol.value / 100));

  // ---- keep the deck in sync with the player ----
  let shown = { i: null, playing: null, palette: null, painted: 0 };
  const update = (s) => {
    const t = s.track;
    // colours: the whole deck takes the loaded tape's; each row keeps its own
    if (s.palette !== shown.palette) {
      shown.palette = s.palette;
      if (s.palette) paint(deck, s.palette);
      deck.classList.toggle("tinted", !!s.palette);
    }
    const ready = s.palettes.filter(Boolean).length;
    if (ready !== shown.painted) {
      shown.painted = ready;
      rows.forEach((r, i) => paint(r, s.palettes[i]));
    }
    // the label
    if (s.i !== shown.i) {
      shown.i = s.i;
      title.textContent = t ? (t.jp ? `${t.title} · ${t.jp}` : t.title) : "— insert tape —";
      artist.textContent = t ? t.artist : "pick a track";
      art.classList.toggle("has-img", !!t?.cover);
      if (t?.cover) artImg.src = encodeURI(t.cover);
      art.hidden = !t;
      rows.forEach((r, i) => r.classList.toggle("on", i === s.i));
    }
    // play / pause
    if (s.playing !== shown.playing) {
      shown.playing = s.playing;
      playBtn.innerHTML = s.playing ? ICON.pause : ICON.play;
      playBtn.title = s.playing ? "Pause" : "Play";
      playBtn.setAttribute("aria-label", playBtn.title);
      cassette.classList.toggle("playing", s.playing);
    }
    rows.forEach((r, i) => r.classList.toggle("playing", s.playing && i === s.i));
    // the song bar (the site's own beat is live, so there's nothing to scrub)
    const live = !!t?.theme;
    seekBar.disabled = !t || live || !s.duration;
    deck.classList.toggle("live", live);
    if (!scrubbing) {
      const f = s.duration ? s.time / s.duration : 0;
      seekBar.value = Math.round(f * 1000);
      fill(seekBar, f);
      tNow.textContent = live ? "LIVE" : fmt(s.time);
    }
    tTotal.textContent = live ? `${SITE.bpm} BPM` : fmt(s.duration);
    // shuffle + volume
    shuffleBtn.setAttribute("aria-pressed", String(s.shuffle));
    shuffleBtn.classList.toggle("on", s.shuffle);
    if (document.activeElement !== vol) vol.value = Math.round(s.volume * 100);
    fill(vol, s.volume);
    const muted = s.volume === 0;
    if (muteBtn.dataset.muted !== String(muted)) {
      muteBtn.dataset.muted = String(muted);
      muteBtn.innerHTML = muted ? ICON.mute : ICON.vol;
      muteBtn.title = muted ? "Unmute" : "Mute";
      muteBtn.setAttribute("aria-label", muteBtn.title);
    }
  };
  ensurePalettes();
  return onPlayer(update);
}
