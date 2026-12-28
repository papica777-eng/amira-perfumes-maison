<script lang="ts">
  import { store } from '../stores/cart.svelte';
  import { UI } from '../data/i18n';
  import { asset } from '../lib/paths';

  let mobileOpen = $state(false);
  let t = $derived(UI[store.lang]);
</script>

<header class="site-nav">
  <div class="container nav-inner">
    <a href={asset('/')} class="brand-mark" aria-label="AMIRA PERFUMES начало">
      <img src={asset('/images/amira-logo-gold.webp')} alt="Лого на AMIRA PERFUMES" width="84" height="30" />
      <span class="brand-wordmark">
        <strong>AMIRA</strong>
        <span>MAISON DE PARFUM</span>
      </span>
    </a>

    <nav aria-label="Основна навигация">
      <ul class="nav-links">
        <li><a href={asset('/#studio-3d')}>3D Ателие</a></li>
        <li><a href={asset('/#scent-finder')}>{t.navFinder}</a></li>
        <li><a href={asset('/#catalog')}>{t.navCatalog}</a></li>
        <li><a href={asset('/#boutique')}>{t.navBoutique}</a></li>
      </ul>
    </nav>

    <div class="nav-actions">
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
      <a href={asset('/#studio-3d')} onclick={() => (mobileOpen = false)}>3D Ателие</a>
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
