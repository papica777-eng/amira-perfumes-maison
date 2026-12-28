<script lang="ts">
  import * as THREE from 'three';
  import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
  import {
    FLACON_3D_SPECS,
    buildAmiraFlacon3D,
    type Flacon3DInstance,
  } from '../lib/amiraFlaconModels';
  import { createAmiraSoundEngine, type AmiraSoundEngine } from '../lib/amiraSoundEngine';
  import { PRODUCTS } from '../data/catalog';
  import { store } from '../stores/cart.svelte';

  let trackEl = $state<HTMLElement | null>(null);
  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let barFillEl = $state<HTMLDivElement | null>(null);

  let activeFlaconIdx = $state(0);
  let activePhase = $state(0);
  let soundEngine = $state<AmiraSoundEngine | null>(null);

  let activeSpec = $derived(FLACON_3D_SPECS[activeFlaconIdx]);
  let activeCatalogProduct = $derived(
    PRODUCTS.find((p) => p.slug === activeSpec.slug) ?? PRODUCTS[0]
  );

  let phaseLabel = $derived(
    activePhase === 0
      ? '00s · ВРЪХНИ НОТКИ'
      : activePhase === 1
        ? '15m · СЪРЦЕ НА АРОМАТА'
        : activePhase === 2
          ? '06h · БАЗОВ ШЛЕЙФ'
          : '24h · 50% EXTRAIT'
  );

  let activeNoteText = $derived(
    activePhase === 0
      ? activeSpec.notes.top
      : activePhase === 1
        ? activeSpec.notes.heart
        : activeSpec.notes.base
  );

  let switchBottleFn: ((idx: number) => void) | null = null;
  let triggerSprayFn: (() => void) | null = null;

  function selectFlacon(idx: number) {
    activeFlaconIdx = idx;
    soundEngine?.playCrystalChime();
    switchBottleFn?.(idx);
  }

  function sprayNow() {
    soundEngine?.playSpritz();
    triggerSprayFn?.();
  }

  function jumpToPhase(targetP: number) {
    if (!trackEl || typeof window === 'undefined') return;
    const rect = trackEl.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const scrollable = Math.max(1, trackEl.offsetHeight - window.innerHeight);
    window.scrollTo({ top: trackTop + scrollable * targetP, behavior: 'smooth' });
  }

  $effect(() => {
    const track = trackEl;
    const canvas = canvasEl;
    if (!track || !canvas || typeof window === 'undefined') return;

    const snd = createAmiraSoundEngine();
    soundEngine = snd;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return () => snd.destroy();
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 50);
    camera.position.set(0, 0.25, 5.4);

    // Studio Rim Lighting
    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.3);
    keyLight.position.set(3.8, 4.6, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.SpotLight(0xd4af37, 5.5, 18, Math.PI / 4, 0.65);
    rimLight.position.set(-3.2, 3.6, -2.5);
    scene.add(rimLight);

    const warmUnder = new THREE.PointLight(0xff9442, 1.4, 12);
    warmUnder.position.set(1.4, -1.8, 2.5);
    scene.add(warmUnder);

    const pivot = new THREE.Group();
    scene.add(pivot);

    // Orbiting liquid-gold aura micro-particles (360)
    const AURA_COUNT = 360;
    const auraPos = new Float32Array(AURA_COUNT * 3);
    for (let i = 0; i < AURA_COUNT; i++) {
      const r = 1.55 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 3.8;
      auraPos[i * 3] = Math.cos(theta) * r;
      auraPos[i * 3 + 1] = y;
      auraPos[i * 3 + 2] = Math.sin(theta) * r;
    }
    const auraGeo = new THREE.BufferGeometry();
    auraGeo.setAttribute('position', new THREE.BufferAttribute(auraPos, 3));
    const auraMat = new THREE.PointsMaterial({
      color: 0xf2dfb4,
      size: 0.028,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const auraPoints = new THREE.Points(auraGeo, auraMat);
    pivot.add(auraPoints);

    // Volumetric 3D spray mist pool
    const MIST_COUNT = 140;
    const mistPos = new Float32Array(MIST_COUNT * 3);
    const mistVel = new Float32Array(MIST_COUNT * 3);
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    const mistMat = new THREE.PointsMaterial({
      color: 0xf5d27a,
      size: 0.068,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mistPoints = new THREE.Points(mistGeo, mistMat);
    pivot.add(mistPoints);

    let currentFlacon: Flacon3DInstance | null = null;
    let manualSprayTimer = 0;

    function resetMistBurst() {
      for (let i = 0; i < MIST_COUNT; i++) {
        mistPos[i * 3] = (Math.random() - 0.5) * 0.08;
        mistPos[i * 3 + 1] = 1.15;
        mistPos[i * 3 + 2] = (Math.random() - 0.5) * 0.08;
        const a = Math.random() * Math.PI * 2;
        const sp = 0.015 + Math.random() * 0.036;
        mistVel[i * 3] = Math.cos(a) * sp;
        mistVel[i * 3 + 1] = 0.024 + Math.random() * 0.048;
        mistVel[i * 3 + 2] = Math.sin(a) * sp;
      }
      mistGeo.attributes.position.needsUpdate = true;
    }

    function mountFlacon(idx: number) {
      if (currentFlacon) {
        pivot.remove(currentFlacon.root);
        currentFlacon.dispose();
      }
      const spec = FLACON_3D_SPECS[idx];
      currentFlacon = buildAmiraFlacon3D(spec);
      mistMat.color.set(spec.mistHex);
      pivot.add(currentFlacon.root);
    }

    mountFlacon(activeFlaconIdx);

    switchBottleFn = (idx: number) => mountFlacon(idx);
    triggerSprayFn = () => {
      manualSprayTimer = 2.1;
      resetMistBurst();
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      pivot.position.x = w >= 960 ? 1.12 : 0;
    };
    onResize();
    window.addEventListener('resize', onResize, { passive: true });

    let rawProgress = 0;
    let smoothP = 0;
    let lastPhase = 0;
    const onScroll = () => {
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      rawProgress = raw;
      const nextPhase = raw < 0.28 ? 0 : raw < 0.58 ? 1 : raw < 0.84 ? 2 : 3;
      if (nextPhase !== lastPhase) {
        lastPhase = nextPhase;
        activePhase = nextPhase;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    let visible = true;
    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    obs.observe(track);

    let raf = 0;
    const clock = new THREE.Clock();
    let lastScrollMistTriggered = false;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!visible || document.hidden || window.scrollY < window.innerHeight * 0.2) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      smoothP += (rawProgress - smoothP) * 0.09;
      if (barFillEl) {
        barFillEl.style.transform = `scaleX(${smoothP.toFixed(4)})`;
      }

      if (currentFlacon) {
        // Scroll-driven orbital rotation + subtle levitation
        pivot.rotation.y = -0.35 + smoothP * Math.PI * 2.1 + Math.sin(t * 0.45) * 0.14;
        pivot.position.y = Math.sin(t * 0.9) * 0.06;

        // Magnetic cap levitates cleanly during Act II & III or manual spray
        const scrollCapLift =
          smoothP > 0.24 && smoothP < 0.84
            ? Math.sin(((smoothP - 0.24) / 0.6) * Math.PI) * 0.78
            : 0;
        const targetLift = manualSprayTimer > 0.35 ? 0.82 : scrollCapLift;
        const targetCapY = currentFlacon.baseCapY + targetLift;
        currentFlacon.capGroup.position.y += (targetCapY - currentFlacon.capGroup.position.y) * 0.12;
      }

      // Trigger subtle volumetric mist burst automatically when entering Act III
      if (smoothP > 0.56 && smoothP < 0.78) {
        if (!lastScrollMistTriggered && manualSprayTimer <= 0) {
          lastScrollMistTriggered = true;
          manualSprayTimer = 1.8;
          resetMistBurst();
        }
      } else {
        lastScrollMistTriggered = false;
      }

      if (manualSprayTimer > 0) {
        manualSprayTimer -= dt;
        mistMat.opacity = Math.min(0.88, manualSprayTimer * 0.65);
        for (let i = 0; i < MIST_COUNT; i++) {
          mistPos[i * 3] += mistVel[i * 3];
          mistPos[i * 3 + 1] += mistVel[i * 3 + 1];
          mistPos[i * 3 + 2] += mistVel[i * 3 + 2];
          mistVel[i * 3 + 1] *= 0.985;
        }
        mistGeo.attributes.position.needsUpdate = true;
      } else {
        mistMat.opacity = 0;
      }

      auraPoints.rotation.y = t * 0.12;
      camera.position.z = 5.45 - smoothP * 0.75;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      currentFlacon?.dispose();
      auraGeo.dispose();
      auraMat.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      snd.destroy();
      soundEngine = null;
      switchBottleFn = null;
      triggerSprayFn = null;
    };
  });
</script>

<section class="scroll-alchemy-track" id="studio-3d" bind:this={trackEl}>
  <!-- Full-Viewport Sticky 3D WebGL Stage (ZERO boxes!) -->
  <div class="sticky-alchemy-stage">
    <canvas class="alchemy-canvas" bind:this={canvasEl}></canvas>
    <div class="alchemy-vignette" aria-hidden="true"></div>

    <!-- Top-Right Floating Liquid-Glass Olfactory Telemetry HUD -->
    <aside class="alchemy-telemetry" aria-label="Жива телеметрия на аромата">
      <div class="hud-head">
        <span class="hud-dot"></span>
        <span>MAISON AMIRA · 3D ATELIER</span>
      </div>
      <div class="hud-rows">
        <div class="hud-row">
          <span>ФЛАКОН</span>
          <strong>{activeSpec.labelTitle}</strong>
        </div>
        <div class="hud-row">
          <span>ФАЗА</span>
          <strong>{phaseLabel}</strong>
        </div>
        <div class="hud-row">
          <span>КОНЦЕНТРАЦИЯ</span>
          <strong>{activeSpec.concentration}</strong>
        </div>
        <div class="hud-row highlight">
          <span>АКТИВНИ НОТКИ</span>
          <strong>{activeNoteText}</strong>
        </div>
      </div>
      <div class="hud-bar">
        <div class="hud-bar-fill" bind:this={barFillEl}></div>
      </div>
    </aside>

    <!-- Bottom Floating Liquid-Glass Phase & 6-Bottle Scrubber Dock -->
    <div class="alchemy-dock" role="group" aria-label="Контроли на 3D флакона">
      <div class="dock-row">
        {#each FLACON_3D_SPECS as fl, i (fl.slug)}
          <button
            type="button"
            class="dock-pill"
            class:is-active={i === activeFlaconIdx}
            onclick={() => selectFlacon(i)}
          >
            {fl.labelTitle}
          </button>
        {/each}
      </div>
      <div class="dock-row dock-actions">
        <button type="button" class="dock-pill" class:is-active={activePhase === 0} onclick={() => jumpToPhase(0.05)}>00s Връхни</button>
        <button type="button" class="dock-pill" class:is-active={activePhase === 1} onclick={() => jumpToPhase(0.38)}>15m Сърце</button>
        <button type="button" class="dock-pill" class:is-active={activePhase === 2} onclick={() => jumpToPhase(0.68)}>06h База</button>
        <button type="button" class="dock-pill" class:is-active={activePhase === 3} onclick={() => jumpToPhase(0.95)}>24h Extrait</button>
        <button type="button" class="dock-spray" onclick={sprayNow}>✦ Пръсни (SFX)</button>
        <button type="button" class="dock-buy" onclick={() => store.add(activeCatalogProduct, true)}>
          + €{activeSpec.priceEur.toFixed(0)}
        </button>
      </div>
    </div>
  </div>

  <!-- Left Scrolling Liquid-Glass Narrative Sheets -->
  <div class="alchemy-narrative">
    <article class="glass-act-sheet" class:is-active={activePhase === 0}>
      <span class="act-tag">АКТ I · T = 00 СЕКУНДИ · ПЪРВО ВПЕЧАТЛЕНИЕ</span>
      <h2>{activeSpec.labelTitle} — Връхни нотки</h2>
      <p>
        Вдъхновен от <strong>{activeSpec.inspiredBy}</strong>. Първият миг разгръща кристална свежест и
        мигновена проекция върху кожата.
      </p>
      <div class="act-meta">{activeSpec.notes.top}</div>
    </article>

    <article class="glass-act-sheet" class:is-active={activePhase === 1}>
      <span class="act-tag">АКТ II · T = 15 МИНУТИ · МАГНИТНА КАПАЧКА</span>
      <h2>Сърцето на композицията</h2>
      <p>
        Докато скролвате, магнитната капачка с 24K златни рингове се повдига, а чистата парфюмна
        есенция се слива с топлината на кожата.
      </p>
      <div class="act-meta">{activeSpec.notes.heart}</div>
    </article>

    <article class="glass-act-sheet" class:is-active={activePhase === 2}>
      <span class="act-tag">АКТ III · T = 06 ЧАСА · ШЛЕЙФ И ДЪЛБОЧИНА</span>
      <h2>Базови акорди и златна мъгла</h2>
      <p>
        Френският алкохол и до 50% концентрирано ароматно масло създават плътен, хипнотичен шлейф,
        който остава в стаята след вас.
      </p>
      <div class="act-meta">{activeSpec.notes.base}</div>
    </article>

    <article class="glass-act-sheet" class:is-active={activePhase === 3}>
      <span class="act-tag">АКТ IV · T = 24 ЧАСА · EXTRAIT DE PARFUM</span>
      <h2>18–24 ч. трайност · €{activeSpec.priceEur.toFixed(2)}</h2>
      <p>
        Две впръсквания са достатъчни за цял ден и вечер. При 2 парфюма системата автоматично прилага
        <strong>−20% отстъпка</strong> на втория.
      </p>
      <div class="act-meta">{activeSpec.concentration} · 50 ml · Бутик Варна</div>
    </article>
  </div>
</section>
