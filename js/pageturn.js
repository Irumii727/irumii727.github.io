// =====================================================================
//  Page turning: the current chapter becomes a paper "leaf" that bends
//  over its spine in 3D, revealing the next chapter underneath.
//
//  dir = +1  forward: spine on the LEFT, you pull the right edge leftwards
//  dir = -1  back:    spine on the RIGHT, you pull the left edge rightwards
// =====================================================================

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SIDE_PAD = 20; // matches main's side padding, so the leaf looks like a full sheet

/** Lift the page off the book: pin it in place so it can turn while the next page sits below. */
export function liftPage(pageEl, dir) {
  const H = Math.max(0, document.querySelector(".topbar").getBoundingClientRect().bottom);
  const rect = pageEl.getBoundingClientRect();
  const scrollY = window.scrollY;

  // Pin the page exactly where it is on screen right now (it may be scrolled).
  const PAD_TOP = 26; // main's top padding, so the sheet starts above the chapter title
  const left = rect.left - SIDE_PAD;
  const width = rect.width + SIDE_PAD * 2;
  const top = rect.top - PAD_TOP;
  // Hinge/perspective centred on the part of the page you can actually see.
  const originY = (H + window.innerHeight) / 2 - top;
  Object.assign(pageEl.style, {
    position: "fixed",
    top: `${top}px`,
    left: `${left}px`,
    width: `${width}px`,
    padding: `${PAD_TOP}px ${SIDE_PAD}px 60px`,
    transformOrigin: `${dir > 0 ? "0" : "100%"} ${originY}px`,
  });
  pageEl.classList.add("leaf", dir > 0 ? "leaf-fwd" : "leaf-bwd");

  const shade = document.createElement("div");
  shade.className = "leaf-shade";
  pageEl.appendChild(shade);
  const back = document.createElement("div");
  back.className = "leaf-back";
  pageEl.appendChild(back);

  const shadow = document.createElement("div");
  shadow.className = `turn-shadow ${dir > 0 ? "fwd" : "bwd"}`;
  shadow.style.cssText = `top:${H}px;left:${left}px;width:${width}px;height:${window.innerHeight - H}px`;
  document.body.appendChild(shadow);

  window.scrollTo(0, 0);
  const state = { el: pageEl, dir, scrollY, left, width, shade, back, shadow, p: 0 };
  setProgress(state, 0);
  return state;
}

/** p = 0 (flat) … 1 (fully turned over). */
export function setProgress(state, p) {
  p = Math.min(1, Math.max(0, p));
  state.p = p;
  const angle = 180 * p * (state.dir > 0 ? -1 : 1);
  // a slight lift + skew while mid-turn makes it feel like bending paper rather than a rigid card
  const lift = Math.sin(p * Math.PI);
  state.el.style.transform =
    `perspective(2400px) rotateY(${angle}deg) translateZ(${lift * 30}px) skewY(${state.dir * lift * -1.5}deg)`;
  state.el.style.setProperty("--p", p.toFixed(3));
  state.el.style.setProperty("--lift", lift.toFixed(3));
  state.el.classList.toggle("showing-back", p > 0.5);
  // shadow the lifted page casts on the next page, just past its moving edge
  state.shadow.style.setProperty("--edge", `${(Math.cos(Math.PI * p) * state.width).toFixed(1)}px`);
  state.shadow.style.setProperty("--s", (lift * 0.32).toFixed(3));
}

/** Where the pointer is → how far the page is turned (the page edge follows the pointer). */
export function progressFromX(state, x) {
  const { left, width, dir } = state;
  const c = dir > 0 ? (x - left) / width : (left + width - x) / width; // cos(angle)
  return Math.acos(Math.min(1, Math.max(-1, c))) / Math.PI;
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Animate the turn from the current progress to `to`. */
export function animateTo(state, to, ms = 700) {
  const from = state.p;
  if (reduceMotion || ms <= 0 || from === to) {
    setProgress(state, to);
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      setProgress(state, from + (to - from) * ease(t));
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

/** Put the page back into the book (after a finished or cancelled turn). */
export function releasePage(state) {
  const { el } = state;
  el.removeAttribute("style");
  el.classList.remove("leaf", "leaf-fwd", "leaf-bwd", "showing-back");
  state.shade.remove();
  state.back.remove();
  state.shadow.remove();
}
