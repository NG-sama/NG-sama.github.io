// Framework-free reconstruction of Motion+'s "Curtains: Clip wipe" page-transition
// effect, reverse-engineered from https://examples.motion.dev/react/curtains-clip-wipe
// See ANALYSIS.md for how these numbers were derived.

const EASING = "cubic-bezier(0.76, 0, 0.24, 1)";
const DURATION = 500; // ms, per phase
const HOLD = 66; // ms, gap between phases (when you swap page content)

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Builds the phase-1 (wipe in / cover) clip-path string for progress p (0..1), pre-eased. */
function wipeInPath(p, w, h) {
  const x = lerp(-0.16 * w, w, p);
  const ctrl = x + 0.32 * w;
  const cy = h / 2;
  return `path("M 0 0 L ${x} 0 Q ${ctrl} ${cy} ${x} ${h} L 0 ${h} Z")`;
}

/** Builds the phase-2 (wipe out / reveal) clip-path string for progress p (0..1), pre-eased. */
function wipeOutPath(p, w, h) {
  const x = lerp(-0.16 * w, w, p);
  const ctrl = x + 0.32 * w;
  const cy = h / 2;
  return `path("M ${x} 0 Q ${ctrl} ${cy} ${x} ${h} L ${w} ${h} L ${w} 0 Z")`;
}

/**
 * Plays the full curtains clip-wipe transition.
 * @param {string} color - CSS color for the curtain (e.g. the destination page's tint)
 * @param {() => void} onCovered - called at full coverage; swap your page content here
 * @returns {Promise<void>} resolves once the curtain has fully retracted
 */
export function playCurtainsTransition(color, onCovered) {
  // Under reduced motion, swap the content at once and skip the full-screen wipe.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    onCovered?.();
    return Promise.resolve();
  }

  const overlay = document.createElement("div");
  overlay.setAttribute("data-motion-curtains", "");
  overlay.setAttribute("aria-hidden", "true");
  overlay.popover = "manual";
  Object.assign(overlay.style, {
    position: "fixed",
    margin: "0",
    padding: "0",
    border: "0",
    inset: "0",
    width: "100vw",
    height: "100vh",
    maxWidth: "none",
    maxHeight: "none",
    background: "transparent",
    overflow: "hidden",
  });

  const curtain = document.createElement("div");
  curtain.className = "motion-curtain";
  Object.assign(curtain.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    willChange: "clip-path",
    background: color,
  });

  overlay.appendChild(curtain);
  document.body.appendChild(overlay);
  overlay.showPopover();

  const w = window.innerWidth;
  const h = window.innerHeight;
  const STEPS = 60; // sample density for the keyframe list

  const inKeyframes = Array.from({ length: STEPS + 1 }, (_, i) => ({
    clipPath: wipeInPath(i / STEPS, w, h),
  }));
  const outKeyframes = Array.from({ length: STEPS + 1 }, (_, i) => ({
    clipPath: wipeOutPath(i / STEPS, w, h),
  }));

  return new Promise((resolve) => {
    const animIn = curtain.animate(inKeyframes, {
      duration: DURATION,
      easing: EASING,
      fill: "both",
    });

    animIn.onfinish = () => {
      onCovered?.();
      setTimeout(() => {
        const animOut = curtain.animate(outKeyframes, {
          duration: DURATION,
          easing: EASING,
          fill: "both",
        });
        animOut.onfinish = () => {
          overlay.hidePopover();
          overlay.remove();
          resolve();
        };
      }, HOLD);
    };
  });
}
