// =====================================================================
//  Inku — the site's original ink mascot. Drawn 100% in SVG code.
//  .blink closes the eyes, .talk opens the mouth, .secret adds the
//  bonus outfit (unlocked by the Konami code). .bloody and .scream are
//  used by js/scare.js.
// =====================================================================

const SVG = `
<svg class="inku" viewBox="0 0 200 245" role="img" aria-label="Inku, the site mascot">
  <defs>
    <pattern id="tone" width="6" height="6" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.3" fill="#111"/>
    </pattern>
    <radialGradient id="scream-skin" cx="50%" cy="56%" r="56%">
      <stop offset="0" stop-color="#ece8df"/><stop offset="0.62" stop-color="#c4bdb1"/><stop offset="1" stop-color="#6e675e"/>
    </radialGradient>
    <radialGradient id="scream-socket">
      <stop offset="0" stop-color="#000"/><stop offset="0.55" stop-color="#050404"/><stop offset="1" stop-color="#3b3530" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="scream-throat" cx="50%" cy="42%" r="62%">
      <stop offset="0" stop-color="#000"/><stop offset="0.7" stop-color="#090405"/><stop offset="1" stop-color="#3d0b16"/>
    </radialGradient>
    <clipPath id="scream-mouth"><ellipse cx="100" cy="158" rx="18" ry="28"/></clipPath>
  </defs>
  <ellipse class="inku-shadow" cx="100" cy="239" rx="44" ry="5.5" fill="#111" fill-opacity="0.2"/>
  <g class="inku-fig">
  <g class="inku-body">
    <!-- legs + little shoes -->
    <g class="inku-leg-l">
      <rect x="79" y="204" width="16" height="24" rx="7" fill="#fff" stroke="#111" stroke-width="5"/>
      <ellipse cx="85" cy="231" rx="13" ry="7" fill="#111"/>
    </g>
    <g class="inku-leg-r">
      <rect x="105" y="204" width="16" height="24" rx="7" fill="#fff" stroke="#111" stroke-width="5"/>
      <ellipse cx="115" cy="231" rx="13" ry="7" fill="#111"/>
    </g>
    <!-- hoodie: a soft bean shape with a front pocket -->
    <path d="M68 158 C58 178 55 202 62 214 Q100 226 138 214 C145 202 142 178 132 158 Z" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round"/>
    <path d="M78 197 Q100 192 122 197 L125 211 Q100 217 75 211 Z" fill="none" stroke="#111" stroke-width="3.5" stroke-linejoin="round"/>
    <text x="100" y="211" text-anchor="middle" font-size="15" font-weight="700" fill="var(--accent,#e8202a)" font-family="serif">♪</text>
    <!-- arms: sleeves (ink outline + white fill) ending in round hands, hinged at the shoulder -->
    <g class="inku-arm-l">
      <path d="M68 170 Q54 184 52 200" stroke="#111" stroke-width="18" fill="none" stroke-linecap="round"/>
      <path d="M68 170 Q54 184 52 200" stroke="#fff" stroke-width="8.5" fill="none" stroke-linecap="round"/>
      <circle cx="52" cy="204" r="8.5" fill="#fff" stroke="#111" stroke-width="4.5"/>
    </g>
    <g class="inku-arm-r">
      <path d="M132 170 Q146 184 148 200" stroke="#111" stroke-width="18" fill="none" stroke-linecap="round"/>
      <path d="M132 170 Q146 184 148 200" stroke="#fff" stroke-width="8.5" fill="none" stroke-linecap="round"/>
      <circle cx="148" cy="204" r="8.5" fill="#fff" stroke="#111" stroke-width="4.5"/>
    </g>
    <!-- scarf -->
    <path d="M117 168 L130 193 L111 188 Z" fill="var(--accent,#e8202a)" stroke="#111" stroke-width="4" stroke-linejoin="round"/>
    <path d="M62 156 Q100 174 138 156 L138 169 Q100 188 62 169 Z" fill="var(--accent,#e8202a)" stroke="#111" stroke-width="4" stroke-linejoin="round"/>
    <!-- .bloody -->
    <g class="inku-blood" fill="#8f0013">
      <path d="M71 172 q-1 14 2 26 q1 6 -3 6 q-4 0 -3 -6 q2 -12 -2 -24 Z"/>
      <path d="M118 186 c6 -5 13 -1 11 5 c5 2 3 9 -2 8 c-2 6 -10 5 -10 -1 c-6 -1 -5 -10 1 -12 Z"/>
      <circle cx="134" cy="184" r="2.6"/><circle cx="111" cy="200" r="2"/><circle cx="128" cy="205" r="1.6"/>
      <path d="M93 173 q2 10 -1 17 q-1 4 -4 2 q-2 -3 1 -7 q3 -5 1 -12 Z"/>
      <circle cx="148" cy="206" r="3"/><circle cx="56" cy="200" r="2.4"/>
    </g>
  </g>
  <g class="inku-head">
    <circle cx="100" cy="100" r="66" fill="#fff" stroke="#111" stroke-width="5"/>
    <!-- .scream -->
    <g class="inku-scream-skin">
      <path d="M62 132 Q58 204 100 208 Q142 204 138 132 Z" fill="#b3ab9f" stroke="#111" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="100" cy="100" r="63.5" fill="url(#scream-skin)"/>
      <path d="M64 140 Q62 200 100 205 Q138 200 136 140 Q100 150 64 140 Z" fill="url(#scream-skin)"/>
    </g>
    <!-- side locks -->
    <path d="M35 98 Q28 142 46 154 L48 116 Z" fill="#111"/>
    <path d="M165 98 Q172 142 154 154 L152 116 Z" fill="#111"/>
    <!-- hair + bangs -->
    <path d="M30 112 C22 58 60 22 100 24 C140 22 178 58 170 112 L160 86 L150 100 L142 74 L128 92 L118 68 L104 90 L92 66 L80 92 L70 72 L58 98 L48 82 L40 104 Z" fill="#111"/>
    <path d="M58 50 Q74 38 90 40" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M100 26 C94 4 120 0 117 16" stroke="#111" stroke-width="6" fill="none" stroke-linecap="round"/>
    <!-- secret outfit: cat ears + headband -->
    <g class="inku-secret">
      <path d="M46 60 L36 10 L82 38 Z" fill="#111"/>
      <path d="M50 50 L44 22 L70 39 Z" fill="var(--accent,#e8202a)"/>
      <path d="M154 60 L164 10 L118 38 Z" fill="#111"/>
      <path d="M150 50 L156 22 L130 39 Z" fill="var(--accent,#e8202a)"/>
      <path d="M38 78 Q100 56 162 78 L160 90 Q100 70 40 90 Z" fill="var(--accent,#e8202a)" stroke="#111" stroke-width="3"/>
      <text x="100" y="84" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="sans-serif">INK</text>
    </g>
    <!-- birthday outfit: a Santa hat (Irumii's birthday is on Christmas) -->
    <g class="inku-bday">
      <path d="M46 58 C40 14 78 -20 120 -22 C152 -24 174 -4 181 28 L170 32 C163 14 150 6 139 8 C151 22 157 40 156 58 Z" fill="var(--accent,#e8202a)" stroke="#111" stroke-width="5" stroke-linejoin="round"/>
      <path d="M48 56 C44 26 60 2 86 -12 C70 12 64 34 66 54 Z" fill="url(#tone)" opacity="0.45"/>
      <path d="M38 64 Q100 24 162 64" stroke="#111" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M38 64 Q100 24 162 64" stroke="#fff" stroke-width="20" fill="none" stroke-linecap="round"/>
      <path d="M58 52 q4 -4 8 0 M84 43 q4 -4 8 0 M110 43 q4 -4 8 0 M136 50 q4 -4 8 0" stroke="#111" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <circle cx="177" cy="34" r="14" fill="#fff" stroke="#111" stroke-width="5"/>
      <path d="M171 30 q3 -3 6 0 M176 38 q3 -3 6 0" stroke="#111" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </g>
    <!-- headphones -->
    <path d="M30 104 C24 26 176 26 170 104" stroke="#111" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M30 104 C24 26 176 26 170 104" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="16" y="92" width="24" height="42" rx="11" fill="#fff" stroke="#111" stroke-width="5"/>
    <circle cx="28" cy="113" r="6" fill="var(--accent,#e8202a)"/>
    <rect x="160" y="92" width="24" height="42" rx="11" fill="#fff" stroke="#111" stroke-width="5"/>
    <circle cx="172" cy="113" r="6" fill="var(--accent,#e8202a)"/>
    <!-- eyes -->
    <g class="inku-eye" style="transform-origin:78px 118px">
      <ellipse cx="78" cy="118" rx="10" ry="15" fill="#111"/>
      <circle cx="74" cy="111" r="4.2" fill="#fff"/><circle cx="81" cy="124" r="2" fill="#fff"/>
    </g>
    <g class="inku-eye" style="transform-origin:122px 118px">
      <ellipse cx="122" cy="118" rx="10" ry="15" fill="#111"/>
      <circle cx="118" cy="111" r="4.2" fill="#fff"/><circle cx="125" cy="124" r="2" fill="#fff"/>
    </g>
    <!-- blush -->
    <g class="inku-blush" stroke="var(--accent,#e8202a)" stroke-width="2.5" stroke-linecap="round">
      <path d="M58 138 l5 -6 M65 139 l5 -6 M72 140 l5 -6"/>
      <path d="M124 140 l5 -6 M131 139 l5 -6 M138 138 l5 -6"/>
    </g>
    <!-- mouth -->
    <path class="inku-mouth-closed" d="M93 141 Q96.5 146 100 141 Q103.5 146 107 141" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse class="inku-mouth-open" cx="100" cy="144" rx="6" ry="6" fill="#111"/>
    <!-- .bloody -->
    <g class="inku-blood" fill="#8f0013" stroke="#8f0013" stroke-linecap="round">
      <path d="M73 131 C71 142 74 150 70 162" stroke-width="5" fill="none"/>
      <circle cx="70" cy="166" r="4.6" stroke="none"/>
      <path d="M126 131 C128 144 125 152 129 167" stroke-width="5" fill="none"/>
      <circle cx="129" cy="171" r="4.6" stroke="none"/>
      <path d="M104 147 q2 8 -1 15" stroke-width="3" fill="none"/>
      <circle cx="103" cy="165" r="2.8" stroke="none"/>
      <path d="M140 132 c5 -4 11 0 8 5 c4 3 0 8 -4 6 c-3 4 -9 1 -7 -3 c-4 -2 -1 -8 3 -8 Z" stroke="none"/>
      <circle cx="151" cy="128" r="1.8" stroke="none"/><circle cx="136" cy="146" r="1.5" stroke="none"/>
      <path d="M56 120 c4 -2 7 2 5 5 c-2 3 -7 2 -7 -1 Z" stroke="none"/>
    </g>
    <!-- .scream -->
    <g class="inku-scream">
      <ellipse cx="78" cy="113" rx="18" ry="21" fill="url(#scream-socket)"/>
      <ellipse cx="122" cy="113" rx="18" ry="21" fill="url(#scream-socket)"/>
      <ellipse cx="78" cy="115" rx="8" ry="11" fill="#000"/>
      <ellipse cx="122" cy="115" rx="8" ry="11" fill="#000"/>
      <circle cx="80" cy="112" r="1.4" fill="#d9d2c4" opacity="0.7"/>
      <circle cx="120" cy="112" r="1.4" fill="#d9d2c4" opacity="0.7"/>
      <g stroke="#4a443d" stroke-width="2.6" fill="none" stroke-linecap="round">
        <path d="M58 94 Q72 86 90 99"/><path d="M142 94 Q128 86 110 99"/>
        <path d="M92 100 Q100 106 108 100"/>
        <path d="M96 118 Q100 132 104 118"/>
        <path d="M78 134 Q72 156 80 176"/><path d="M122 134 Q128 156 120 176"/>
      </g>
      <ellipse cx="100" cy="158" rx="24" ry="34" fill="#5c1626" stroke="#111" stroke-width="3.5"/>
      <ellipse cx="100" cy="158" rx="18" ry="28" fill="url(#scream-throat)"/>
      <g clip-path="url(#scream-mouth)" fill="#e9e0c4" stroke="#2a1a14" stroke-width="1.1" stroke-linejoin="round">
        <path d="M78 128 L122 128 L122 137 L118 142 L115 136 L111 143 L107 136 L103 144 L100 137 L97 144 L93 136 L89 143 L85 136 L82 142 L78 137 Z"/>
        <path d="M78 188 L122 188 L122 180 L118 175 L115 181 L111 174 L107 181 L103 173 L100 180 L97 173 L93 181 L89 174 L85 181 L82 175 L78 180 Z"/>
      </g>
    </g>
  </g>
  </g>
</svg>`;

