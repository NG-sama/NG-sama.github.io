// Liquid chrome on a WebGL canvas (magpie: modules/liquid-logo).
// The shader code is a copy of @paper-design/shaders 0.0.78 (Apache-2.0).

import { ShaderMount } from './paper-shaders/shader-mount.js';
import { defaultObjectSizing, ShaderFitOptions } from './paper-shaders/shader-sizing.js';
import { liquidMetalFragmentShader, LiquidMetalShapes } from './paper-shaders/shaders/liquid-metal.js';

export function mountChrome(el, back) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = matchMedia('(max-width: 900px)');
  const n = parseInt(back.slice(1), 16);

  // Beside the card on wide screens, above it on narrow ones.
  const place = () => narrow.matches
    ? { u_scale: 0.95, u_offsetX: 0, u_offsetY: -0.27 }
    : { u_scale: 0.95, u_offsetX: 0.24, u_offsetY: 0 };

  const d = defaultObjectSizing;
  const mount = new ShaderMount(el, liquidMetalFragmentShader, {
    u_colorBack: [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1],
    u_colorTint: [0.9, 0.92, 1, 1],
    u_softness: 0.12,
    u_repetition: 2.4,
    u_shiftRed: 0.25,
    u_shiftBlue: 0.3,
    u_distortion: 0.09,
    u_contour: 0.45,
    u_angle: 70,
    u_shape: LiquidMetalShapes.metaballs,
    u_isImage: false,
    u_imageAspectRatio: 1,
    u_fit: ShaderFitOptions[d.fit],
    u_rotation: d.rotation,
    u_originX: d.originX,
    u_originY: d.originY,
    u_worldWidth: d.worldWidth,
    u_worldHeight: d.worldHeight,
    ...place(),
  }, undefined, still ? 0 : 0.8, 4000, 1, 1920 * 1080);

  const move = () => mount.setUniforms(place());
  narrow.addEventListener('change', move);
  return () => { narrow.removeEventListener('change', move); mount.dispose(); };
}
