// A small dotted globe on a 2D canvas. Drag to spin. No dependencies.
// assets/land.json is a flat [lng, lat, lng, lat, ...] list of land points,
// made from magpie's modules/travel-globe/countries-110m.geojson (Natural Earth).

const RAD = Math.PI / 180;
const toVec = (lng, lat) => [
  Math.cos(lat * RAD) * Math.sin(lng * RAD),
  Math.sin(lat * RAD),
  Math.cos(lat * RAD) * Math.cos(lng * RAD),
];

// Points on the great circle from a to b, lifted off the surface in the middle.
function arc(a, b, steps = 70) {
  const w = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const p = Math.sin((1 - t) * w) / Math.sin(w);
    const q = Math.sin(t * w) / Math.sin(w);
    const lift = 1 + Math.sin(t * Math.PI) * w * 0.1;
    return a.map((v, k) => (v * p + b[k] * q) * lift);
  });
}

export function mountGlobe(el, { land, stops, start = -40 }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  el.append(canvas);

  const dots = [];
  for (let i = 0; i < land.length; i += 2) dots.push(toVec(land[i], land[i + 1]));
  const pins = stops.map((s) => ({ v: toVec(s.lng, s.lat), color: s.color }));
  const arcs = pins.slice(1).map((p, i) => ({ pts: arc(pins[i].v, p.v), color: p.color }));

  let w = 0, h = 0, spin = -start * RAD, tilt = 34 * RAD, speed = 0.07;
  let raf = 0, last = 0, drag = null;
  const born = performance.now();

  function draw(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!still && !drag) spin += speed * dt;
    const R = Math.min(w, h) * 0.41;
    const cx = w / 2, cy = h / 2;
    const cs = Math.cos(spin), sn = Math.sin(spin), ct = Math.cos(tilt), st = Math.sin(tilt);
    const project = ([x, y, z]) => {
      const x1 = x * cs + z * sn, z1 = z * cs - x * sn;
      return [cx + x1 * R, cy - (y * ct - z1 * st) * R, y * st + z1 * ct];
    };

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 7);
    ctx.fill();

    ctx.fillStyle = '#1a1a1a';
    const size = R / 125;
    for (const d of dots) {
      const [x, y, z] = project(d);
      if (z <= 0.02) continue;
      const s = size * (0.35 + 0.75 * z);
      ctx.globalAlpha = 0.18 + 0.72 * z;
      ctx.beginPath();
      ctx.arc(x, y, s, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const t = (now - born) / 1000;
    arcs.forEach((a, i) => {
      const grow = still ? 1 : Math.min(Math.max((t - 0.8 - i * 1.5) / 1.6, 0), 1);
      const end = Math.floor(grow * (a.pts.length - 1));
      ctx.strokeStyle = a.color;
      ctx.lineWidth = Math.max(2, R / 110);
      ctx.lineCap = 'round';
      ctx.beginPath();
      let pen = false;
      for (let k = 0; k <= end; k++) {
        const [x, y, z] = project(a.pts[k]);
        // Behind the globe: hidden only where the disc covers it.
        if (z < 0 && Math.hypot(x - cx, y - cy) < R) { pen = false; continue; }
        pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        pen = true;
      }
      if (end > 0) ctx.stroke();
    });

    pins.forEach((p, i) => {
      const [x, y, z] = project(p.v);
      if (z <= 0) return;
      const r = R / 48;
      if (i === pins.length - 1 && !still) {
        const pulse = (t % 2) / 2;
        ctx.globalAlpha = (1 - pulse) * 0.5;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(x, y, r * (1 + pulse * 3), 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
      ctx.stroke();
    });

    if (!still) raf = requestAnimationFrame(draw);
  }

  const size = new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = el.clientWidth;
    h = el.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (still) draw(performance.now());
  });
  size.observe(el);

  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    spin += (e.clientX - drag.x) * 0.006;
    if (e.pointerType === 'mouse') tilt = Math.min(Math.max(tilt + (e.clientY - drag.y) * 0.004, -1.2), 1.2);
    drag = { x: e.clientX, y: e.clientY };
    if (still) draw(performance.now());
  });
  const drop = () => { drag = null; };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);

  if (!still) raf = requestAnimationFrame(draw);
  return () => { cancelAnimationFrame(raf); size.disconnect(); canvas.remove(); };
}