const mounted = [];

export function mountMascot(el) {
  // each Inku gets its own ids: a gradient inside a hidden Inku would blank out the visible ones
  const n = mounted.length + 1;
  el.innerHTML = SVG.replace(/(id="|url\(#)([\w-]+)/g, `$1$2-${n}`);
  mounted.push(el);
  return el;
}

function all(cls, on) {
  mounted.forEach((el) => el.classList.toggle(cls, on));
}

// natural blinking
(function blinkLoop() {
  setTimeout(() => {
    all("blink", true);
    setTimeout(() => all("blink", false), 140);
    blinkLoop();
  }, 2200 + Math.random() * 3200);
})();

/** Called on every beat: bob, tilt the head left/right, pump arms on the strong beat. */
export function bob(n = 0) {
  all("bob", false);
  all("pump", false);
  void document.body.offsetWidth; // restart CSS animations
  all("bob", true);
  all("tilt-l", n % 2 === 0);
  all("tilt-r", n % 2 !== 0);
  if (n % 4 === 0) all("pump", true);
}

/** Little hop (used for PERFECT hits on the title screen). */
export function jump(el) {
  el.classList.remove("jump");
  void el.offsetWidth;
  el.classList.add("jump");
  clearTimeout(el._jumpT);
  el._jumpT = setTimeout(() => el.classList.remove("jump"), 480); // hand the beat-hop back
}

export function setSecret(on) {
  all("secret", on);
}

export function setBirthday(on) {
  all("bday", on);
}

// ---------------- speech bubble ----------------
let bubbleTimer = null;
let talkTimer = null;
let holdUntil = 0;

/**
 * Inku says something.  hold: keep it up (the welcome / birthday greeting),
 * ambient: a background remark that's skipped while a held line is showing.
 */
export function say(text, ms, { hold = false, ambient = false } = {}) {
  const bubble = document.getElementById("bubble");
  if (!bubble) return;
  if (ambient && Date.now() < holdUntil) return;
  bubble.textContent = text;
  bubble.classList.add("show");
  const dock = document.getElementById("mascot-dock");
  dock?.classList.add("awake"); // on phones Inku peeks from the edge; he hops out while talking
  const dur = ms ?? Math.min(9000, 2200 + text.length * 55);
  holdUntil = hold ? Date.now() + dur : 0;
  clearTimeout(bubbleTimer);
  clearInterval(talkTimer);
  let open = false;
  talkTimer = setInterval(() => all("talk", (open = !open)), 120);
  setTimeout(() => { clearInterval(talkTimer); all("talk", false); }, Math.min(dur, 300 + text.length * 40));
  bubbleTimer = setTimeout(() => { bubble.classList.remove("show"); dock?.classList.remove("awake"); }, dur);
}

export const POKES = [
  "Hey! That tickles!",
  "I'm Inku. I'm made of pure ink and JavaScript.",
  "Psst… press ~ to open the terminal.",
  "Have you tried tapping SPACE to the beat?",
  "Irumii is probably reading manga right now.",
  "No spoilers, please. I'm still on that arc.",
  "↑ ↑ ↓ ↓ … I forget the rest. Do you know it?",
  "Okay, okay, I'm awake!",
];
