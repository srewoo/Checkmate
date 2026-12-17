// WebGL renderer and image-based lighting for the 3D board.
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

/** Device pixels the 3D canvas may use (about 2560x1600). A full-screen Retina canvas is ~7.5M with 4x MSAA on top;
 * on a GPU shared with other tabs that memory pressure ends in "Metal command buffer execution failed" and a lost context. */
export const PIXEL_BUDGET = 4.2e6;

/** The pixel ratio to render a `w` x `h` (CSS px) canvas at: `want`, lowered until it fits PIXEL_BUDGET. */
export function pixelRatioFor(w, h, want) {
  return Math.max(0.75, Math.min(want, Math.sqrt(PIXEL_BUDGET / Math.max(1, w * h))));
}

export function createRenderer(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  // Store builds skip three.js's shader error check: it waits on every compile and cost ~150 ms of startup. An unpacked
  // (development) copy has no update_url in its manifest and keeps the check, so shader mistakes still surface.
  renderer.debug.checkShaderErrors = !globalThis.chrome?.runtime?.getManifest?.().update_url;
  // supersample 1x screens (pieces are ~30px tall); frame() drops back to native if the GPU can't keep up
  renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1.5), 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; // keeps the walnut brown where ACES pushed it pink
  renderer.toneMappingExposure = 1.08;
  container.append(renderer.domElement);
  return renderer;
}

/** Image-based lighting from a procedural studio room, so lacquer and varnish pick up soft reflections. */
export function environment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const tex = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  return tex;
}
