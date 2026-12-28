<script lang="ts">
  import { store } from '../stores/cart.svelte';
  import { UI } from '../data/i18n';
  import { siteMode, initSiteMode, setSiteMode, type SiteMode } from '../lib/siteMode.svelte';
  import { asset } from '../lib/paths';

  let mobileOpen = $state(false);
  let t = $derived(UI[store.lang]);

  const editions: Array<{ id: SiteMode; label: string }> = [
    { id: 'noir', label: '01 Noir' },
    { id: 'porcelain', label: '02 Porcelain' },
    { id: 'bento', label: '03 Bento' },
  ];

  $effect(() => {
    initSiteMode();
  });

  let logoSrc = $derived(
    siteMode.current === 'porcelain'
      ? asset('/images/amira-logo-dark.webp')
      : asset('/images/amira-logo-gold.webp')
  );
</script>

<div class="promo-ribbon">
  {t.promo}
</div>

<header class="site-header">
  <div class="container nav-inner">
    <a href={asset('/')} class="brand-mark" aria-label="AMIRA PERFUMES начало">
      <img src={logoSrc} alt="Лого на AMIRA PERFUMES" width="90" height="36" />
      <span class="brand-wordmark">
        <strong>AMIRA</strong>
        <span>MAISON DE PARFUM</span>
      </span>
    </a>

    <nav aria-label="Основна навигация">
      <ul class="nav-links">
        <li><a href={asset('/#studio-3d')}>3D Студио</a></li>
        <li><a href={asset('/#scent-finder')}>{t.navFinder}</a></li>
        <li><a href={asset('/#catalog')}>{t.navCatalog}</a></li>
        <li><a href={asset('/#boutique')}>{t.navBoutique}</a></li>
      </ul>
    </nav>

    <div class="nav-actions">
      <div class="edition-switcher" role="group" aria-label="Избор на визуална версия">
        {#each editions as ed (ed.id)}
          <button
            type="button"
            class:active={siteMode.current === ed.id}
            onclick={() => setSiteMode(ed.id)}
          >
            {ed.label}
          </button>
        {/each}
      </div>

      <button
        type="button"
        class="lang-pill"
        onclick={() => store.toggleLang()}
        aria-label="Смяна на език"
      >
        {store.lang === 'bg' ? 'BG · €' : 'EN · €'}
      </button>

      <button
        type="button"
        class="cart-trigger"
        onclick={() => (store.isOpen = true)}
        aria-label="Отвори количката"
      >
        <span>{t.cart}</span>
        <span class="cart-badge">{store.totalCount}</span>
      </button>

      <button
        type="button"
        class="mobile-toggle"
        onclick={() => (mobileOpen = !mobileOpen)}
        aria-label="Меню"
        aria-expanded={mobileOpen}
      >
        {mobileOpen ? '✕' : '☰'}
      </button>
    </div>
  </div>

  {#if mobileOpen}
    <div class="mobile-menu">
      <div style="display: flex; gap: 0.45rem; flex-wrap: wrap; margin-bottom: 0.5rem;">
        {#each editions as ed (ed.id)}
          <button
            type="button"
            class="lang-pill"
            onclick={() => {
              setSiteMode(ed.id);
              mobileOpen = false;
            }}
          >
            {ed.label}
          </button>
        {/each}
      </div>
      <a href={asset('/#studio-3d')} onclick={() => (mobileOpen = false)}>3D Студио</a>
      <a href={asset('/#scent-finder')} onclick={() => (mobileOpen = false)}>{t.navFinder}</a>
      <a href={asset('/#catalog')} onclick={() => (mobileOpen = false)}>{t.navCatalog}</a>
      <a href={asset('/#boutique')} onclick={() => (mobileOpen = false)}>{t.navBoutique}</a>
      <a href={asset('/contact/')} onclick={() => (mobileOpen = false)}>
        {store.lang === 'bg' ? 'Контакти' : 'Contact'}
      </a>
    </div>
  {/if}
</header>

{#if store.toast}
  <div class="maison-toast" role="status" aria-live="polite">
    ✦ {store.toast}
  </div>
{/if}
