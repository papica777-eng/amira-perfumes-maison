<script lang="ts">
  import { siteMode, initSiteMode, setSiteMode } from '../lib/siteMode.svelte';
  import { createAmiraSoundEngine, type AmiraSoundEngine } from '../lib/amiraSoundEngine';
  import { store } from '../stores/cart.svelte';
  import { asset } from '../lib/paths';
  import AmbientGoldCanvas from './AmbientGoldCanvas.svelte';
  import Amira3DFlaconStudio from './Amira3DFlaconStudio.svelte';

  const HERO_PLATES = [
    {
      src: asset('/images/campaign/hero-amira-prive-3d.webp'),
      label: '01 · AMIRA PRIVÉ (50%)',
      alt: '3D кампания на AMIRA PRIVÉ върху черен вулканичен обсидиан със златни шафранови нишки',
    },
    {
      src: asset('/images/campaign/campaign-x-by-amira-3d.webp'),
      label: '02 · Nº X COLLECTOR',
      alt: '3D кампания на X BY AMIRA върху черен шифер с печено еспресо и кехлибарен дим',
    },
    {
      src: asset('/images/campaign/campaign-aoud-elixir-duo-3d.webp'),
      label: '03 · AOUD & ELIXIR DUO',
      alt: '3D кампания на AOUD INTENSE и ELIXIR ROYAL върху огледален бронзов мрамор',
    },
  ] as const;

  const LOOKBOOK_PLATES = [
    { src: asset('/images/campaign/campaign-caprise-porcelain-3d.webp'), cap: '01 · CAPRISE Porcelain' },
    { src: asset('/images/campaign/hero-amira-prive-3d.webp'), cap: '02 · AMIRA PRIVÉ Obsidian' },
    { src: asset('/images/campaign/campaign-x-by-amira-3d.webp'), cap: '03 · Nº X Dark Rum' },
    { src: asset('/images/campaign/campaign-aoud-elixir-duo-3d.webp'), cap: '04 · AOUD & ELIXIR Duo' },
    { src: asset('/images/campaign/campaign-boutique-atelier-3d.webp'), cap: '05 · Maison Atelier' },
  ] as const;

  const LEXICON = [
    {
      term: 'EXTRAIT 50%',
      def: 'Най-високата възможна концентрация на чисто ароматно масло — до 24 ч. трайност върху кожата.',
    },
    {
      term: 'SILLAGE',
      def: 'Благородният шлейф, който остава във въздуха секунди след като преминете.',
    },
    {
      term: 'MACÉRATION',
      def: 'Бавно отлежаване на френския алкохол и маслата за пълна дълбочина и баланс на нотките.',
    },
  ] as const;

  let plateIdx = $state(0);
  let bentoView = $state<0 | 1 | 2>(0);
  let activeLex = $state('EXTRAIT 50%');
  let modal3DOpen = $state(false);
  let salonAudioOn = $state(false);
  let varnaTime = $state('19:00');
  let soundEngine = $state<AmiraSoundEngine | null>(null);

  $effect(() => {
    initSiteMode();
    const snd = createAmiraSoundEngine();
    soundEngine = snd;

    const tick = () => {
      try {
        varnaTime = new Intl.DateTimeFormat('bg-BG', {
          timeZone: 'Europe/Sofia',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date());
      } catch {
        varnaTime = '10:00–19:30';
      }
    };
    tick();
    const tId = window.setInterval(tick, 30000);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cId = reduced
      ? 0
      : window.setInterval(() => {
          plateIdx = (plateIdx + 1) % HERO_PLATES.length;
        }, 5500);

    return () => {
      window.clearInterval(tId);
      if (cId) window.clearInterval(cId);
      snd.destroy();
      soundEngine = null;
    };
  });

  function toggleAudio() {
    if (!soundEngine) return;
    salonAudioOn = soundEngine.toggleSalonAmbience();
  }

  function openConcierge() {
    window.dispatchEvent(new CustomEvent('amira:open-concierge'));
  }
</script>

{#if siteMode.current === 'porcelain'}
  <!-- ======================================================================= -->
  <!-- EDITION 02: PORCELAIN ATELIER EDITORIAL (Parisian High-Fashion DNA)     -->
  <!-- ======================================================================= -->
  <section class="container porcelain-hero">
    <div>
      <span class="kicker">EDITION 02 · PORCELAIN ATELIER · ВАРНА</span>
      <h1 class="hero-title" style="color: #151218;">
        Тихият лукс на <span style="color: #9c7921;">Extrait de Parfum</span>
      </h1>
      <p class="section-sub" style="margin-bottom: 1.8rem;">
        Парижка естетика и до 50% чисто ароматно масло. Всяка композиция на AMIRA е създадена за
        18–24 часа присъствие — без компромиси.
      </p>
      <div class="hero-ctas">
        <button type="button" class="btn btn-gold" onclick={() => (modal3DOpen = true)}>
          ◈ Отвори 3D Флакон Студио
        </button>
        <a href="#scent-finder" class="btn btn-outline" style="color: #151218; border-color: #151218;">
          Atelier Scent Finder
        </a>
      </div>
    </div>

    <div class="porcelain-plate">
      <img
        src={asset('/images/campaign/campaign-caprise-porcelain-3d.webp')}
        alt="3D кампания на CAPRISE Porcelain Extrait de Parfum върху травертинов пиедестал"
        fetchpriority="high"
      />
    </div>
  </section>

  <section class="container" style="padding-bottom: 3.5rem;">
    <span class="kicker">3D CAMPAIGN LOOKBOOK · 5 КАДЪРА</span>
    <div class="lookbook-strip">
      {#each LOOKBOOK_PLATES as pl (pl.src)}
        <figure>
          <img src={pl.src} alt={pl.cap} loading="lazy" />
          <figcaption>{pl.cap}</figcaption>
        </figure>
      {/each}
    </div>
  </section>
{:else if siteMode.current === 'bento'}
  <!-- ======================================================================= -->
  <!-- EDITION 03: BENTO MAISON LAB (Interactive Architectural Flagship DNA)   -->
  <!-- ======================================================================= -->
  <section class="container">
    <div class="bento-grid">
      <div class="bento-tile span-8 bento-diorama">
        <img
          class="diorama-bg"
          src={bentoView === 0
            ? asset('/images/campaign/hero-amira-prive-3d.webp')
            : bentoView === 1
              ? asset('/images/campaign/campaign-caprise-porcelain-3d.webp')
              : asset('/images/campaign/campaign-boutique-atelier-3d.webp')}
          alt="Интерактивна 3D сцена на MAISON AMIRA"
          fetchpriority="high"
        />
        <div class="diorama-overlay">
          <span class="kicker">EDITION 03 · BENTO MAISON LAB</span>
          <h1 class="hero-title" style="font-size: clamp(2.2rem, 4.4vw, 3.6rem); margin-bottom: 0.75rem;">
            AMIRA <span class="gold-text">3D Atelier</span>
          </h1>
          <div class="cinema-dots" style="margin-top: 0.5rem;">
            <button type="button" class:active={bentoView === 0} onclick={() => (bentoView = 0)}>
              Noir Privé
            </button>
            <button type="button" class:active={bentoView === 1} onclick={() => (bentoView = 1)}>
              Porcelain Caprise
            </button>
            <button type="button" class:active={bentoView === 2} onclick={() => (bentoView = 2)}>
              Бутик Варна
            </button>
          </div>
        </div>
      </div>

      <div class="bento-tile span-4" style="display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <span class="kicker">БУТИК ВАРНА · НА ЖИВО</span>
          <div style="font-family: 'Cormorant Garamond', serif; font-size: 3rem; color: #f2dfb4; line-height: 1;">
            {varnaTime}
          </div>
          <p style="color: #a9a093; font-size: 0.84rem; margin-top: 0.4rem;">
            ТЦ „Ян Палах“, гр. Варна · +359 898 400 369
          </p>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.55rem; margin-top: 1.25rem;">
          <button type="button" class="btn btn-gold" onclick={() => (modal3DOpen = true)}>
            ◈ Стартирай 3D Флакон Студио
          </button>
          <button type="button" class="btn btn-outline" onclick={toggleAudio}>
            {salonAudioOn ? '♪ Салонна музика: ВКЛ' : '♪ Включи салонна атмосфера'}
          </button>
        </div>
      </div>

      <div class="bento-tile span-6">
        <span class="kicker">РЕЧНИК НА ПАРФЮМЕРИСТА</span>
        <div class="lexicon-pills">
          {#each LEXICON as lx (lx.term)}
            <button
              type="button"
              class:active={activeLex === lx.term}
              onclick={() => (activeLex = lx.term)}
            >
              {lx.term}
            </button>
          {/each}
        </div>
        <p style="color: #f5efe6; font-size: 0.92rem;">
          {LEXICON.find((x) => x.term === activeLex)?.def}
        </p>
      </div>

      <div class="bento-tile span-6" style="display: flex; align-items: center; justify-content: space-between; gap: 1rem;">
        <div>
          <span class="kicker">ЛИЧЕН AI ПАРФЮМЕРИСТ</span>
          <h3 style="font-family: 'Cormorant Garamond', serif; font-size: 1.7rem;">
            Търсиш аромат по настроение или оригинал?
          </h3>
          <p style="color: #a9a093; font-size: 0.84rem; margin-top: 0.35rem;">
            Попитай AI Sommelier или отвори Atelier Scent Finder за мигновено съвпадение.
          </p>
        </div>
        <button type="button" class="btn btn-gold" onclick={openConcierge} style="white-space: nowrap;">
          ✦ Питай AI
        </button>
      </div>
    </div>
  </section>
{:else}
  <!-- ======================================================================= -->
  <!-- EDITION 01: NOIR OBSIDIAN FLAGSHIP (Default Cinema 3D Experience)       -->
  <!-- ======================================================================= -->
  <section class="cinema-hero">
    <div class="cinema-bg" aria-hidden="true">
      {#each HERO_PLATES as pl, i (pl.src)}
        <img
          src={pl.src}
          alt={pl.alt}
          class:active={i === plateIdx}
          fetchpriority={i === 0 ? 'high' : 'auto'}
        />
      {/each}
    </div>
    <AmbientGoldCanvas />

    <div class="container cinema-content">
      <span class="kicker">MAISON AMIRA · ВАРНА · EXTRAIT DE PARFUM · ДО 50% МАСЛО</span>
      <h1 class="hero-title">
        Изкуството на чистия <span class="gold-text">Extrait de Parfum</span>
      </h1>
      <p class="hero-desc">
        Нишови аромати с до <strong>50% концентрирано ароматно масло</strong> и френски алкохол.
        18–24 часа трайност, интерактивно <strong>3D Флакон Студио</strong> и 23 бутикови творения.
      </p>

      <div class="hero-ctas">
        <a href="#studio-3d" class="btn btn-gold">◈ Завърти 3D флаконите</a>
        <a href="#scent-finder" class="btn btn-outline">✦ Открий своя аромат</a>
        <button type="button" class="btn btn-ghost" onclick={() => setSiteMode('porcelain')}>
          Виж Edition 02: Porcelain →
        </button>
      </div>

      <div class="cinema-dots" role="tablist" aria-label="3D Кампании">
        {#each HERO_PLATES as pl, i (pl.src)}
          <button
            type="button"
            class:active={i === plateIdx}
            onclick={() => (plateIdx = i)}
          >
            {pl.label}
          </button>
        {/each}
      </div>
    </div>
  </section>

  <!-- LIVE EMBEDDED 3D PBR THREE.JS FLACON STUDIO -->
  <Amira3DFlaconStudio />
{/if}

{#if modal3DOpen}
  <div
    class="modal-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label="3D Флакон Студио"
    onclick={(e) => {
      if (e.target === e.currentTarget) modal3DOpen = false;
    }}
  >
    <div class="modal-card" style="width: min(1100px, 96vw); display: block; padding: 1.4rem;">
      <button
        type="button"
        class="modal-close"
        onclick={() => (modal3DOpen = false)}
        aria-label="Затвори 3D Студио"
      >
        ✕
      </button>
      <Amira3DFlaconStudio compact={true} />
    </div>
  </div>
{/if}
