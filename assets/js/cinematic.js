/**
 * Cinematic product stage.
 *
 * This is the component built for the Otzma site, kept intact and made
 * configurable: the same wave-shader backdrop, the same studio environment
 * map, the same drifting sparks and the same scroll-driven orbit camera.
 *
 * One thing changed, and only because the subject changed. There, the
 * centrepiece was a flat logo, so it was extruded and a second copy was
 * crossed through it at ninety degrees to stop it disappearing edge-on. A
 * product is already a solid object, so the crossed copy is gone: the
 * silhouette is extruded into a slab of the real thickness and the
 * photograph is mapped onto its front face. Orbiting it reveals an object,
 * not a cut-out.
 */

import * as THREE from 'three';

const DEFAULTS = {
  fov: 50,
  heightFraction: 0.62,   // how much of the viewport the product fills
  sparkCount: 450,
  exposure: 1.55
};

export function mountCinematic(canvas, config) {
  const cfg = { ...DEFAULTS, ...config };
  const small = window.innerWidth < 760;
  const sparkCount = small ? Math.round(cfg.sparkCount * 0.5) : cfg.sparkCount;

  const sizes = { width: window.innerWidth, height: window.innerHeight };
  const clock = new THREE.Clock();

  let scene, camera, renderer, product, pivot, sparks, smoke;
  let progress = 0, mouseX = 0, mouseY = 0, targetMouseX = 0, targetMouseY = 0;
  let productWidth = 1.2, productHeight = 2;
  let running = true, firstFrame = true;

  const sparkData = [];
  const uniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(sizes.width, sizes.height) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 }
  };

  /* ---------------- backdrop ---------------- */
  function createBackdrop() {
    const vertexShader = `
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
    `;

    // The palette is the only part of the shader that differs from the
    // original. Otzma's champagne gold belongs to Otzma; a black device with
    // a blue-white display needs a cool graphite that stays behind it.
    const fragmentShader = `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec2 uMouse;
      uniform float uScroll;

      void main(){
        vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
        float aspect = uResolution.x / uResolution.y;

        float time = uTime * 0.08;
        float scroll = uScroll;

        float angle1 = 0.6, angle2 = -0.7, angle3 = 1.2;
        float freq1 = 2.4, freq2 = 3.2, freq3 = 4.0;

        vec2 warpedUv = uv;
        float scrollDeform = scroll * 5.0;

        warpedUv.x += sin(uv.y * 2.5 + time * 0.2 + scrollDeform) * 0.35;
        warpedUv.y += cos(uv.x * 2.5 - time * 0.15 - scrollDeform * 0.8) * 0.35;
        warpedUv.x += sin(uv.y * 1.2 - time * 0.1 - scrollDeform * 1.5) * 0.25;
        warpedUv.y += cos(uv.x * 1.2 + time * 0.18 + scrollDeform * 1.2) * 0.25;

        warpedUv += vec2(scroll * 0.04, -scroll * 0.02)
                  + vec2(uMouse.x * aspect * 0.05, uMouse.y * 0.05);

        vec2 dir1 = vec2(cos(angle1), sin(angle1));
        vec2 dir2 = vec2(cos(angle2), sin(angle2));
        vec2 dir3 = vec2(cos(angle3), sin(angle3));

        float w1 = sin(dot(warpedUv, dir1) * freq1 + time * 1.0);
        float w2 = cos(dot(warpedUv, dir2) * freq2 - time * 1.4 + w1 * 0.4);
        float w3 = sin(dot(warpedUv, dir3) * freq3 + time * 1.8 + w2 * 0.5);

        float waveField = w1 * 0.50 + w2 * 0.35 + w3 * 0.15;

        float wideSheen = pow(max(0.0, 1.0 - abs(waveField - 0.1)), 2.5);
        float crispSpecular = pow(max(0.0, 1.0 - abs(waveField - 0.15)), 8.0);
        float crest = wideSheen * 0.5 + crispSpecular * 0.9;

        vec3 c0_shadow = vec3(0.0016, 0.0018, 0.0022);
        vec3 c0_wave1  = vec3(0.030, 0.036, 0.046);
        vec3 c0_wave2  = vec3(0.014, 0.018, 0.025);
        vec3 c0_crest  = vec3(0.26, 0.31, 0.38);

        vec3 c1_shadow = vec3(0.0012, 0.0013, 0.0016);
        vec3 c1_wave1  = vec3(0.019, 0.021, 0.026);
        vec3 c1_wave2  = vec3(0.009, 0.010, 0.013);
        vec3 c1_crest  = vec3(0.17, 0.19, 0.23);

        float t = smoothstep(0.0, 1.0, scroll);
        vec3 colShadow = mix(c0_shadow, c1_shadow, t);
        vec3 colWave1  = mix(c0_wave1,  c1_wave1,  t);
        vec3 colWave2  = mix(c0_wave2,  c1_wave2,  t);
        vec3 colCrest  = mix(c0_crest,  c1_crest,  t);

        vec3 color = colShadow;
        color = mix(color, colWave2, smoothstep(-0.6, 0.2, waveField));
        color = mix(color, colWave1, smoothstep(0.0, 0.8, waveField));
        // Held deliberately low. The waves are a stage, and a stage that
        // competes with what stands on it has stopped being a stage.
        color += colCrest * crest * 0.82;

        color *= 1.0 - dot(uv, uv) * 0.22;
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.ShaderMaterial({
        vertexShader, fragmentShader, uniforms,
        depthWrite: false, depthTest: false
      })
    );
    mesh.position.set(0, 0, -8);
    mesh.renderOrder = -10;
    camera.add(mesh);
  }

  /* ---------------- studio reflections ---------------- */
  function createEnvironment() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');

    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.00, '#20242b');
    g.addColorStop(0.45, '#101114');
    g.addColorStop(0.55, '#08080a');
    g.addColorStop(1.00, '#030303');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    // A long soft strip is what makes gloss read as gloss while it turns.
    let b = ctx.createLinearGradient(0, 28, 0, 96);
    b.addColorStop(0, 'rgba(0,0,0,0)');
    b.addColorStop(0.5, 'rgba(236,244,255,.85)');
    b.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = b; ctx.fillRect(40, 0, 300, 256);

    b = ctx.createRadialGradient(410, 70, 0, 410, 70, 110);
    b.addColorStop(0, 'rgba(188,214,240,.7)');
    b.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = b; ctx.fillRect(0, 0, 512, 256);

    b = ctx.createLinearGradient(0, 122, 0, 140);
    b.addColorStop(0, 'rgba(0,0,0,0)');
    b.addColorStop(0.5, 'rgba(150,170,195,.35)');
    b.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = b; ctx.fillRect(0, 0, 512, 256);

    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
    pmrem.dispose();
  }

  /* ---------------- the product ---------------- */
  function buildProduct(onReady) {
    const outline = cfg.silhouette.map(p => new THREE.Vector2(p[0], p[1]));
    const shape = new THREE.Shape(outline);

    const depth = cfg.depth ?? 0.4;
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.014,
      bevelOffset: 0,
      bevelSegments: 4,
      curveSegments: 6
    });
    geometry.translate(0, 0, -depth / 2);
    geometry.computeVertexNormals();

    const body = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
      color: cfg.bodyColor ?? 0x0b0b0d,
      metalness: 0.45,
      roughness: 0.16,
      envMapIntensity: 1.5
    }));
    body.castShadow = true;
    body.receiveShadow = true;

    product = new THREE.Group();
    product.add(body);

    pivot = new THREE.Group();
    pivot.add(product);
    scene.add(pivot);

    // Size and centre from the body alone, so a slow-loading photograph can
    // never shift the framing after the fact.
    const bodyBox = new THREE.Box3().setFromObject(product);
    const size = bodyBox.getSize(new THREE.Vector3());
    product.position.sub(bodyBox.getCenter(new THREE.Vector3()));
    productWidth = Math.max(size.x, size.z);
    productHeight = size.y;

    // The device is one object with two different sides: the display on the
    // front, the woven panel on the back. Both are photographs, each on a
    // plane sitting just proud of its face — and having both is the whole
    // reason a full turn is worth making.
    const xs = cfg.silhouette.map(p => p[0]);
    const ys = cfg.silhouette.map(p => p[1]);
    const w = Math.max(...xs) - Math.min(...xs);
    const h = Math.max(...ys) - Math.min(...ys);
    // The planes live in the same local space as the extruded body, so this
    // is the silhouette bounding box centre and nothing else. In z they go
    // against the body's *measured* faces: the bevel swells the solid past
    // `depth`, and the nominal half-depth buried them inside it.
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;

    const loader = new THREE.TextureLoader();
    let pending = cfg.backTexture ? 2 : 1;

    function addFace(url, back) {
      loader.load(url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        if (back) {
          // Turned to face the other way, the plane's own x axis points
          // opposite, so the panel logo would read mirrored. Flip the map.
          tex.wrapS = THREE.RepeatWrapping;
          tex.repeat.x = -1;
        }

        const face = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshStandardMaterial({
            map: tex,
            transparent: true,
            alphaTest: 0.5,
            roughness: back ? 0.62 : 0.28,   // woven fabric is not glossy
            metalness: 0.0,
            envMapIntensity: back ? 0.3 : 0.45
          })
        );
        face.position.set(cx, cy, back ? bodyBox.min.z - 0.004 : bodyBox.max.z + 0.004);
        if (back) face.rotation.y = Math.PI;
        product.add(face);
        if (--pending === 0 && onReady) onReady();
      });
    }

    addFace(cfg.texture, false);
    if (cfg.backTexture) addFace(cfg.backTexture, true);
  }

  /* ---------------- sparks ---------------- */
  function sparkTexture() {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.6, 'rgba(255,255,255,0.3)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 16);
    return new THREE.CanvasTexture(c);
  }

  function createSparks() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(sparkCount * 3);
    const colors = new Float32Array(sparkCount * 3);

    for (let i = 0; i < sparkCount; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5.0 - 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.5;

      if (Math.random() < 0.7) {            // cool white, like the display
        colors[i * 3]     = 0.82 + Math.random() * 0.12;
        colors[i * 3 + 1] = 0.88 + Math.random() * 0.09;
        colors[i * 3 + 2] = 1.0;
      } else {                               // the denim blue of the panel
        colors[i * 3]     = 0.45 + Math.random() * 0.12;
        colors[i * 3 + 1] = 0.66 + Math.random() * 0.12;
        colors[i * 3 + 2] = 0.82 + Math.random() * 0.12;
      }

      sparkData.push({
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: 0.10 + Math.random() * 0.22,
        speedZ: (Math.random() - 0.5) * 0.3,
        swaySpeed: 0.5 + Math.random() * 1.5,
        swayRadius: 0.05 + Math.random() * 0.15,
        phase: Math.random() * Math.PI * 2
      });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    sparks = new THREE.Points(geometry, new THREE.PointsMaterial({
      size: 0.022, vertexColors: true, transparent: true, opacity: 0.7,
      blending: THREE.AdditiveBlending, depthWrite: false, map: sparkTexture()
    }));
    scene.add(sparks);
  }

  /* ---------------- vapour ---------------- */
  function smokeTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    // Several offset blobs rather than one clean circle: a single radial
    // gradient reads as a glowing dot, and a puff needs an uneven edge.
    for (let i = 0; i < 7; i++) {
      const x = 64 + (Math.random() - 0.5) * 46;
      const y = 64 + (Math.random() - 0.5) * 46;
      const r = 26 + Math.random() * 30;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.22)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.09)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(c);
  }

  function createSmoke() {
    const count = small ? 26 : 54;
    const tex = smokeTexture();
    smoke = new THREE.Group();

    for (let i = 0; i < count; i++) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        opacity: 0,
        color: new THREE.Color().setHSL(0.58, 0.10, 0.92)
      }));
      sprite.userData = {
        // Mostly behind the device, so the vapour reads as depth rather than
        // as a veil over the thing we are trying to show.
        x: (Math.random() - 0.5) * 3.8,
        z: -0.4 - Math.random() * 3.6,
        life: Math.random(),
        speed: 0.055 + Math.random() * 0.085,
        drift: (Math.random() - 0.5) * 0.09,
        spin: (Math.random() - 0.5) * 0.22,
        size: 1.2 + Math.random() * 2.2,
        // Very low on purpose. Measured against the frame, anything above
        // roughly 0.03 each stacks across the overlapping puffs and lifts the
        // whole stage out of black, which flattens the product.
        peak: 0.013 + Math.random() * 0.020
      };
      smoke.add(sprite);
    }
    scene.add(smoke);
  }

  function updateSmoke(dt) {
    if (!smoke) return;
    for (const s of smoke.children) {
      const d = s.userData;
      d.life += dt * d.speed;
      if (d.life > 1) {
        d.life = 0;
        d.x = (Math.random() - 0.5) * 3.4;
        d.z = -0.6 - Math.random() * 2.6;
      }
      const t = d.life;
      s.position.set(d.x + Math.sin(t * 3.1 + d.spin * 9) * d.drift * 6,
                     -1.7 + t * 3.4,
                     d.z);
      const grow = d.size * (0.55 + t * 0.9);
      s.scale.set(grow, grow, 1);
      s.material.rotation += d.spin * dt;
      // in at the bottom, out at the top, nothing abrupt at either end
      s.material.opacity = d.peak * Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
    }
  }

  /* ---------------- scene ---------------- */
  function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color('#000000');
    scene.fog = new THREE.FogExp2('#000000', 0.012);

    camera = new THREE.PerspectiveCamera(cfg.fov, sizes.width / sizes.height, 0.1, 100);
    camera.position.set(0, 0.2, 4);
    scene.add(camera);

    createBackdrop();

    renderer = new THREE.WebGLRenderer({
      canvas, antialias: true, alpha: false, powerPreference: 'high-performance'
    });
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = cfg.exposure;

    createEnvironment();

    scene.add(new THREE.AmbientLight('#dfe8f5', 0.35));

    const key = new THREE.SpotLight('#ffffff', 14.0);
    key.position.set(4, 6, 3);
    key.angle = Math.PI / 4;
    key.penumbra = 0.9;
    key.castShadow = true;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    key.shadow.camera.near = 1.0;
    key.shadow.camera.far = 15;
    key.shadow.bias = -0.001;
    scene.add(key);

    const rim = new THREE.DirectionalLight('#bcd4ea', 8.0);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    const fill = new THREE.DirectionalLight('#eaf0f8', 1.2);
    fill.position.set(-2, -4, 2);
    scene.add(fill);

    buildProduct(() => {
      canvas.classList.add('is-ready');
      if (cfg.debug) {
        window.__stage = {
          camera, scene, renderer, product, pivot, smoke,
          productHeight, productWidth,
          /** Draws one frame on demand — the preview pane freezes rAF when
              it is hidden, and this is the only way to inspect output. */
          drawAt(p) {
            progress = p;
            const tanHalf = Math.tan(camera.fov * Math.PI / 360);
            const byHeight = productHeight / (2 * cfg.heightFraction * tanHalf);
            const byWidth = productWidth / (2 * 0.34 * tanHalf * camera.aspect);
            const radius = Math.max(byHeight, byWidth) * (1 + Math.sin(p * Math.PI) * 0.12);
            const phi = p * Math.PI * 2;
            camera.position.set(radius * Math.sin(phi),
                                0.15 + Math.sin(p * Math.PI) * 0.45,
                                radius * Math.cos(phi));
            camera.lookAt(0, 0, 0);
            uniforms.uScroll.value = p;
            renderer.render(scene, camera);
          }
        };
      }
    });
    createSparks();
    createSmoke();
  }

  function resize() {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    if (!renderer) return;
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 760 ? 1.5 : 2));
    uniforms.uResolution.value.set(sizes.width, sizes.height);
  }

  /* ---------------- frame ---------------- */
  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);

    const dt = clock.getDelta();
    const target = cfg.getProgress ? cfg.getProgress() : 0;
    progress += (target - progress) * 0.05;

    if (!cfg.isVisible || cfg.isVisible()) {
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      if (sparks) {
        const pos = sparks.geometry.attributes.position.array;
        const t = clock.getElapsedTime();
        for (let i = 0; i < sparkCount; i++) {
          const k = i * 3, d = sparkData[i];
          pos[k]     += d.speedX * dt;
          pos[k + 1] += d.speedY * dt;
          pos[k + 2] += d.speedZ * dt;
          pos[k]     += Math.sin(t * d.swaySpeed + d.phase) * d.swayRadius * dt;
          pos[k + 2] += Math.cos(t * d.swaySpeed + d.phase) * d.swayRadius * dt;
          if (pos[k + 1] > 3.0 || Math.abs(pos[k]) > 3.5 || Math.abs(pos[k + 2]) > 3.5) {
            pos[k + 1] = -2.5;
            pos[k]     = (Math.random() - 0.5) * 3.0;
            pos[k + 2] = (Math.random() - 0.5) * 3.0;
          }
        }
        sparks.geometry.attributes.position.needsUpdate = true;
      }

      updateSmoke(dt);

      // Distance follows the size the product should occupy on screen rather
      // than a fixed number, so the framing survives any window shape.
      const tanHalf = Math.tan(camera.fov * Math.PI / 360);
      const byHeight = productHeight / (2 * cfg.heightFraction * tanHalf);
      const byWidth = productWidth / (2 * 0.34 * tanHalf * camera.aspect);
      const radius = Math.max(byHeight, byWidth) * (1 + Math.sin(progress * Math.PI) * 0.12);

      // A full turn, because both faces are worth seeing: the display at the
      // start, the woven panel at the half way point, the display again at
      // the end.
      const phi = progress * Math.PI * 2;
      const y = 0.15 + Math.sin(progress * Math.PI) * 0.45;
      const pos = new THREE.Vector3(radius * Math.sin(phi), y, radius * Math.cos(phi));

      if (firstFrame) { camera.position.copy(pos); firstFrame = false; }
      else camera.position.lerp(pos, 0.04);
      camera.lookAt(0, 0, 0);

      if (pivot) {
        pivot.rotation.y = mouseX * 0.18;
        pivot.rotation.x = mouseY * 0.10;
      }

      uniforms.uTime.value = clock.getElapsedTime();
      uniforms.uMouse.value.set(mouseX, -mouseY);
      uniforms.uScroll.value = progress;

      renderer.render(scene, camera);
    }
  }

  /* ---------------- wiring ---------------- */
  try {
    init();
  } catch (err) {
    console.error('WebGL unavailable', err);
    document.documentElement.classList.add('no-webgl');
    return { dispose() {} };
  }

  if (window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('mousemove', (e) => {
      targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouseY = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }
  window.addEventListener('resize', resize);
  frame();

  return {
    dispose() {
      running = false;
      window.removeEventListener('resize', resize);
      renderer.dispose();
    }
  };
}
