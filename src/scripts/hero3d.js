// 2.5D hero (Designer: threejs-parallax, extended). N stacked photo planes (full picture + feathered-alpha copies),
// moved by pointer, scroll and a slow idle sway at different rates, with a dolly zoom (near layers grow faster as you
// scroll away) and two depths of drifting dust. Loaded only on desktop pointer devices with WebGL and motion allowed.
import { WebGLRenderer, Scene, PerspectiveCamera, TextureLoader, SRGBColorSpace, PlaneGeometry, MeshBasicMaterial, Mesh, Points, BufferGeometry, Float32BufferAttribute, PointsMaterial, CanvasTexture, AdditiveBlending } from 'three';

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

  const N = texs.length;
  // back -> front. p: pointer travel, s: scroll lift, z: dolly zoom while scrolling, i: idle sway
  const cfg = texs.map((_, i) => { const k = i / (N - 1); return { p: 0.03 + k * 0.3, s: 0.03 + k * 0.5, z: 0.02 + k * 0.16, i: 0.2 + k * 0.8 }; });
  const aspect = texs[0].image.width / texs[0].image.height;
  const geo = new PlaneGeometry(1, 1 / aspect);
  const layers = texs.map((map, i) => {
    const m = new Mesh(geo, new MeshBasicMaterial({ map, transparent: i > 0, depthWrite: false, depthTest: false }));
    m.renderOrder = i; scene.add(m); return m;
  });

  // dust: soft round sprites in two depth groups (behind the front layer and in front of everything)
  const sprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,236,200,.9)'); r.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new CanvasTexture(c); })();
  function dust(count, size, opacity, order) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { pos[i * 3] = (Math.random() - 0.5) * 12; pos[i * 3 + 1] = (Math.random() - 0.5) * 7; pos[i * 3 + 2] = 0; }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    const pts = new Points(g, new PointsMaterial({ map: sprite, size, transparent: true, opacity, depthTest: false, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: true }));
    pts.renderOrder = order; scene.add(pts); return pts;
  }
  const dustBack = dust(70, 0.09, 0.35, 1.5), dustFront = dust(30, 0.2, 0.22, N + 1);

  let W = 1, H = 1, visH = 1, visW = 1, scale = 1;
  function resize() {
    W = container.clientWidth; H = container.clientHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    visH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360); visW = visH * camera.aspect;
    scale = Math.max(visW / 1, visH / (1 / aspect)) * 1.18; // spare room so layers can slide and zoom without showing edges
  }
  resize(); addEventListener('resize', resize);

  let tx = 0, ty = 0, cx = 0, cy = 0, sp = 0, ssp = 0, running = false, visible = true;
  addEventListener('pointermove', (e) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = -(e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  addEventListener('scroll', () => { sp = Math.min(1.2, Math.max(0, scrollY / Math.max(1, hero.offsetHeight))); }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) tick(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

  function tick() {
    if (running || !visible || document.hidden) return; running = true;
    const t0 = performance.now();
    const loop = (now) => {
      if (!visible || document.hidden) { running = false; return; }
      const t = (now - t0) / 1000;
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06; ssp += (sp - ssp) * 0.07;
      camera.rotation.y = cx * 0.035; camera.rotation.x = cy * 0.022;
      layers.forEach((l, i) => {
        const c = cfg[i];
        const sx = Math.sin(t * 0.35 + i) * 0.012 * c.i, sy = Math.cos(t * 0.27 + i * 1.7) * 0.008 * c.i; // idle sway, in screen fractions
        l.position.x = (cx * c.p * 0.14 + sx) * visW;
        l.position.y = (cy * c.p * 0.1 + sy) * visH + ssp * c.s * visH * 0.4;
        const k = scale * (1 + ssp * c.z); l.scale.set(k, k, 1);
      });
      dustBack.position.set(Math.sin(t * 0.12) * 0.4 - cx * 0.25, ssp * 0.4 + Math.sin(t * 0.2) * 0.12, 0);
      dustFront.position.set(Math.cos(t * 0.1) * 0.7 - cx * 0.8, ssp * 1.2 + Math.sin(t * 0.17) * 0.25, 0);
      dustBack.rotation.z = t * 0.004; dustFront.rotation.z = -t * 0.006;
      renderer.render(scene, camera); requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  tick(); hero.classList.add('gl');
  return true;
}
