// =====================================================================
//  Page turning: the current chapter becomes a sheet of paper you can
//  fold back like a real page. You grab a point on its free edge (C) and
//  drag it to P. The page creases along the line halfway between C and P:
//  everything past the crease folds over (we see the blank back of the
//  sheet), and the next chapter shows through where the page lifted away.
//
//  dir = +1  forward: spine on the LEFT, free edge on the right
//  dir = -1  back:    spine on the RIGHT, free edge on the left
// =====================================================================

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SVG = "http://www.w3.org/2000/svg";

const svgEl = (tag, attrs = {}) => {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

// ---------------- tiny 2D geometry helpers ----------------
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
const mul = (a, k) => ({ x: a.x * k, y: a.y * k });
const dot = (a, b) => a.x * b.x + a.y * b.y;
const len = (a) => Math.hypot(a.x, a.y);

/** Keep the part of a polygon on one side of a line (through M; n points to the side we keep). */
function clipHalf(poly, M, n) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const da = dot(sub(a, M), n);
    const db = dot(sub(b, M), n);
    if (da >= 0) out.push(a);
    if ((da >= 0) !== (db >= 0)) out.push(add(a, mul(sub(b, a), da / (da - db))));
  }
  return out;
}

const pts = (poly) => poly.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

/** Lift the page off the book: pin it where it is so it can fold while the next page sits below. */
export function liftPage(pageEl, dir) {
  const main = pageEl.parentElement;
  const cs = getComputedStyle(main);
  const mr = main.getBoundingClientRect();
  const rect = pageEl.getBoundingClientRect();
  const scrollY = window.scrollY;
  const topbar = Math.max(0, document.querySelector(".topbar").getBoundingClientRect().bottom);

  // The sheet = the inside of <main> (between its ink borders).
  const L = mr.left + parseFloat(cs.borderLeftWidth);
  const R = mr.right - parseFloat(cs.borderRightWidth);
  const padTop = parseFloat(cs.paddingTop);
  const top = rect.top - padTop;
  Object.assign(pageEl.style, {
    position: "fixed",
    top: `${top}px`,
    left: `${L}px`,
    width: `${R - L}px`,
    minHeight: `${window.innerHeight - top}px`,
    padding: `${padTop}px ${cs.paddingRight} 60px ${cs.paddingLeft}`,
  });
  pageEl.classList.add("leaf");
  document.body.classList.add("page-turning");

  // One SVG on top draws the folded-over back of the sheet and the shadows.
  const svg = svgEl("svg", { class: "fold-layer", width: "100%", height: "100%", "aria-hidden": "true" });
  svg.innerHTML = `
    <defs>
      <linearGradient id="fold-back" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#cfc8b8"/><stop offset="0.06" stop-color="#e9e3d5"/>
        <stop offset="0.3" stop-color="#fbf8f1"/><stop offset="1" stop-color="#e6e0d2"/>
      </linearGradient>
      <linearGradient id="fold-shadow" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#111" stop-opacity="0.45"/><stop offset="1" stop-color="#111" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="fold-bend" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#111" stop-opacity="0.22"/><stop offset="1" stop-color="#111" stop-opacity="0"/>
      </linearGradient>
      <pattern id="fold-dots" width="7" height="7" patternUnits="userSpaceOnUse">
        <circle cx="3.5" cy="3.5" r="1.1" fill="#111" fill-opacity="0.1"/>
      </pattern>
      <filter id="fold-drop" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="9" flood-color="#111" flood-opacity="0.28"/>
      </filter>
    </defs>`;
  const shadow = svgEl("polygon", { fill: "url(#fold-shadow)" });
  const bend = svgEl("polygon", { fill: "url(#fold-bend)" });
  const flapG = svgEl("g", { filter: "url(#fold-drop)" });
  const flap = svgEl("polygon", { fill: "url(#fold-back)", stroke: "#111", "stroke-width": "2", "stroke-linejoin": "round" });
  const dots = svgEl("polygon", { fill: "url(#fold-dots)" });
  flapG.append(flap, dots);
  svg.append(shadow, bend, flapG);
  document.body.append(svg);

  window.scrollTo(0, 0);
  const T = topbar;
  const B = window.innerHeight;
  const state = {
    el: pageEl, dir, scrollY, top, L, R, T, B, W: R - L,
    spine: dir > 0 ? L : R,
    edge: dir > 0 ? R : L,
    C: null, P: null, p: 0,
    svg, shadow, bend, flap, dots,
  };
  grabAt(state, B); // default: the bottom corner
  return state;
}

/** Where on the free edge the page is held (y in viewport px). The bottom corner is B. */
export function grabAt(state, y) {
  if (!Number.isFinite(y)) y = state.B;
  state.C = { x: state.edge, y: Math.min(state.B, Math.max(state.T, y)) };
  setPoint(state, state.C);
}

