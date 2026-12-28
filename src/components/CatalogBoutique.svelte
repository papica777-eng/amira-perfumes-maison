<script lang="ts">
  import { PRODUCTS, type Product } from '../data/catalog';
  import { store } from '../stores/cart.svelte';
  import { UI } from '../data/i18n';
  import { asset } from '../lib/paths';

  type FilterTab = 'all' | 'perfume' | 'women' | 'men' | 'unisex' | 'bundle' | 'candle' | 'pet';

  let tab = $state<FilterTab>('all');
  let query = $state('');
  let sort = $state<'featured' | 'price-asc' | 'price-desc'>('featured');

  let t = $derived(UI[store.lang]);

  let filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (tab === 'perfume' && p.category !== 'perfume') return false;
      if (tab === 'bundle' && p.category !== 'bundle') return false;
      if (tab === 'candle' && p.category !== 'candle') return false;
      if (tab === 'pet' && p.category !== 'pet') return false;
      if (tab === 'women' && p.gender !== 'women') return false;
      if (tab === 'men' && p.gender !== 'men') return false;
      if (tab === 'unisex' && !(p.category === 'perfume' && p.gender === 'unisex')) return false;

      if (!q) return true;
      const hay = [
        p.name,
        p.subtitleBg,
        p.subtitleEn,
        p.inspiredBy ?? '',
        ...p.topNotes,
        ...p.heartNotes,
        ...p.baseNotes,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    if (sort === 'price-asc') {
      list = [...list].sort((a, b) => a.priceEur - b.priceEur);
    } else if (sort === 'price-desc') {
      list = [...list].sort((a, b) => b.priceEur - a.priceEur);
    }
    return list;
  });

  const tabs: Array<{ id: FilterTab; bg: string; en: string }> = [
    { id: 'all', bg: 'Всички (23)', en: 'All (23)' },
    { id: 'perfume', bg: 'Нишови парфюми (13)', en: 'Niche Perfumes (13)' },
    { id: 'unisex', bg: 'Унисекс', en: 'Unisex' },
    { id: 'men', bg: 'Мъжки', en: 'Men' },
    { id: 'women', bg: 'Дамски', en: 'Women' },
    { id: 'bundle', bg: 'Комплекти (4)', en: 'Bundles (4)' },
    { id: 'candle', bg: 'Соеви свещи (4)', en: 'Soy Candles (4)' },
    { id: 'pet', bg: 'Домашни любимци (2)', en: 'Pet Care (2)' },
  ];

  function openQuickView(p: Product) {
    store.quickView = p;
  }
</script>

<section id="catalog" class="section">
  <div class="container">
    <span class="kicker">{t.catalogKicker}</span>
    <h2 class="section-title">{t.catalogTitle}</h2>

    <div class="catalog-toolbar">
      <div class="filter-tabs" role="tablist" aria-label="Категории продукти">
        {#each tabs as item (item.id)}
          <button
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            class:active={tab === item.id}
            onclick={() => (tab = item.id)}
          >
            {store.lang === 'bg' ? item.bg : item.en}
          </button>
        {/each}
      </div>
    </div>

    <div class="catalog-search-row">
      <input
        type="search"
        bind:value={query}
        placeholder={t.searchPlaceholder}
        aria-label="Търсене в каталога"
      />
      <select bind:value={sort} aria-label="Сортиране">
        <option value="featured">{store.lang === 'bg' ? 'Препоръчани' : 'Featured'}</option>
        <option value="price-asc">{store.lang === 'bg' ? 'Цена: ниска → висока' : 'Price: Low → High'}</option>
        <option value="price-desc">{store.lang === 'bg' ? 'Цена: висока → ниска' : 'Price: High → Low'}</option>
      </select>
    </div>

    <div class="product-grid">
      {#each filtered as p (p.slug)}
        <article class="product-card">
          <div class="card-img is-cutout">
            <img src={asset(`/images/products-cutout/${p.slug}.webp`)} alt={p.alt} loading="lazy" />
            {#if p.badgeBg}
              <span class="card-badge">
                {store.lang === 'bg' ? p.badgeBg : (p.badgeEn ?? p.badgeBg)}
              </span>
            {/if}
            <span class="card-conc">{p.concentration}</span>
          </div>

          <div class="card-body">
            <h3>{p.name}</h3>
            <p class="card-sub">{store.lang === 'bg' ? p.subtitleBg : p.subtitleEn}</p>
            <p class="card-notes">
              {p.topNotes.slice(0, 2).join(', ')} · {p.baseNotes.slice(0, 2).join(', ')}
            </p>

            <div class="card-footer">
              <div class="price-wrap">
                <strong>€{p.priceEur.toFixed(2)}</strong>
                {#if p.compareAtEur}
                  <del>€{p.compareAtEur.toFixed(2)}</del>
                {/if}
              </div>

              <div class="card-btns">
                <button
                  type="button"
                  class="icon-btn"
                  onclick={() => openQuickView(p)}
                  aria-label={`Детайли за ${p.name}`}
                >
                  {store.lang === 'bg' ? 'Нотки' : 'Notes'}
                </button>
                <button
                  type="button"
                  class="add-mini"
                  onclick={() => store.add(p, false)}
                >
                  + {store.lang === 'bg' ? 'Купи' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>

{#if store.quickView}
  {@const qv = store.quickView}
  <div
    class="modal-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label={qv.name}
    onclick={(e) => {
      if (e.target === e.currentTarget) store.quickView = null;
    }}
  >
    <div class="modal-card">
      <button
        type="button"
        class="modal-close"
        onclick={() => (store.quickView = null)}
        aria-label="Затвори"
      >
        ✕
      </button>

      <div class="modal-media">
        <img src={qv.image} alt={qv.alt} />
      </div>

      <div class="modal-body">
        <span class="kicker">{qv.concentration} · {qv.volume}</span>
        <h3 style="font-family: var(--font-display, 'Cormorant Garamond', serif); font-size: 2rem;">
          {qv.name}
        </h3>
        <p style="color: #f2dfb4; font-size: 0.9rem; margin-top: 0.25rem;">
          {store.lang === 'bg' ? qv.subtitleBg : qv.subtitleEn}
        </p>
        <p style="color: #a9a093; font-size: 0.9rem; margin: 0.9rem 0 1.2rem;">
          {store.lang === 'bg' ? qv.descriptionBg : qv.descriptionEn}
        </p>

        <div class="olfactory-pyramid">
          <div class="pyr-tier">
            <span>{t.topNotes}</span>
            <strong>{qv.topNotes.join(' · ')}</strong>
          </div>
          <div class="pyr-tier">
            <span>{t.heartNotes}</span>
            <strong>{qv.heartNotes.join(' · ')}</strong>
          </div>
          <div class="pyr-tier">
            <span>{t.baseNotes}</span>
            <strong>{qv.baseNotes.join(' · ')}</strong>
          </div>
        </div>

        <div class="match-actions" style="margin-top: 1.2rem;">
          <span class="price-tag">€{qv.priceEur.toFixed(2)}</span>
          <button
            type="button"
            class="btn btn-gold"
            onclick={() => {
              store.add(qv, true);
              store.quickView = null;
            }}
          >
            {t.addToCart}
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}
