// Camera shots on the 3D board. Intro: the camera sweeps in from high across the room while the white knight leaps
// in a glowing swirl and lands back on its square. Checkmate: a low close-up that glides down to the fallen king,
// lit by a warm spot, and circles it slowly. Grabbing the camera ends a shot; reduced motion skips them.
import * as THREE from './vendor/three.module.min.js';
import { calm, ease } from './motion3d.js';
import { pieceMaterials, setGlow } from './pieces3d.js';

const INTRO_MS = 3000;
const LEAP = { start: 800, dur: 1500, radius: 0.85, height: 2.3 };
const MATE = { delay: 500, glide: 1500, hold: 4200, height: 1.45, spin: 0.12 };
const CARD_MS = 2700; // checkmate: the result card waits this long so the shot is seen
const Y = new THREE.Vector3(0, 1, 0);

export function createCinema({ camera, controls, scene, fx, home }) {
  const hero = new THREE.SpotLight(0xffd9a0, 0, 16, 0.38, 0.65, 1.1); // warm key on the mated king
  scene.add(hero, hero.target);
  const limits = { min: controls.minDistance, max: controls.maxDistance, polar: controls.maxPolarAngle };
  let shot = null; // {tick(now) -> still running, end(), cardAt}

  function stop(glideHome = false) {
    if (!shot) return;
    const s = shot;
    shot = null;
    s.end();
    Object.assign(controls, { minDistance: limits.min, maxDistance: Math.max(limits.max, controls.maxDistance), maxPolarAngle: limits.polar });
    hero.intensity = 0;
    document.body.classList.remove('cinema');
    if (glideHome) home();
  }
  controls.addEventListener('start', () => stop()); // the player took the camera

  /** Intro. `to`/`target`: the seated view to end on; `knight`: the piece to fly (resting at `rest`), or null. */
  function intro({ to, target, knight, rest }) {
    if (calm()) return;
    stop();
    controls.maxDistance = 200;
    const end = new THREE.Spherical().setFromVector3(to.clone().sub(target));
    const from = new THREE.Spherical(end.radius * 1.8, Math.max(0.35, end.phi - 0.4), end.theta - 1.25);
    const t0 = performance.now();
    const base = rest?.clone(); // its square, not where it is now: pieces are still dropping in at the first frame
    const r0 = knight?.rotation.y ?? 0;
    let glow = null;
    let landed = false;
    const sph = new THREE.Spherical();
    shot = {
      cardAt: 0,
      tick(now) {
        const k = Math.max(0, Math.min(1, (now - t0) / INTRO_MS));
        const e = ease(k);
        sph.set(from.radius + (end.radius - from.radius) * e, from.phi + (end.phi - from.phi) * e, from.theta + (end.theta - from.theta) * e);
        camera.position.setFromSpherical(sph).add(target);
        controls.target.copy(target);
        if (knight) leap(now - t0);
        return k < 1;
      },
      end() {
        if (!knight) return;
        knight.userData.intro = false;
        knight.position.copy(base);
        knight.rotation.set(0, r0, 0);
        setGlow(knight, false);
        glow?.dispose();
      },
    };
    function leap(ms) {
      const u = (ms - LEAP.start) / LEAP.dur;
      if (u < 0) return;
      if (!knight.userData.intro) { // take-off: glow, trail, sparkles
        knight.userData.intro = true;
        glow = Object.assign(pieceMaterials().w.clone(), { emissive: new THREE.Color(0x5fe3ff), emissiveIntensity: 0.6 });
        knight.userData.fx.traverse((o) => { if (o.isMesh) o.material = glow; });
        fx.trail(knight, LEAP.dur / 1000);
        fx.twinkle(base);
      }
      if (u >= 1) {
        if (!landed) { landed = true; knight.position.copy(base); knight.rotation.set(0, r0, 0); setGlow(knight, false); fx.twinkle(base); }
        return;
      }
      const a = ease(u) * Math.PI * 2; // one swirl round the square, rising and falling
      knight.position.set(base.x + Math.sin(a) * LEAP.radius, base.y + Math.sin(Math.PI * u) * LEAP.height, base.z - (1 - Math.cos(a)) * LEAP.radius);
      knight.rotation.set(Math.sin(a) * 0.35, r0 + a, Math.sin(a * 0.5) * 0.25);
      glow.emissiveIntensity = 0.5 + Math.sin(Math.PI * u) * 0.9;
    }
  }

  /**
   * Checkmate close-up on the king at `kp`. With the mating piece at `ap`, an over-the-shoulder shot: the camera stands
   * behind the attacker, looking past it at the king (the attacker's side of the board is the open one; the king's
   * own pieces crowd its side). Returns ms until the result card should show (0 = at once).
   */
  function checkmate(kp, ap = null) {
    if (calm()) return 0;
    stop();
    Object.assign(controls, { minDistance: 1.2, maxPolarAngle: 1.56 });
    document.body.classList.add('cinema');
    hero.position.copy(kp).add(new THREE.Vector3(0.8, 6.5, 1.2));
    hero.target.position.copy(kp);
    const t0 = performance.now() + MATE.delay;
    const fromPos = camera.position.clone();
    const fromT = controls.target.clone();
    const toward = fromPos.clone().sub(kp).setY(0).normalize(); // the side we were watching from
    let side = toward;
    let radius = 3.4;
    const look = kp.clone();
    if (ap) {
      look.lerp(ap, 0.25);
      const back = ap.clone().sub(kp).setY(0).normalize();
      back.lerp(toward, 0.3).normalize(); // turned a little towards the player's seat
      const cam = ap.clone().addScaledVector(back, 2.7);
      side = cam.sub(look).setY(0);
      radius = side.length();
      side.normalize();
    }
    look.y += 0.45;
    const low = new THREE.Vector3();
    shot = {
      cardAt: performance.now() + CARD_MS,
      tick(now) {
        const el = now - t0;
        if (el < 0) return true;
        hero.intensity = 38 * Math.min(1, el / 700);
        const turn = MATE.spin * Math.max(0, el - MATE.glide) / 1000;
        low.copy(side).applyAxisAngle(Y, turn).multiplyScalar(radius).add(look).setY(kp.y + MATE.height);
        const k = ease(Math.min(1, el / MATE.glide));
        camera.position.lerpVectors(fromPos, low, k);
        controls.target.lerpVectors(fromT, look, k);
        return el < MATE.glide + MATE.hold;
      },
      end() {},
    };
    return CARD_MS;
  }

  return {
    intro,
    checkmate,
    /** Drive the camera for this frame; false when no shot is running (the caller's own tweens then apply). */
    tick(now) {
      if (!shot) return false;
      if (!shot.tick(now)) stop(true);
      return true;
    },
    /** End any shot now (a click on the intro title, a new game). */
    skip: () => stop(true),
    /** ms left before a checkmate shot wants the result card, 0 if none. */
    cardDelay: () => (shot?.cardAt ? Math.max(0, shot.cardAt - performance.now()) : 0),
  };
}
