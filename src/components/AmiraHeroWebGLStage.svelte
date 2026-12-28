<script lang="ts">
  import * as THREE from 'three';
  import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
  import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
  import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
  import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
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
    let curDpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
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

    // Scene 1: 6-step Raymarched Depth-Map 3D Parallax + Warm Saffron/Gold Specular Pulse
    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bgTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(width * curDpr)),
      Math.max(1, Math.floor(height * curDpr)),
      { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType }
    );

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
      uParallaxStrength: { value: new THREE.Vector2(0.022, 0.014) },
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
        uniform vec2 uParallaxStrength;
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
          vec2 breath = vec2(sin(uTime * 0.32) * 0.0026, cos(uTime * 0.24) * 0.002);
          vec2 shift = uPointer * uParallaxStrength + breath;

          vec2 uv = baseUv;
          for (int i = 0; i < 6; i++) {
            float d = texture2D(uDepth, clamp(uv, 0.002, 0.998)).r;
            vec2 target = baseUv - shift * (d - 0.42);
            uv = mix(uv, target, 0.55);
          }

          vec2 finalUv = clamp(uv, 0.002, 0.998);
          vec3 col = texture2D(uImage, finalUv).rgb;

          // Subtle liquid-gold & saffron core shimmer
          float warmMask = clamp((col.r - col.b) * 1.45, 0.0, 1.0) * smoothstep(0.30, 0.85, col.r);
          float pulse = 0.5 + 0.5 * sin(uTime * 1.55);
          col += vec3(1.0, 0.72, 0.24) * warmMask * pulse * 0.14;

          // Optical left editorial contrast guard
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
      const w = 512;
      const h = Math.max(1, Math.round((img.height / Math.max(1, img.width)) * w));
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) return fallbackTex;
      ctx.filter = 'blur(9px)';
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

    // Scene 2: 22,000 Golden Silk-Ribbon Vapor Micro-Particles + 120 f/1.4 Bokeh Discs
    const fxScene = new THREE.Scene();
    const fxCamera = new THREE.PerspectiveCamera(40, width / Math.max(1, height), 0.5, 90);
    fxCamera.position.set(0, isMobile ? 1.45 : 1.85, isMobile ? 11.4 : 14.5);
    fxCamera.lookAt(0, -0.7, 0);

    const particleCount = isMobile ? 11000 : 22000;
    const bokehCount = isMobile ? 60 : 120;
    const totalPoints = particleCount + bokehCount;

    const positions = new Float32Array(totalPoints * 3);
    const aSeed = new Float32Array(totalPoints);
    const aRibbon = new Float32Array(totalPoints);
    const aSize = new Float32Array(totalPoints);
    const aIsBokeh = new Float32Array(totalPoints);

    const ribbonBands = 7;
    for (let i = 0; i < particleCount; i++) {
      const band = i % ribbonBands;
      const bandCenterZ = (band / (ribbonBands - 1) - 0.5) * 9.5;
      const gaussianSpread = (Math.random() + Math.random() + Math.random() - 1.5) * 0.95;

      positions[i * 3 + 0] = (Math.random() - 0.5) * 30.0;
      positions[i * 3 + 1] = -1.35 + (Math.random() - 0.5) * 0.22;
      positions[i * 3 + 2] = bandCenterZ + gaussianSpread;

      aSeed[i] = Math.random();
      aRibbon[i] = band === 2 || band === 4 || Math.random() > 0.68 ? 1.0 : 0.0;
      aSize[i] = 6.5 + Math.pow(Math.random(), 2.2) * 18.0;
      aIsBokeh[i] = 0.0;
    }

    for (let j = 0; j < bokehCount; j++) {
      const idx = particleCount + j;
      const foreground = Math.random() > 0.45;
      positions[idx * 3 + 0] = (Math.random() - 0.5) * 26.0;
      positions[idx * 3 + 1] = -2.4 + Math.random() * 4.4;
      positions[idx * 3 + 2] = foreground ? 5.5 + Math.random() * 5.2 : -6.5 - Math.random() * 6.0;

      aSeed[idx] = Math.random();
      aRibbon[idx] = Math.random() > 0.44 ? 1.0 : 0.0;
      aSize[idx] = foreground ? 70.0 + Math.random() * 110.0 : 50.0 + Math.random() * 80.0;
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
      uMouse: { value: new THREE.Vector3(999, 0, 999) },
      uMouseActive: { value: 0 },
      uFocusDepth: { value: 14.2 },
      uPixelRatio: { value: curDpr },
    };

    const waveMat = new THREE.ShaderMaterial({
      uniforms: fxUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uMouse;
        uniform float uMouseActive;
        uniform float uFocusDepth;
        uniform float uPixelRatio;

        attribute float aSeed;
        attribute float aRibbon;
        attribute float aSize;
        attribute float aIsBokeh;

        varying float vWarmth;
        varying float vCoc;
        varying float vAlpha;
        varying float vIsBokeh;

        float silkWave(vec3 p, float t) {
          float w1 = sin(p.x * 0.34 - t * 0.52 + sin(p.z * 0.45 + t * 0.24) * 1.4) * 1.05;
          float w2 = cos(p.z * 0.62 + p.x * 0.22 - t * 0.40) * 0.68;
          float w3 = sin(p.x * 0.78 - p.z * 0.52 + t * 0.72) * 0.28;
          return w1 + w2 + w3;
        }

        void main() {
          vec3 pos = position;

          if (aIsBokeh < 0.5) {
            pos.x = mod(pos.x + 15.0 + uTime * (0.26 + aSeed * 0.14), 30.0) - 15.0;
            float yWave = silkWave(pos, uTime);
            pos.y += yWave;
            pos.z += cos(pos.x * 0.3 + uTime * 0.38) * 0.35;

            float dist = length(pos.xz - uMouse.xz);
            float cursorLift = exp(-dist * dist * 0.12) * uMouseActive;
            pos.y += cursorLift * 0.95;

            float crest = smoothstep(-0.6, 1.45, yWave);
            vWarmth = clamp(aRibbon * 0.76 + crest * 0.34 + cursorLift * 0.45, 0.0, 1.0);
            float edgeFade = smoothstep(-15.0, -9.5, pos.x) * smoothstep(15.0, 10.5, pos.x);
            vAlpha = (0.30 + crest * 0.68) * edgeFade;
          } else {
            pos.y += sin(uTime * 0.35 + aSeed * 20.0) * 0.45;
            pos.x += cos(uTime * 0.24 + aSeed * 15.0) * 0.55;
            vWarmth = aRibbon;
            vAlpha = 0.20 + 0.16 * sin(uTime * 0.85 + aSeed * 30.0);
          }

          vec4 mvPosition = viewMatrix * modelMatrix * vec4(pos, 1.0);
          float viewDepth = max(-mvPosition.z, 1.0);

          float coc = clamp(abs(viewDepth - uFocusDepth) / 7.5, 0.0, 1.0);
          vCoc = aIsBokeh > 0.5 ? max(coc, 0.85) : coc;
          vIsBokeh = aIsBokeh;

          float sizeBoost = aIsBokeh > 0.5 ? 1.0 : (1.0 + coc * 2.1);
          gl_PointSize = (aSize * sizeBoost * uPixelRatio) * (11.0 / viewDepth);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vWarmth;
        varying float vCoc;
        varying float vAlpha;
        varying float vIsBokeh;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv) * 2.0;
          if (d > 1.0) discard;

          // Haute-Parfumerie Palette: Smoked Amethyst -> Champagne Gold -> Molten Saffron
          vec3 smokedBronze  = vec3(0.54, 0.36, 0.14);
          vec3 champagneSilk = vec3(0.96, 0.87, 0.66);
          vec3 moltenSaffron = vec3(0.95, 0.42, 0.12);
          vec3 liquidGold    = vec3(0.98, 0.76, 0.28);

          vec3 coolCol = mix(smokedBronze, champagneSilk, smoothstep(0.0, 0.55, vWarmth));
          vec3 warmCol = mix(moltenSaffron, liquidGold, smoothstep(0.55, 1.0, vWarmth));
          vec3 baseCol = mix(coolCol, warmCol, smoothstep(0.38, 0.72, vWarmth));

          float shape;
          if (vIsBokeh > 0.5) {
            float disc = smoothstep(1.0, 0.84, d);
            float rim = smoothstep(0.52, 0.88, d) * 0.26;
            shape = disc * (0.32 + rim);
          } else {
            float pinpoint = exp(-d * d * mix(20.0, 4.2, vCoc));
            float softBokeh = smoothstep(1.0, 0.76, d) * 0.34 * vCoc;
            shape = mix(pinpoint, pinpoint * 0.35 + softBokeh, vCoc);
            baseCol += vec3(1.0, 0.96, 0.86) * pinpoint * (1.0 - vCoc) * 0.42;
          }

          float energyScale = vIsBokeh > 0.5 ? 0.48 : mix(0.95, 0.34, vCoc);
          float alpha = shape * vAlpha * energyScale;
          if (alpha < 0.004) discard;

          gl_FragColor = vec4(baseCol * alpha, alpha);
        }
      `,
    });

    fxScene.add(new THREE.Points(waveGeo, waveMat));

    // HDR EffectComposer + UnrealBloomPass + ACES Optical Screen Composite
    const composerTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(width * curDpr)),
      Math.max(1, Math.floor(height * curDpr)),
      { type: THREE.HalfFloatType }
    );
    const composer = new EffectComposer(renderer, composerTarget);
    composer.addPass(new RenderPass(fxScene, fxCamera));

    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.82, 0.52, 0.30);
    composer.addPass(bloomPass);

    const compositePass = new ShaderPass({
      uniforms: {
        tDiffuse: { value: null as THREE.Texture | null },
        uBgTexture: { value: bgTarget.texture as THREE.Texture },
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform sampler2D uBgTexture;
        uniform float uTime;
        varying vec2 vUv;

        vec3 aces(vec3 x) {
          return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
        }

        float hash12(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }

        void main() {
          vec3 bg = texture2D(uBgTexture, vUv).rgb;
          vec3 fx = pow(aces(texture2D(tDiffuse, vUv).rgb * 1.06), vec3(1.0 / 2.2));
          fx *= smoothstep(0.94, 0.42, vUv.y);
          vec3 col = 1.0 - (1.0 - bg) * (1.0 - fx * 0.82);
          float grain = (hash12(gl_FragCoord.xy + fract(uTime * 19.1) * 100.0) - 0.5) * 0.018;
          gl_FragColor = vec4(clamp(col + grain, 0.0, 1.0), 1.0);
        }
      `,
    });
    composer.addPass(compositePass);

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    const targetPtr = new THREE.Vector2();
    const smoothPtr = new THREE.Vector2();
    const targetWorld = new THREE.Vector3(999, -1.35, 999);
    const wavePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.35);
    const hitVec = new THREE.Vector3();
    let targetActive = 0;

    const onPointerMove = (e: PointerEvent) => {
      const r = stageEl.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      const ny = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;
      targetPtr.set(nx, ny);
      pointerNDC.set(nx, ny);
      raycaster.setFromCamera(pointerNDC, fxCamera);
      if (raycaster.ray.intersectPlane(wavePlane, hitVec)) {
        targetWorld.copy(hitVec);
        targetActive = 1.0;
      }
    };

    const onPointerLeave = () => {
      targetPtr.set(0, 0);
      targetActive = 0.0;
    };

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
      curDpr = nowMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);

      fxCamera.aspect = width / Math.max(1, height);
      fxCamera.position.z = nowMobile ? 11.4 : 14.5;
      fxCamera.updateProjectionMatrix();

      renderer.setPixelRatio(curDpr);
      renderer.setSize(width, height);
      bgTarget.setSize(Math.max(1, Math.floor(width * curDpr)), Math.max(1, Math.floor(height * curDpr)));
      composer.setSize(width, height);
      bloomPass.resolution.set(width, height);
      bgUniforms.uResolution.value.set(width, height);
      bgUniforms.uAlignX.value = nowMobile ? 0.54 : 0.72;
      fxUniforms.uPixelRatio.value = curDpr;
    };
    window.addEventListener('resize', onResize, { passive: true });

    let raf = 0;
    const clock = new THREE.Clock();

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const t = clock.getElapsedTime();

      smoothPtr.lerp(targetPtr, 0.06);
      bgUniforms.uPointer.value.copy(smoothPtr);
      bgUniforms.uTime.value = t;

      fxUniforms.uTime.value = t;
      fxUniforms.uMouse.value.lerp(targetWorld, 0.08);
      fxUniforms.uMouseActive.value += (targetActive - fxUniforms.uMouseActive.value) * 0.08;
      compositePass.uniforms.uTime.value = t;

      renderer.setRenderTarget(bgTarget);
      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.setRenderTarget(null);
      composer.render();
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
      bgTarget.dispose();
      composerTarget.dispose();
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
