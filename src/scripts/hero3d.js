// 2.5D hero: three stacked photo layers on Three.js planes (Designer: threejs-parallax).
// Back layer = whole picture, middle and front = same picture with feathered alpha, moved at different rates by
// pointer and scroll. Loaded only on desktop pointer devices with WebGL and motion allowed; otherwise the
// static <img> underneath stays (and gets a CSS drift).
import { WebGLRenderer, Scene, PerspectiveCamera, TextureLoader, SRGBColorSpace, PlaneGeometry, MeshBasicMaterial, Mesh } from 'three';

export async function mountHero3d(hero, container, urls) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { return false; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  container.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.1, 100); camera.position.z = 5;
  const loader = new TextureLoader();
  const load = (u) => new Promise((res, rej) => loader.load(u, (t) => { t.colorSpace = SRGBColorSpace; res(t); }, undefined, rej));
  let texs;
  try { texs = await Promise.all(urls.map(load)); } catch { renderer.dispose(); canvas.remove(); return false; }

  // [parallax by pointer, scroll drift up] back -> front. Small values: it is a hero, not a toy.
  const cfg = [{ p: 0.05, s: 0.05 }, { p: 0.16, s: 0.22 }, { p: 0.32, s: 0.42 }];
  const aspect = texs[0].image.width / texs[0].image.height;
  const geo = new PlaneGeometry(1, 1 / aspect);
  const layers = texs.map((map, i) => {
    const m = new Mesh(geo, new MeshBasicMaterial({ map, transparent: i > 0, depthWrite: false, depthTest: false }));
    m.renderOrder = i; scene.add(m); return m;
  });

  let W = 1, H = 1, visH = 1, visW = 1, scale = 1;
  function resize() {
    W = container.clientWidth; H = container.clientHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    visH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360); visW = visH * camera.aspect;
    // cover the box with 14% spare so layers can slide without showing edges
    scale = Math.max(visW / 1, visH / (1 / aspect)) * 1.14;
    layers.forEach((l) => l.scale.set(scale, scale, 1));
  }
  resize(); addEventListener('resize', resize);

  let tx = 0, ty = 0, cx = 0, cy = 0, sp = 0, ssp = 0, running = false, visible = true;
  addEventListener('pointermove', (e) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = -(e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  addEventListener('scroll', () => { sp = Math.min(1.2, Math.max(0, scrollY / Math.max(1, hero.offsetHeight))); }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) tick(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

  function tick() {
    if (running || !visible || document.hidden) return; running = true;
    const loop = () => {
      if (!visible || document.hidden) { running = false; return; }
      cx += (tx - cx) * 0.065; cy += (ty - cy) * 0.065; ssp += (sp - ssp) * 0.07;
      camera.rotation.y = cx * 0.03; camera.rotation.x = cy * 0.02;
      layers.forEach((l, i) => { l.position.x = cx * cfg[i].p * visW * 0.12; l.position.y = cy * cfg[i].p * visH * 0.1 + ssp * cfg[i].s * visH * 0.35; });
      renderer.render(scene, camera); requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  tick(); hero.classList.add('gl');
  return true;
}
