/* FRAGRANCES NOTWANE — 3D (Three.js): First Spray hero + Scent Studio */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const FN = window.FN = window.FN || {};
const isMobile = matchMedia('(max-width: 760px)').matches;
const reduce = document.documentElement.classList.contains('reduce');

function webglOK() { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }

function makeRenderer(canvas, alpha = false) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  return r;
}
function envFor(renderer, scene) { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(renderer), 0.04).texture; pm.dispose(); }

const ROSE_GOLD = new THREE.MeshStandardMaterial({ color: 0xD49A85, metalness: 1, roughness: 0.22 });

/* ---------- Luxury flacon ---------- */
function roundedRect(w, h, r) {
  const s = new THREE.Shape(); const x = -w / 2, y = 0;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function buildBottle({ liquid = 0xC9894E, level = 0.82, label = null } = {}) {
  const g = new THREE.Group();
  const W = 1.5, H = 1.95, D = 0.62, bev = 0.12;
  const bodyGeo = new THREE.ExtrudeGeometry(roundedRect(W, H, 0.22), { depth: D, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 6, curveSegments: 16 });
  bodyGeo.translate(0, 0, -D / 2);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.7, ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.02, attenuationColor: new THREE.Color(0xF6E9E2), attenuationDistance: 4, envMapIntensity: 1.1, specularIntensity: 1, dispersion: 0.4 });
  const body = new THREE.Mesh(bodyGeo, glass); g.add(body);
  // thick glass base
  const baseGeo = new THREE.ExtrudeGeometry(roundedRect(W - 0.08, 0.28, 0.12), { depth: D - 0.04, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 4 });
  baseGeo.translate(0, 0.02, -(D - 0.04) / 2);
  const baseMat = glass.clone(); baseMat.thickness = 2; baseMat.attenuationDistance = 0.9;
  g.add(new THREE.Mesh(baseGeo, baseMat));
  // liquid (pivot at bottom so we can scale for size/level)
  const liqH = H - 0.5;
  const liqGeo = new THREE.ExtrudeGeometry(roundedRect(W - 0.22, liqH, 0.14), { depth: D - 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3 });
  liqGeo.translate(0, 0, -(D - 0.16) / 2);
  const liqMat = new THREE.MeshPhysicalMaterial({ color: liquid, roughness: 0.15, metalness: 0, transmission: 0, transparent: true, opacity: 0.78, clearcoat: 0.6, emissive: new THREE.Color(liquid), emissiveIntensity: 0.18, envMapIntensity: 0.9, depthWrite: false });
  const liq = new THREE.Mesh(liqGeo, liqMat); liq.position.y = 0.33; liq.scale.y = level; g.add(liq);
  // neck collar + atomiser
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.2, 48), ROSE_GOLD); collar.position.y = H + bev + 0.08; g.add(collar);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 32), ROSE_GOLD); neck.position.y = H + bev + 0.24; g.add(neck);
  const act = new THREE.Group(); act.position.y = H + bev + 0.3; g.add(act);
  const button = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 48), ROSE_GOLD); button.position.y = 0.13; act.add(button);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 48), new THREE.MeshStandardMaterial({ color: 0xF0C8B7, metalness: 1, roughness: 0.12 })); top.position.y = 0.27; act.add(top);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0x1a1414, roughness: 0.6 })); nozzle.rotation.z = Math.PI / 2; nozzle.position.set(0.2, 0.17, 0); act.add(nozzle);
  // engraved label plate
  if (label) {
    const tex = labelTexture(label);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.52), new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.4, metalness: 0.2, clearcoat: 0.6 }));
    plate.position.set(0, H * 0.52, D / 2 + bev + 0.006); g.add(plate);
  }
  g.userData = { act, liq, liqMat, nozzleLocal: new THREE.Vector3(0.24, H + bev + 0.47, 0), height: H + bev + 0.6 };
  return g;
}
function labelTexture({ brand = 'FRAGRANCES NOTWANE', name = 'Nº 01', meta = 'EAU DE PARFUM · 100 ML' }) {
  const c = document.createElement('canvas'); c.width = 760; c.height = 416; const x = c.getContext('2d');
  x.fillStyle = 'rgba(247,240,234,0.92)'; x.fillRect(0, 0, 760, 416);
  x.strokeStyle = '#D49A85'; x.lineWidth = 3; x.strokeRect(18, 18, 724, 380); x.lineWidth = 1; x.strokeRect(30, 30, 700, 356);
  x.fillStyle = '#84683A'; x.textAlign = 'center'; x.font = '500 30px "IBM Plex Mono", monospace'; x.fillText(brand.toUpperCase().slice(0, 30), 380, 100);
  x.fillStyle = '#12100D'; x.font = 'italic 400 76px "Cormorant Garamond", Georgia, serif';
  const nm = name.length > 22 ? name.slice(0, 21) + '…' : name; x.fillText(nm, 380, 230);
  x.fillStyle = '#5E5550'; x.font = '400 26px "IBM Plex Mono", monospace'; x.fillText(meta.toUpperCase(), 380, 320);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function softSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
const ease = t => 1 - Math.pow(1 - t, 3);
const clamp01 = v => Math.max(0, Math.min(1, v));
const seg = (p, a, b) => clamp01((p - a) / (b - a));

/* ---------- HERO: The First Spray ---------- */
function hero(canvas, opts = {}) {
  const renderer = makeRenderer(canvas, false);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0E0C0C);
  scene.fog = new THREE.Fog(0x0E0C0C, 12, 26);
  envFor(renderer, scene);
  scene.environmentIntensity = 0.55;
  // dark backdrop with a soft rose glow so the glass has something to refract
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const g = x.createRadialGradient(256, 230, 0, 256, 256, 256); g.addColorStop(0, 'rgba(120,70,66,1)'); g.addColorStop(.35, 'rgba(60,34,34,1)'); g.addColorStop(1, 'rgba(14,12,12,1)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: glowTex, fog: false })); backdrop.position.set(0, 0.5, -7); scene.add(backdrop);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100); cam.position.set(0, 1.5, 9.5);
  const bottle = buildBottle({ liquid: 0xB9733F, level: 0.84, label: opts.label });
  bottle.position.y = -1; scene.add(bottle);
  // light beam (fake volumetric cone)
  const beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uO: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform float uO; varying vec2 vUv; void main(){ float a = pow(vUv.y, 1.6) * (1.0 - abs(vUv.x-0.5)*1.6) * 0.22 * uO; gl_FragColor = vec4(1.0,0.92,0.78,a); }' });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.2, 9, 48, 1, true), beamMat); beam.position.set(1.75, 3.4, -0.5); beam.rotation.z = 0.06; scene.add(beam);
  const spot = new THREE.SpotLight(0xfff1d6, 0, 30, 0.42, 0.7, 1.2); spot.position.set(0.5, 9, 2); spot.target = bottle; scene.add(spot);
  const rim = new THREE.DirectionalLight(0xE6D3A8, 0); rim.position.set(-4, 3, -4); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.08));
  // glass plinth
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 0.34, 96), new THREE.MeshPhysicalMaterial({ color: 0xEFE6D4, roughness: 0.22, transmission: 0.85, thickness: 1.2, ior: 1.45, clearcoat: 1, envMapIntensity: 1 }));
  plinth.position.y = -3.6; scene.add(plinth);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.012, 8, 128), ROSE_GOLD); ring.rotation.x = Math.PI / 2; ring.position.y = -3.43; scene.add(ring);

  // mist particles
  const N = isMobile ? 1400 : 3600;
  const pos = new Float32Array(N * 3), spread = new Float32Array(N * 3), pyr = new Float32Array(N * 3), seed = new Float32Array(N);
  const tiers = [{ y: 2.15, w: 1.1 }, { y: 0.85, w: 2.3 }, { y: -0.45, w: 3.5 }];
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 0.9 - 0.45, d = 1.2 + Math.random() * 6.5;
    spread[i * 3] = Math.cos(a) * d + 0.2; spread[i * 3 + 1] = Math.sin(a) * d * 0.55 + 1.2 + (Math.random() - .5) * 1.5; spread[i * 3 + 2] = (Math.random() - .5) * 3;
    const t = tiers[i % 3]; const u = Math.random() * 2 - 1;
    pyr[i * 3] = u * t.w + (Math.random() - .5) * .12; pyr[i * 3 + 1] = t.y + (Math.random() - .5) * 0.38 * (1 - Math.abs(u) * .4); pyr[i * 3 + 2] = -1.4 + (Math.random() - .5) * .8;
    seed[i] = Math.random();
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('aSpread', new THREE.BufferAttribute(spread, 3)); pg.setAttribute('aPyr', new THREE.BufferAttribute(pyr, 3)); pg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const pMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uSpray: { value: 0 }, uForm: { value: 0 }, uFade: { value: 1 }, uTime: { value: 0 }, uNoz: { value: new THREE.Vector3() }, uPtr: { value: new THREE.Vector3(99, 99, 0) }, uTex: { value: softSprite() }, uSize: { value: (isMobile ? 70 : 88) * renderer.getPixelRatio() }, uCol: { value: new THREE.Color(0xF3DCD2) } },
    vertexShader: `uniform float uSpray,uForm,uTime,uSize; uniform vec3 uNoz,uPtr; attribute vec3 aSpread,aPyr; attribute float aSeed; varying float vA;
      void main(){ float d = clamp((uSpray - aSeed*0.35)/0.65, 0.0, 1.0); float e = 1.0 - pow(1.0-d, 3.0);
        vec3 p = mix(uNoz, aSpread, e);
        p += vec3(sin(uTime*0.6+aSeed*40.0), cos(uTime*0.5+aSeed*30.0), sin(uTime*0.4+aSeed*20.0)) * 0.18 * e;
        p = mix(p, aPyr + vec3(sin(uTime*0.8+aSeed*60.0)*0.05, cos(uTime*0.7+aSeed*50.0)*0.04, 0.0), smoothstep(0.0,1.0,uForm));
        vec3 dv = p - uPtr; float dl = length(dv.xy); p.xy += normalize(dv.xy + 1e-4) * smoothstep(1.4, 0.0, dl) * 0.55;
        vA = (d > 0.0 ? 1.0 : 0.0) * (0.25 + 0.75*aSeed) * (1.0 - smoothstep(0.85,1.0,d)*0.25*(1.0-uForm));
        vec4 mv = modelViewMatrix * vec4(p,1.0); gl_PointSize = uSize * (0.35 + aSeed) / -mv.z * (1.0 + (1.0-e)*0.5); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'uniform sampler2D uTex; uniform float uFade; uniform vec3 uCol; varying float vA; void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(uCol, t.a * vA * 0.75 * uFade); }' });
  const points = new THREE.Points(pg, pMat); points.frustumCulled = false; scene.add(points);

  let prog = 0, target = 0, W = 1, H = 1, running = true, t0 = performance.now();
  const ptr = new THREE.Vector2(9, 9), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
  function resize() { const r = canvas.getBoundingClientRect(); W = r.width; H = r.height; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); const narrow = W / H < 0.8; cam.position.z = narrow ? 14 : 9.5; }
  resize(); addEventListener('resize', resize);
  canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }, { passive: true });
  canvas.addEventListener('pointerleave', () => ptr.set(9, 9));
  const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) loop(); }); io.observe(canvas);
  const noz = new THREE.Vector3();
  function frame() {
    const time = (performance.now() - t0) / 1000;
    prog += (target - prog) * 0.08;
    const p = reduce ? 1 : prog;
    const intro = ease(seg(p, 0, 0.1));
    beamMat.uniforms.uO.value = intro * (1 - seg(p, 0.86, 1) * 0.5); beam.position.x = bottle.position.x;
    spot.intensity = 160 * intro; rim.intensity = 2.6 * intro; backdrop.material.color.setScalar(0.35 + 0.65 * intro);
    renderer.toneMappingExposure = 0.6 + 0.5 * intro;
    const turn = ease(seg(p, 0.08, 0.36));
    bottle.rotation.y = -0.5 + turn * Math.PI * 1.6 + Math.sin(time * 0.3) * 0.06 + (p > 0.5 ? (p - 0.5) * 0.8 : 0);
    bottle.rotation.x = Math.sin(time * 0.4) * 0.03;
    const press = seg(p, 0.36, 0.4) - seg(p, 0.42, 0.46);
    bottle.userData.act.position.y = bottle.userData.act.userData.y0 - press * 0.08;
    const settle = ease(seg(p, 0.8, 1));
    const narrow = W / H < 0.8;
    bottle.position.y = -1 + Math.sin(time * 0.8) * 0.05 * (1 - settle) - settle * 1.2;
    const side = narrow ? 0 : 1.75 * (1 - ease(seg(p, 0.5, 0.62)));
    bottle.position.x = side + (narrow ? 0 : ease(seg(p, 0.86, 1)) * 1.6);
    plinth.position.x = ring.position.x = bottle.position.x;
    bottle.scale.setScalar(1 - seg(p, 0.55, 0.75) * 0.18 + settle * 0.18);
    plinth.position.y = -3.6 - (1 - settle) * 2.5; ring.position.y = plinth.position.y + 0.17;
    plinth.material.opacity = settle;
    bottle.updateMatrixWorld(); noz.copy(bottle.userData.nozzleLocal); bottle.localToWorld(noz);
    pMat.uniforms.uNoz.value.copy(noz);
    pMat.uniforms.uSpray.value = seg(p, 0.39, 0.6);
    pMat.uniforms.uForm.value = ease(seg(p, 0.58, 0.76));
    pMat.uniforms.uFade.value = 1 - seg(p, 0.82, 0.97) * 0.85;
    pMat.uniforms.uTime.value = time;
    if (ptr.x < 5) { ray.setFromCamera(ptr, cam); ray.ray.intersectPlane(plane, hit); pMat.uniforms.uPtr.value.copy(hit); } else pMat.uniforms.uPtr.value.set(99, 99, 0);
    cam.position.y = 1.5 - settle * 1.4; cam.lookAt(0, 0.3 - settle * 1.3, 0);
    renderer.render(scene, cam);
  }
  bottle.userData.act.userData.y0 = bottle.userData.act.position.y;
  let raf = 0;
  function loop() { cancelAnimationFrame(raf); if (!running) return; frame(); raf = requestAnimationFrame(loop); }
  loop();
  return {
    set progress(v) { target = v; },
    setColor(hex) { pMat.uniforms.uCol.value.set(hex); },
    project(v3) { const v = v3.clone().project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; },
    tierScreen() { return tiers.map(t => this.project(new THREE.Vector3(0, t.y, -1.4))); },
  };
}

/* ---------- STUDIO: gift scene ---------- */
const BOX_COLORS = { ivory: 0xF3ECE3, onyx: 0x1B1716, rose: 0xC98B85 };
const RIBBON_COLORS = { rose: 0xB76E79, champagne: 0xE9D3BF, black: 0x141111, ivory: 0xF7F1EA };
function studio(canvas) {
  const renderer = makeRenderer(canvas, true);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); envFor(renderer, scene);
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100); cam.position.set(4.6, 3.6, 7.2);
  const controls = new OrbitControls(cam, canvas); controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 5; controls.maxDistance = 13; controls.maxPolarAngle = Math.PI * 0.48; controls.target.set(0, 0.9, 0); controls.autoRotate = !reduce; controls.autoRotateSpeed = 0.5;
  const key = new THREE.DirectionalLight(0xfff1ea, 2.2); key.position.set(4, 8, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -6; key.shadow.camera.right = 6; key.shadow.camera.top = 6; key.shadow.camera.bottom = -6; key.shadow.radius = 6; scene.add(key);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  // atelier table
  const table = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 0.2, 96), new THREE.MeshStandardMaterial({ color: 0xE9DDD3, roughness: 0.55, metalness: 0.05 }));
  table.position.y = -0.1; table.receiveShadow = true; scene.add(table);
  // perfumer's organ (curved tiers of vials)
  const organ = new THREE.Group(); scene.add(organ);
  const vialGlass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0.05, thickness: 0.2, ior: 1.5 });
  const liqCols = [0xE8C47A, 0xC98A4B, 0xB76E79, 0x8E9E2E, 0x3F8C93, 0x7A5532, 0xE3A867, 0xF2D9B8];
  for (let tier = 0; tier < 3; tier++) {
    const R = 4.4 + tier * 0.35, y = 0.6 + tier * 0.75, n = 16 + tier * 3;
    const shelf = new THREE.Mesh(new THREE.TorusGeometry(R, 0.05, 8, 80, Math.PI * 0.9), new THREE.MeshStandardMaterial({ color: 0x6E4A3A, roughness: 0.6 }));
    shelf.rotation.x = Math.PI / 2; shelf.rotation.z = Math.PI * 0.55; shelf.position.y = y - 0.02; organ.add(shelf);
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 0.55 + (i / (n - 1)) * Math.PI * 0.9; const vg = new THREE.Group(); vg.position.set(Math.cos(a) * R, y, -Math.sin(a) * R);
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.42, 16), vialGlass); v.position.y = 0.21; vg.add(v);
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.26, 12), new THREE.MeshStandardMaterial({ color: liqCols[(i + tier) % liqCols.length], roughness: .2, transparent: true, opacity: .85 })); l.position.y = 0.15; vg.add(l);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 12), ROSE_GOLD); c.position.y = 0.46; vg.add(c);
      organ.add(vg);
    }
  }
  // gift box
  const boxMat = new THREE.MeshStandardMaterial({ color: BOX_COLORS.ivory, roughness: 0.62, metalness: 0.0 });
  const innerMat = new THREE.MeshStandardMaterial({ color: 0xE9D3BF, roughness: 0.9 });
  const BW = 2.6, BD = 2.0, BH = 1.05;
  const base = new THREE.Group(); scene.add(base);
  const walls = [[BW, BH, 0.06, 0, BH / 2, BD / 2], [BW, BH, 0.06, 0, BH / 2, -BD / 2], [0.06, BH, BD, BW / 2, BH / 2, 0], [0.06, BH, BD, -BW / 2, BH / 2, 0], [BW, 0.06, BD, 0, 0.03, 0]];
  walls.forEach(w => { const m = new THREE.Mesh(new THREE.BoxGeometry(w[0], w[1], w[2]), boxMat); m.position.set(w[3], w[4], w[5]); m.castShadow = m.receiveShadow = true; base.add(m); });
  const bed = new THREE.Mesh(new THREE.BoxGeometry(BW - 0.12, 0.4, BD - 0.12), innerMat); bed.position.y = 0.26; base.add(bed);
  const lid = new THREE.Group(); scene.add(lid);
  const lidBox = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.1, 0.32, BD + 0.1), boxMat); lidBox.castShadow = true; lid.add(lidBox);
  const ribbonMat = new THREE.MeshStandardMaterial({ color: RIBBON_COLORS.rose, roughness: 0.32, metalness: 0.25 });
  const ribbon = new THREE.Group(); lid.add(ribbon);
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.14, 0.34, 0.22), ribbonMat); const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, BD + 0.14), ribbonMat); ribbon.add(r1, r2);
  const bow = new THREE.Group(); bow.position.y = 0.22; ribbon.add(bow);
  [-1, 1].forEach(s => { const loop = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 12, 40), ribbonMat); loop.scale.set(1.3, 0.75, 1); loop.position.set(s * 0.32, 0.06, 0); loop.rotation.set(Math.PI / 2.3, 0, s * 0.35); bow.add(loop); const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.62), ribbonMat); tail.position.set(s * 0.2, -0.05, 0.3); tail.rotation.y = s * 0.5; bow.add(tail); });
  // FN wax seal
  const sealTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#8A3B44'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,220,210,.5)'; x.lineWidth = 4; x.beginPath(); x.arc(128, 128, 96, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,225,215,.85)'; x.font = '400 104px "Cormorant Garamond", Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FN', 128, 136); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sealMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: sealTex, roughness: 0.45, metalness: 0.1 });
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.06, 40), [new THREE.MeshStandardMaterial({ color: 0x7A2F38, roughness: .5 }), sealMat, sealMat]); seal.position.set(0, 0.36, 0); bow.add(seal);
  // message card
  const cardCanvas = document.createElement('canvas'); cardCanvas.width = 1024; cardCanvas.height = 640;
  const cardTex = new THREE.CanvasTexture(cardCanvas); cardTex.colorSpace = THREE.SRGBColorSpace; cardTex.anisotropy = 4;
  const card = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.012, 1.0), [new THREE.MeshStandardMaterial({ color: 0xFBF7F2 }), new THREE.MeshStandardMaterial({ color: 0xFBF7F2 }), new THREE.MeshStandardMaterial({ map: cardTex, roughness: .8 }), new THREE.MeshStandardMaterial({ color: 0xFBF7F2 }), new THREE.MeshStandardMaterial({ color: 0xFBF7F2 }), new THREE.MeshStandardMaterial({ color: 0xFBF7F2 })]);
  card.position.set(2.3, 0.01, 1.3); card.rotation.y = -0.35; card.castShadow = true; scene.add(card);
  function drawCard(msg, from) {
    const x = cardCanvas.getContext('2d'); x.fillStyle = '#FBF7F2'; x.fillRect(0, 0, 1024, 640);
    x.strokeStyle = '#C9958F'; x.lineWidth = 3; x.strokeRect(28, 28, 968, 584);
    x.fillStyle = '#84683A'; x.font = '500 26px "IBM Plex Mono", monospace'; x.textAlign = 'center'; x.fillText('FRAGRANCES NOTWANE', 512, 92);
    x.fillStyle = '#2A2220'; x.font = '62px "Pinyon Script", "Great Vibes", cursive'; x.textAlign = 'left';
    const words = (msg || 'Your message, written by hand…').split(/\s+/); let line = '', y = 210;
    for (const w of words) { const test = line ? line + ' ' + w : w; if (x.measureText(test).width > 860) { x.fillText(line, 82, y); line = w; y += 78; if (y > 520) break; } else line = test; }
    if (y <= 520) x.fillText(line, 82, y);
    if (from) { x.textAlign = 'right'; x.font = '52px "Pinyon Script", "Great Vibes", cursive'; x.fillText('— ' + from, 940, 570); }
    cardTex.needsUpdate = true;
  }
  drawCard('', '');
  // bottle
  let bottle = buildBottle({ liquid: 0xC9894E, level: 0.8, label: { brand: 'Fragrances Notwane', name: 'Your scent', meta: 'Eau de Parfum' } });
  bottle.scale.setScalar(0.62); bottle.position.set(0, 0.46, 0); bottle.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(bottle);
  // state
  const st = { open: 1, openT: 1, drop: 1, dropT: 1, tie: 0, tieT: 1 };
  lid.position.set(0, BH + 0.16, 0);
  function resize() { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); cam.position.setLength(r.width / r.height < .8 ? 13.5 : 11.2); }
  resize(); addEventListener('resize', resize);
  let running = true; const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) loop(); }); io.observe(canvas);
  canvas.addEventListener('pointerdown', () => { controls.autoRotate = false; });
  function frame() {
    controls.update();
    st.open += (st.openT - st.open) * 0.07; st.drop += (st.dropT - st.drop) * 0.06; st.tie += (st.tieT - st.tie) * 0.05;
    // lid: open = lifted & tilted behind the box, closed = on top
    lid.position.set(0, BH + 0.16 + st.open * 0.9, -st.open * 1.9); lid.rotation.x = -st.open * 1.15;
    bottle.position.y = 0.46 + (1 - st.drop) * 3.2; bottle.rotation.y = (1 - st.drop) * 1.4 + 0.2;
    bottle.visible = st.open > 0.25 || st.drop < .9;
    const tScale = Math.max(0.001, st.tie);
    r1.scale.x = tScale; r2.scale.z = Math.max(0.001, clamp01(st.tie * 1.4 - 0.2)); bow.scale.setScalar(Math.max(0.001, clamp01(st.tie * 2 - 1)));
    renderer.render(scene, cam);
  }
  let raf = 0; function loop() { cancelAnimationFrame(raf); if (!running) return; frame(); raf = requestAnimationFrame(loop); } loop();
  return {
    setBox(c) { boxMat.color.set(BOX_COLORS[c] || BOX_COLORS.ivory); boxMat.metalness = c === 'rose' ? .55 : 0; boxMat.roughness = c === 'rose' ? .35 : .62; },
    setRibbon(c) { ribbonMat.color.set(RIBBON_COLORS[c] || RIBBON_COLORS.rose); },
    setSeal(on) { seal.visible = !!on; },
    setMessage(m, f) { drawCard(m, f); card.visible = true; },
    setCard(on) { card.visible = !!on; },
    setBottle({ brand, name, meta, level = 0.8, liquid = 0xC9894E }) {
      scene.remove(bottle); bottle = buildBottle({ liquid, level, label: { brand, name, meta } }); bottle.scale.setScalar(0.62); bottle.position.set(0, 3.6, 0); bottle.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(bottle);
      st.openT = 1; st.dropT = 0; st.drop = 0; setTimeout(() => { st.dropT = 1; }, 120);
    },
    setLevel(level) { bottle.userData.liq.scale.y = level; },
    assemble() { st.openT = 1; st.tieT = 0; st.tie = 0; setTimeout(() => { st.openT = 0; }, 700); setTimeout(() => { st.tieT = 1; }, 1500); },
    open(v) { st.openT = v ? 1 : 0; },
    snapshot() { renderer.render(scene, cam); return canvas.toDataURL('image/png'); },
    scene, async exportGLB() { const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js'); return new Promise((res, rej) => new GLTFExporter().parse(scene, b => res(new Blob([b], { type: 'model/gltf-binary' })), rej, { binary: true })); },
    async exportUSDZ() { const { USDZExporter } = await import('three/addons/exporters/USDZExporter.js'); const a = await new USDZExporter().parse(scene); return new Blob([a], { type: 'model/vnd.usdz+zip' }); },
  };
}

FN.three = { hero, studio, ok: webglOK() };
document.dispatchEvent(new CustomEvent('fn:three'));
