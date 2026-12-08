// =====================================================================
//  Inku — the site's original ink mascot. Drawn 100% in SVG code.
//  .blink closes the eyes, .talk opens the mouth, .secret adds the
//  bonus outfit (unlocked by the Konami code).
// =====================================================================

const SVG = `
<svg class="inku" viewBox="0 0 200 245" role="img" aria-label="Inku, the site mascot">
  <defs>
    <pattern id="tone" width="6" height="6" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.3" fill="#111"/>
    </pattern>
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
  </g>
  <g class="inku-head">
    <circle cx="100" cy="100" r="66" fill="#fff" stroke="#111" stroke-width="5"/>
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
    <g stroke="var(--accent,#e8202a)" stroke-width="2.5" stroke-linecap="round">
      <path d="M58 138 l5 -6 M65 139 l5 -6 M72 140 l5 -6"/>
      <path d="M124 140 l5 -6 M131 139 l5 -6 M138 138 l5 -6"/>
    </g>
    <!-- mouth -->
    <path class="inku-mouth-closed" d="M93 141 Q96.5 146 100 141 Q103.5 146 107 141" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse class="inku-mouth-open" cx="100" cy="144" rx="6" ry="6" fill="#111"/>
  </g>
  </g>
</svg>`;

const mounted = [];

export function mountMascot(el) {
  el.innerHTML = SVG;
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
