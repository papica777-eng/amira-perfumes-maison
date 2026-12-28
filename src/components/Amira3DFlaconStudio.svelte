<script lang="ts">
  import * as THREE from 'three';
  import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
  import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
  import {
    FLACON_3D_SPECS,
    buildAmiraFlacon3D,
    type Flacon3DInstance,
  } from '../lib/amiraFlaconModels';
  import { createAmiraSoundEngine, type AmiraSoundEngine } from '../lib/amiraSoundEngine';
  import { PRODUCTS } from '../data/catalog';
  import { store } from '../stores/cart.svelte';

  let { compact = false }: { compact?: boolean } = $props();

  let sectionEl = $state<HTMLElement | null>(null);
  let canvasMountEl = $state<HTMLDivElement | null>(null);
  let activeIdx = $state(0);
  let studioActivated = $state(false);
  let webglFailed = $state(false);
  let sprayActive = $state(false);
  let soundEngine = $state<AmiraSoundEngine | null>(null);

  let activeSpec = $derived(FLACON_3D_SPECS[activeIdx]);
  let activeCatalogProduct = $derived(
    PRODUCTS.find((p) => p.slug === activeSpec.slug) ?? PRODUCTS[0]
  );

  let triggerSprayFn: (() => void) | null = null;
  let switchModelFn: ((idx: number) => void) | null = null;

  function selectFlacon(idx: number) {
    const wrapped = ((idx % FLACON_3D_SPECS.length) + FLACON_3D_SPECS.length) % FLACON_3D_SPECS.length;
    activeIdx = wrapped;
    soundEngine?.playCrystalChime();
    switchModelFn?.(wrapped);
  }

  function handleSpray() {
    soundEngine?.playSpritz();
    sprayActive = true;
    triggerSprayFn?.();
    window.setTimeout(() => {
      sprayActive = false;
    }, 2200);
  }

  // Lazy-activate WebGL when near viewport
  $effect(() => {
    const el = sectionEl;
    if (!el || typeof window === 'undefined' || studioActivated) return;
    if (compact || typeof IntersectionObserver === 'undefined') {
      studioActivated = true;
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          studioActivated = true;
          obs.disconnect();
        }
      },
      { rootMargin: '240px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  });

  // Mount Three.js PBR Flacon Studio
  $effect(() => {
    if (!studioActivated) return;
    const mount = canvasMountEl;
    if (!mount || typeof window === 'undefined') return;

    const snd = createAmiraSoundEngine();
    soundEngine = snd;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      webglFailed = true;
      return () => snd.destroy();
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const w = mount.clientWidth || 640;
    const h = mount.clientHeight || 460;
    renderer.setSize(w, h);
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
    camera.position.set(0.35, 0.38, 5.15);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.4;
    controls.maxDistance = 7.2;
    controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    controls.autoRotateSpeed = 1.15;

    // Studio luxury lighting
    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(3.5, 4.5, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.SpotLight(0xd4af37, 4.5, 16, Math.PI / 4, 0.65);
    rimLight.position.set(-3.8, 3.2, -2.6);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x9a82b5, 0.9, 12);
    fillLight.position.set(-2.6, -1.2, 2.8);
    scene.add(fillLight);

    // Pedestal subtle reflective obsidian disc
    const discGeo = new THREE.CylinderGeometry(1.55, 1.68, 0.14, 64);
    const discMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d0b11,
      roughness: 0.16,
      metalness: 0.35,
      clearcoat: 0.9,
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.y = -1.44;
    scene.add(disc);

    // Gold trim ring on pedestal
    const pedRingGeo = new THREE.TorusGeometry(1.58, 0.014, 16, 80);
    const pedRingMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.96,
      roughness: 0.18,
    });
    const pedRing = new THREE.Mesh(pedRingGeo, pedRingMat);
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.y = -1.37;
    scene.add(pedRing);

    // Volumetric 3D golden perfume mist particle pool
    const MIST_COUNT = 160;
    const mistPos = new Float32Array(MIST_COUNT * 3);
    const mistVel = new Float32Array(MIST_COUNT * 3);
    const mistLife = new Float32Array(MIST_COUNT);
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    const mistMat = new THREE.PointsMaterial({
      color: 0xf5d27a,
      size: 0.065,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mistPoints = new THREE.Points(mistGeo, mistMat);
    scene.add(mistPoints);

    let currentFlacon: Flacon3DInstance | null = null;
    let capLiftTarget = 0;
    let mistTimer = 0;

    function mountFlacon(idx: number) {
      if (currentFlacon) {
        scene.remove(currentFlacon.root);
        currentFlacon.dispose();
      }
      const spec = FLACON_3D_SPECS[idx];
      currentFlacon = buildAmiraFlacon3D(spec);
      mistMat.color.set(spec.mistHex);
      scene.add(currentFlacon.root);
    }

    mountFlacon(activeIdx);

    switchModelFn = (idx: number) => {
      capLiftTarget = 0;
      mountFlacon(idx);
    };

    triggerSprayFn = () => {
      capLiftTarget = 0.72;
      mistTimer = 2.0;
      for (let i = 0; i < MIST_COUNT; i++) {
        mistPos[i * 3] = (Math.random() - 0.5) * 0.08;
        mistPos[i * 3 + 1] = 1.15;
        mistPos[i * 3 + 2] = (Math.random() - 0.5) * 0.08;
        const angle = Math.random() * Math.PI * 2;
        const spread = 0.015 + Math.random() * 0.032;
        mistVel[i * 3] = Math.cos(angle) * spread;
        mistVel[i * 3 + 1] = 0.025 + Math.random() * 0.045;
        mistVel[i * 3 + 2] = Math.sin(angle) * spread;
        mistLife[i] = 0.6 + Math.random() * 0.9;
      }
      mistGeo.attributes.position.needsUpdate = true;
    };

    const onResize = () => {
      if (!mount) return;
      const nw = mount.clientWidth || 640;
      const nh = mount.clientHeight || 460;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let raf = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);

      if (currentFlacon) {
        const targetY = currentFlacon.baseCapY + capLiftTarget;
        currentFlacon.capGroup.position.y += (targetY - currentFlacon.capGroup.position.y) * 0.1;
      }

      if (mistTimer > 0) {
        mistTimer -= dt;
        mistMat.opacity = Math.min(0.88, mistTimer * 0.65);
        for (let i = 0; i < MIST_COUNT; i++) {
          mistPos[i * 3] += mistVel[i * 3];
          mistPos[i * 3 + 1] += mistVel[i * 3 + 1];
          mistPos[i * 3 + 2] += mistVel[i * 3 + 2];
          mistVel[i * 3 + 1] *= 0.985;
        }
        mistGeo.attributes.position.needsUpdate = true;
        if (mistTimer <= 0.35) {
          capLiftTarget = 0;
        }
      } else {
        mistMat.opacity = 0;
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      currentFlacon?.dispose();
      discGeo.dispose();
      discMat.dispose();
      pedRingGeo.dispose();
      pedRingMat.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      snd.destroy();
      soundEngine = null;
      triggerSprayFn = null;
      switchModelFn = null;
    };
  });
</script>

<section id="studio-3d" class="studio3d-section" class:is-compact={compact} bind:this={sectionEl}>
  <div class="container">
    {#if !compact}
      <span class="kicker">ИНТЕРАКТИВНО 3D АТЕЛИЕ · THREE.JS PBR</span>
      <h2 class="section-title">
        Завърти флакона на <span class="gold-text">360°</span> и пръсни аромата
      </h2>
      <p class="section-sub">
        Реални 3D лакирани флакони на AMIRA с 24K златни рингове, студийно осветление и интерактивен пулверизатор със звук.
      </p>
    {/if}

    <div class="studio3d-grid">
      <div class="studio3d-stage">
        {#if webglFailed}
          <img
            src={activeSpec.fallbackRender}
            alt={`3D студиен кадър на ${activeSpec.labelTitle}`}
            class="studio3d-fallback"
          />
        {:else}
          <div class="studio3d-canvas" bind:this={canvasMountEl}></div>
        {/if}

        <div class="studio3d-hud-top">
          <span class="hud-pill">◈ 360° DRAG TO ORBIT</span>
          <span class="hud-pill">{activeSpec.concentration}</span>
        </div>

        {#if sprayActive}
          <div class="spray-notes-hud" role="status" aria-live="polite">
            <span>✦ Връхни: {activeSpec.notes.top}</span>
            <span>✦ Сърце: {activeSpec.notes.heart}</span>
            <span>✦ База: {activeSpec.notes.base}</span>
          </div>
        {/if}

        <div class="studio3d-hud-bottom">
          <button type="button" class="spray-btn" onclick={handleSpray}>
            ✦ {store.lang === 'bg' ? 'Пръсни аромат (3D Mist + SFX)' : 'Spray Fragrance (3D Mist + SFX)'}
          </button>
        </div>
      </div>

      <div class="studio3d-panel">
        <span class="kicker">{activeSpec.inspiredBy}</span>
        <h3>{activeSpec.labelTitle === 'Nº X' ? 'X BY AMIRA' : activeSpec.labelTitle}</h3>
        <p class="studio3d-sub">{activeSpec.subLabel}</p>

        <div class="studio3d-notes">
          <div>
            <span>{store.lang === 'bg' ? 'Връхни нотки' : 'Top Notes'}</span>
            <strong>{activeSpec.notes.top}</strong>
          </div>
          <div>
            <span>{store.lang === 'bg' ? 'Сърдечни нотки' : 'Heart Notes'}</span>
            <strong>{activeSpec.notes.heart}</strong>
          </div>
          <div>
            <span>{store.lang === 'bg' ? 'Базови нотки' : 'Base Notes'}</span>
            <strong>{activeSpec.notes.base}</strong>
          </div>
        </div>

        <div class="studio3d-selector">
          <div class="selector-head">
            <span>{store.lang === 'bg' ? 'Избери 3D флакон (6 флагмана)' : 'Select 3D Flacon (6 Flagships)'}</span>
            <div class="arrow-btns">
              <button type="button" onclick={() => selectFlacon(activeIdx - 1)} aria-label="Предишен флакон">←</button>
              <button type="button" onclick={() => selectFlacon(activeIdx + 1)} aria-label="Следващ флакон">→</button>
            </div>
          </div>
          <div class="flacon-chips">
            {#each FLACON_3D_SPECS as fl, i (fl.slug)}
              <button
                type="button"
                class:active={i === activeIdx}
                onclick={() => selectFlacon(i)}
              >
                {fl.labelTitle}
              </button>
            {/each}
          </div>
        </div>

        <div class="studio3d-buy">
          <span class="price-big">€{activeSpec.priceEur.toFixed(2)}</span>
          <button
            type="button"
            class="btn btn-gold"
            onclick={() => store.add(activeCatalogProduct, true)}
          >
            + {store.lang === 'bg' ? 'Добави в количката' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </div>
  </div>
</section>