/** Move the held point of the page to P (viewport px) and redraw the fold. */
export function setPoint(state, target) {
  const { C, L, R, T, B, W, spine, dir, el, top } = state;
  if (!Number.isFinite(target.x) || !Number.isFinite(target.y) || !Number.isFinite(C.y)) return; // ignore bad pointer data
  let P = { x: target.x, y: target.y };
  // never pull the page the "wrong" way past its own edge
  P.x = dir > 0 ? Math.min(P.x, C.x) : Math.max(P.x, C.x);
  // the spine is glued: the page can't stretch further from its spine corners than it really is
  for (let i = 0; i < 3; i++) {
    for (const S of [{ x: spine, y: T }, { x: spine, y: B }]) {
      const r = len(sub(C, S));
      const d = len(sub(P, S));
      if (d > r) P = add(S, mul(sub(P, S), r / d));
    }
  }
  state.P = P;
  state.p = Math.min(1, Math.max(0, (dir > 0 ? C.x - P.x : P.x - C.x) / (2 * W)));

  const gap = len(sub(C, P));
  const sheet = [{ x: L, y: T }, { x: R, y: T }, { x: R, y: B }, { x: L, y: B }];
  if (gap < 0.5) {
    el.style.clipPath = "";
    for (const poly of [state.shadow, state.bend, state.flap, state.dots]) poly.setAttribute("points", "");
    return;
  }
  const M = mul(add(C, P), 0.5);                 // a point on the crease
  const n = mul(sub(C, P), 1 / gap);             // points from the crease toward the lifted part
  const lifted = clipHalf(sheet, M, n);          // the part that folds over
  const front = clipHalf(sheet, M, mul(n, -1));  // the part still lying flat
  const back = lifted.map((X) => sub(X, mul(n, 2 * dot(sub(X, M), n)))); // mirrored over the crease

  // the page itself: only what's still flat is visible
  el.style.clipPath = front.length
    ? `polygon(${front.map((p) => `${(p.x - L).toFixed(1)}px ${(p.y - top).toFixed(1)}px`).join(", ")})`
    : "polygon(0 0, 0 0, 0 0)";

  const depth = Math.max(1, ...lifted.map((X) => dot(sub(X, M), n)));
  const k = Math.min(1, gap / 80) * (1 - state.p * 0.5); // shadows fade in as the fold opens
  const along = (id, dist, flip) => {
    const g = state.svg.getElementById(id);
    const end = add(M, mul(n, flip * dist));
    g.setAttribute("x1", M.x); g.setAttribute("y1", M.y);
    g.setAttribute("x2", end.x); g.setAttribute("y2", end.y);
  };
  // shadow the folded flap casts on the next page (on the lifted side of the crease)
  along("fold-shadow", Math.min(240, 30 + depth * 0.6), 1);
  state.shadow.setAttribute("points", pts(lifted));
  state.shadow.style.opacity = k;
  // the flat page darkens a little where it starts to bend up
  along("fold-bend", Math.min(90, 20 + depth * 0.3), -1);
  state.bend.setAttribute("points", pts(front));
  state.bend.style.opacity = k;
  // the back of the sheet, lit brighter just past the crease
  along("fold-back", depth, -1);
  state.flap.setAttribute("points", pts(back));
  state.dots.setAttribute("points", pts(back));
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t) => 1 - (1 - t) ** 3;

function run(ms, frame, easing = ease) {
  return new Promise((resolve) => {
    if (reduceMotion || ms <= 0) { frame(1); return resolve(); }
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      frame(easing(t));
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

/** A whole turn on its own (arrows, keys, menu): the bottom corner sweeps up and over. */
export function turnPage(state, ms = 900) {
  const { C, W, dir, B, T } = state;
  const rise = Math.min((B - T) * 0.45, W * 0.55);
  return run(ms, (t) => {
    setPoint(state, {
      x: C.x - dir * 2 * W * t,
      y: C.y - rise * Math.sin(Math.PI * t) ** 0.8,
    });
  });
}

/** Let go of a dragged page: finish the turn (to=1) or let it fall back flat (to=0). */
export function settlePage(state, to, ms) {
  const from = { ...state.P };
  const { C, W, dir } = state;
  const end = to ? { x: C.x - dir * 2 * W, y: C.y } : { ...C };
  return run(ms, (t) => setPoint(state, { x: from.x + (end.x - from.x) * t, y: from.y + (end.y - from.y) * t }), easeOut);
}

/** Put the page back into the book as a normal element. */
export function releasePage(state) {
  const { el } = state;
  el.removeAttribute("style");
  el.classList.remove("leaf");
  document.body.classList.remove("page-turning");
  state.svg.remove();
}
