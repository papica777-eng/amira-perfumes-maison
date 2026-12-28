<script lang="ts">
  import * as THREE from 'three';
  import { asset } from '../lib/paths';

  const HERO_IMAGE = asset('/images/campaign/hero-amira-prive-3d.webp');

  let containerEl = $state<HTMLDivElement | null>(null);
  let webglReady = $state(false);

  $effect(() => {
    const container = containerEl;
    if (!container || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const stageEl = (container.closest('.cinema-scene--hero') as HTMLElement | null) ?? container;
    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    let curDpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(curDpr);
    renderer.setClearColor(0x040306, 1);
    renderer.autoClear = false;
    container.appendChild(renderer.domElement);

    // Lightweight single-pass Depth-Map Parallax background
    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const fallbackTex = new THREE.DataTexture(new Uint8Array([4, 3, 6, 255]), 1, 1);
    fallbackTex.needsUpdate = true;

    const bgUniforms = {
      uImage: { value: fallbackTex as THREE.Texture },
      uDepth: { value: fallbackTex as THREE.Texture },
      uResolution: { value: new THREE.Vector2(width, height) },
      uImageAspect: { value: 16 / 9 },
      uAlignX: { value: isMobile ? 0.54 : 0.72 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0 },
    };

    const bgMat = new THREE.ShaderMaterial({
      uniforms: bgUniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uImage;
        uniform sampler2D uDepth;
        uniform vec2 uResolution;
        uniform float uImageAspect;
        uniform float uAlignX;
        uniform vec2 uPointer;
        uniform float uTime;
        varying vec2 vUv;

        vec2 coverUv(vec2 uv) {
          vec2 zoomed = (uv - 0.5) * 0.94 + 0.5;
          float viewAspect = uResolution.x / max(uResolution.y, 1.0);
          vec2 s = vec2(1.0);
          if (viewAspect > uImageAspect) s.y = uImageAspect / viewAspect;
          else s.x = viewAspect / uImageAspect;
          vec2 off = vec2((1.0 - s.x) * uAlignX, (1.0 - s.y) * 0.5);
          return zoomed * s + off;
        }

        void main() {
          vec2 baseUv = coverUv(vUv);
          vec2 breath = vec2(sin(uTime * 0.32) * 0.0022, cos(uTime * 0.24) * 0.0018);
          vec2 shift = uPointer * vec2(0.018, 0.012) + breath;

          vec2 uv = baseUv;
          for (int i = 0; i < 4; i++) {
            float d = texture2D(uDepth, clamp(uv, 0.002, 0.998)).r;
            uv = mix(uv, baseUv - shift * (d - 0.42), 0.55);
          }

          vec3 col = texture2D(uImage, clamp(uv, 0.002, 0.998)).rgb;
          float warmMask = clamp((col.r - col.b) * 1.4, 0.0, 1.0) * smoothstep(0.30, 0.85, col.r);
          col += vec3(1.0, 0.72, 0.24) * warmMask * (0.5 + 0.5 * sin(uTime * 1.5)) * 0.14;

          float leftGuard = smoothstep(0.56, 0.06, vUv.x);
          col *= (1.0 - leftGuard * 0.44);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const bgGeo = new THREE.PlaneGeometry(2, 2);
    bgScene.add(new THREE.Mesh(bgGeo, bgMat));

    function buildAutoDepth(img: HTMLImageElement): THREE.Texture {
      const c = document.createElement('canvas');
      const w = 256;
      const h = Math.max(1, Math.round((img.height / Math.max(1, img.width)) * w));
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) return fallbackTex;
      ctx.filter = 'blur(6px)';
      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const lum = data[i] * 0.38 + data[i + 1] * 0.38 + data[i + 2] * 0.24;
        const v = Math.min(255, Math.pow(lum / 255, 0.68) * 255);
        data[i] = data[i + 1] = data[i + 2] = v;
        data[i + 3] = 255;
      }
      ctx.putImageData(imgData, 0, 0);
      const t = new THREE.CanvasTexture(c);
      t.minFilter = t.magFilter = THREE.LinearFilter;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      return t;
    }

    const loader = new THREE.TextureLoader();
    let loadedColorTex: THREE.Texture | null = null;
    let loadedDepthTex: THREE.Texture | null = null;

    loader.load(HERO_IMAGE, (tex) => {
      tex.minFilter = tex.magFilter = THREE.LinearFilter;
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.colorSpace = THREE.NoColorSpace;
      loadedColorTex = tex;
      bgUniforms.uImage.value = tex;
      if (tex.image?.width && tex.image?.height) {
        bgUniforms.uImageAspect.value = tex.image.width / tex.image.height;
        loadedDepthTex = buildAutoDepth(tex.image);
        bgUniforms.uDepth.value = loadedDepthTex;
      }
      webglReady = true;
    });

    // Lightweight 2,800 Golden Silk-Ribbon Points + 24 Soft Bokeh Discs (ZERO bloom pass!)
    const fxScene = new THREE.Scene();
    const fxCamera = new THREE.PerspectiveCamera(40, width / Math.max(1, height), 0.5, 80);
    fxCamera.position.set(0, isMobile ? 1.45 : 1.85, isMobile ? 11.4 : 14.5);
    fxCamera.lookAt(0, -0.7, 0);

    const particleCount = isMobile ? 1200 : 2800;
    const bokehCount = isMobile ? 12 : 24;
    const totalPoints = particleCount + bokehCount;

    const positions = new Float32Array(totalPoints * 3);
    const aSeed = new Float32Array(totalPoints);
    const aRibbon = new Float32Array(totalPoints);
    const aSize = new Float32Array(totalPoints);
    const aIsBokeh = new Float32Array(totalPoints);

    const ribbonBands = 6;
    for (let i = 0; i < particleCount; i++) {
      const band = i % ribbonBands;
      const bandCenterZ = (band / (ribbonBands - 1) - 0.5) * 9.0;
      positions[i * 3 + 0] = (Math.random() - 0.5) * 28.0;
      positions[i * 3 + 1] = -1.35 + (Math.random() - 0.5) * 0.25;
      positions[i * 3 + 2] = bandCenterZ + (Math.random() - 0.5) * 1.4;
      aSeed[i] = Math.random();
      aRibbon[i] = band === 2 || band === 4 || Math.random() > 0.65 ? 1.0 : 0.0;
      aSize[i] = 6.0 + Math.pow(Math.random(), 2.0) * 14.0;
      aIsBokeh[i] = 0.0;
    }

    for (let j = 0; j < bokehCount; j++) {
      const idx = particleCount + j;
      positions[idx * 3 + 0] = (Math.random() - 0.5) * 24.0;
      positions[idx * 3 + 1] = -2.2 + Math.random() * 4.2;
      positions[idx * 3 + 2] = (Math.random() - 0.5) * 10.0;
      aSeed[idx] = Math.random();
      aRibbon[idx] = Math.random() > 0.45 ? 1.0 : 0.0;
      aSize[idx] = 36.0 + Math.random() * 48.0;
      aIsBokeh[idx] = 1.0;
    }

    const waveGeo = new THREE.BufferGeometry();
    waveGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    waveGeo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
    waveGeo.setAttribute('aRibbon', new THREE.BufferAttribute(aRibbon, 1));
    waveGeo.setAttribute('aSize', new THREE.BufferAttribute(aSize, 1));
    waveGeo.setAttribute('aIsBokeh', new THREE.BufferAttribute(aIsBokeh, 1));

    const fxUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: curDpr },
    };

    const waveMat = new THREE.ShaderMaterial({
      uniforms: fxUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uPixelRatio;
        attribute float aSeed;
        attribute float aRibbon;
        attribute float aSize;
        attribute float aIsBokeh;
        varying float vWarmth;
        varying float vAlpha;
        varying float vIsBokeh;

        void main() {
          vec3 pos = position;
          if (aIsBokeh < 0.5) {
            pos.x = mod(pos.x + 14.0 + uTime * (0.28 + aSeed * 0.14), 28.0) - 14.0;
            float yWave = sin(pos.x * 0.34 - uTime * 0.52 + pos.z * 0.45) * 0.95
                        + cos(pos.z * 0.62 - uTime * 0.4) * 0.52;
            pos.y += yWave;
            float crest = smoothstep(-0.5, 1.35, yWave);
            vWarmth = clamp(aRibbon * 0.75 + crest * 0.3, 0.0, 1.0);
            float edgeFade = smoothstep(-14.0, -9.0, pos.x) * smoothstep(14.0, 9.5, pos.x);
            vAlpha = (0.34 + crest * 0.62) * edgeFade;
          } else {
            pos.y += sin(uTime * 0.35 + aSeed * 20.0) * 0.4;
            vWarmth = aRibbon;
            vAlpha = 0.24 + 0.14 * sin(uTime * 0.85 + aSeed * 30.0);
          }

          vec4 mvPosition = viewMatrix * modelMatrix * vec4(pos, 1.0);
          float viewDepth = max(-mvPosition.z, 1.0);
          vIsBokeh = aIsBokeh;
          gl_PointSize = (aSize * uPixelRatio) * (10.5 / viewDepth);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vWarmth;
        varying float vAlpha;
        varying float vIsBokeh;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv) * 2.0;
          if (d > 1.0) discard;

          vec3 champagne = vec3(0.96, 0.87, 0.66);
          vec3 liquidGold = vec3(0.98, 0.74, 0.26);
          vec3 saffron = vec3(0.96, 0.45, 0.14);
          vec3 col = mix(champagne, mix(liquidGold, saffron, vWarmth), 0.65);

          float shape = vIsBokeh > 0.5
            ? smoothstep(1.0, 0.25, d) * 0.38
            : exp(-d * d * 7.5);
          float alpha = shape * vAlpha * 0.85;
          if (alpha < 0.005) discard;
          gl_FragColor = vec4(col * alpha, alpha);
        }
      `,
    });

    fxScene.add(new THREE.Points(waveGeo, waveMat));

    const targetPtr = new THREE.Vector2();
    const smoothPtr = new THREE.Vector2();

    const onPointerMove = (e: PointerEvent) => {
      const r = stageEl.getBoundingClientRect();
      targetPtr.set(
        ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1,
        -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1
      );
    };
    const onPointerLeave = () => targetPtr.set(0, 0);

    stageEl.addEventListener('pointermove', onPointerMove, { passive: true });
    stageEl.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let visible = true;
    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    obs.observe(stageEl);

    const onResize = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      const nowMobile = window.innerWidth <= 768;
      curDpr = nowMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
      fxCamera.aspect = width / Math.max(1, height);
      fxCamera.updateProjectionMatrix();
      renderer.setPixelRatio(curDpr);
      renderer.setSize(width, height);
      bgUniforms.uResolution.value.set(width, height);
      bgUniforms.uAlignX.value = nowMobile ? 0.54 : 0.72;
      fxUniforms.uPixelRatio.value = curDpr;
    };
    window.addEventListener('resize', onResize, { passive: true });

    let raf = 0;
    const clock = new THREE.Clock();

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden || window.scrollY > window.innerHeight * 0.92) return;
      const t = clock.getElapsedTime();
      smoothPtr.lerp(targetPtr, 0.07);
      bgUniforms.uPointer.value.copy(smoothPtr);
      bgUniforms.uTime.value = t;
      fxUniforms.uTime.value = t;

      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.render(fxScene, fxCamera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      stageEl.removeEventListener('pointermove', onPointerMove);
      stageEl.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      bgGeo.dispose();
      bgMat.dispose();
      waveGeo.dispose();
      waveMat.dispose();
      loadedColorTex?.dispose();
      loadedDepthTex?.dispose();
      fallbackTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  });
</script>

<div
  class="hero-webgl-stage"
  class:is-ready={webglReady}
  bind:this={containerEl}
  aria-hidden="true"
></div>
