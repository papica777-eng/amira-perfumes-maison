<script lang="ts">
  import { PERFUMES, type Product, type ScentFamily, type ScentOccasion } from '../data/catalog';
  import { store } from '../stores/cart.svelte';
  import { UI } from '../data/i18n';
  import { asset } from '../lib/paths';

  let mode = $state<'inspiration' | 'quiz'>('inspiration');
  let selectedSlug = $state<string>('amira-prive');

  // 4-step Personal Perfumer Quiz state
  let qGender = $state<'all' | 'unisex' | 'men' | 'women'>('unisex');
  let qFamily = $state<ScentFamily>('amber-vanilla');
  let qOccasion = $state<ScentOccasion>('evening');
  let qIntensity = $state<'balanced' | 'strong' | 'extreme'>('extreme');

  let t = $derived(UI[store.lang]);

  let rankedQuiz = $derived.by(() => {
    const scored = PERFUMES.map((p) => {
      let score = 62;
      if (qGender === 'all' || p.gender === qGender || p.gender === 'unisex') {
        score += p.gender === qGender ? 14 : 8;
      }
      if (p.families.includes(qFamily)) score += 14;
      if (p.occasions.includes(qOccasion)) score += 7;
      if (qIntensity === 'extreme' && p.intensity >= 5) score += 6;
      else if (qIntensity === 'strong' && p.intensity === 4) score += 6;
      else if (qIntensity === 'balanced' && p.intensity <= 3) score += 6;
      return { product: p, pct: Math.min(99, score) };
    });
    return scored.sort((a, b) => b.pct - a.pct);
  });

  let activeResult = $derived.by((): { product: Product; pct: number } => {
    if (mode === 'inspiration') {
      const found = PERFUMES.find((p) => p.slug === selectedSlug) ?? PERFUMES[0];
      return { product: found, pct: 99 };
    }
    return rankedQuiz[0];
  });

  let runnerUps = $derived(mode === 'quiz' ? rankedQuiz.slice(1, 3) : []);

  const familyLabels: Array<{ id: ScentFamily; bg: string; en: string }> = [
    { id: 'amber-vanilla', bg: 'Амбра и Ванилия', en: 'Amber & Vanilla' },
    { id: 'oud-wood', bg: 'Уд и Дървесина', en: 'Oud & Woods' },
    { id: 'fresh-citrus', bg: 'Свеж и Цитрусов', en: 'Fresh & Citrus' },
    { id: 'floral-gourmand', bg: 'Цветя и Гурме', en: 'Floral & Gourmand' },
    { id: 'spice-leather', bg: 'Подправки и Кожа', en: 'Spices & Leather' },
  ];

  const occasionLabels: Array<{ id: ScentOccasion; bg: string; en: string }> = [
    { id: 'daily', bg: 'Ежедневен', en: 'Daily' },
    { id: 'evening', bg: 'Вечерен и Клубен', en: 'Evening & Night' },
    { id: 'signature', bg: 'Подпис / Бизнес', en: 'Signature' },
    { id: 'gift', bg: 'Луксозен подарък', en: 'Luxury Gift' },
  ];
</script>

<section id="scent-finder" class="cinema-scene">
  <div class="cinema-scene__media" aria-hidden="true">
    <img
      src={asset('/images/campaign/campaign-aoud-elixir-duo-3d.webp')}
      alt=""
      loading="lazy"
      style="opacity: 0.34; object-position: center;"
    />
  </div>
  <div class="cinema-scene__content">
  <div class="container">
    <span class="kicker">{t.finderKicker}</span>
    <h2 class="section-title">{t.finderTitle}</h2>
    <p class="section-sub">{t.finderSub}</p>

    <div class="finder-shell">
      <div class="finder-modes" role="tablist" aria-label="Режим на Scent Finder">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'inspiration'}
          class:active={mode === 'inspiration'}
          onclick={() => (mode = 'inspiration')}
        >
          ✦ {t.modeInspiration}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'quiz'}
          class:active={mode === 'quiz'}
          onclick={() => (mode = 'quiz')}
        >
          ◈ {t.modeQuiz}
        </button>
      </div>

      {#if mode === 'inspiration'}
        <div class="inspiration-chips" role="group" aria-label="Избери емблематичен аромат">
          {#each PERFUMES as p (p.slug)}
            <button
              type="button"
              class:selected={selectedSlug === p.slug}
              onclick={() => (selectedSlug = p.slug)}
            >
              {p.inspiredBy}
            </button>
          {/each}
        </div>
      {:else}
        <div class="quiz-grid">
          <div class="quiz-card">
            <h4>1. {store.lang === 'bg' ? 'Характер' : 'Character'}</h4>
            <div class="quiz-options">
              <button type="button" class:active={qGender === 'unisex'} onclick={() => (qGender = 'unisex')}>
                {store.lang === 'bg' ? 'Унисекс' : 'Unisex'}
              </button>
              <button type="button" class:active={qGender === 'men'} onclick={() => (qGender = 'men')}>
                {store.lang === 'bg' ? 'Мъжки' : 'Men'}
              </button>
              <button type="button" class:active={qGender === 'women'} onclick={() => (qGender = 'women')}>
                {store.lang === 'bg' ? 'Дамски' : 'Women'}
              </button>
              <button type="button" class:active={qGender === 'all'} onclick={() => (qGender = 'all')}>
                {store.lang === 'bg' ? 'Без значение' : 'Any'}
              </button>
            </div>
          </div>

          <div class="quiz-card">
            <h4>2. {store.lang === 'bg' ? 'Ароматна фамилия' : 'Olfactory Family'}</h4>
            <div class="quiz-options">
              {#each familyLabels as fam (fam.id)}
                <button
                  type="button"
                  class:active={qFamily === fam.id}
                  onclick={() => (qFamily = fam.id)}
                >
                  {store.lang === 'bg' ? fam.bg : fam.en}
                </button>
              {/each}
            </div>
          </div>

          <div class="quiz-card">
            <h4>3. {store.lang === 'bg' ? 'Повод' : 'Occasion'}</h4>
            <div class="quiz-options">
              {#each occasionLabels as occ (occ.id)}
                <button
                  type="button"
                  class:active={qOccasion === occ.id}
                  onclick={() => (qOccasion = occ.id)}
                >
                  {store.lang === 'bg' ? occ.bg : occ.en}
                </button>
              {/each}
            </div>
          </div>

          <div class="quiz-card">
            <h4>4. {store.lang === 'bg' ? 'Интензитет и шлейф' : 'Intensity & Sillage'}</h4>
            <div class="quiz-options">
              <button
                type="button"
                class:active={qIntensity === 'extreme'}
                onclick={() => (qIntensity = 'extreme')}
              >
                {store.lang === 'bg' ? 'Екстремен Extrait 50%' : 'Extreme Extrait 50%'}
              </button>
              <button
                type="button"
                class:active={qIntensity === 'strong'}
                onclick={() => (qIntensity = 'strong')}
              >
                {store.lang === 'bg' ? 'Силен шлейф' : 'Strong Trail'}
              </button>
              <button
                type="button"
                class:active={qIntensity === 'balanced'}
                onclick={() => (qIntensity = 'balanced')}
              >
                {store.lang === 'bg' ? 'Елегантен баланс' : 'Refined Balance'}
              </button>
            </div>
          </div>
        </div>
      {/if}

      <div class="match-showcase">
        <div class="match-visual">
          <img
            src={asset(`/images/products-cutout/${activeResult.product.slug}.webp`)}
            alt={activeResult.product.alt}
            loading="lazy"
          />
          <span class="match-score-pill">
            {activeResult.pct}% {store.lang === 'bg' ? 'СЪВПАДЕНИЕ' : 'MATCH'}
          </span>
        </div>

        <div class="match-details">
          <span class="kicker">{activeResult.product.concentration} · {activeResult.product.volume}</span>
          <h3>{activeResult.product.name}</h3>
          <p class="match-inspired">
            {store.lang === 'bg'
              ? activeResult.product.subtitleBg
              : activeResult.product.subtitleEn}
          </p>
          <p class="match-desc">
            {store.lang === 'bg'
              ? activeResult.product.descriptionBg
              : activeResult.product.descriptionEn}
          </p>

          <div class="olfactory-pyramid">
            <div class="pyr-tier">
              <span>{t.topNotes}</span>
              <strong>{activeResult.product.topNotes.join(' · ')}</strong>
            </div>
            <div class="pyr-tier">
              <span>{t.heartNotes}</span>
              <strong>{activeResult.product.heartNotes.join(' · ')}</strong>
            </div>
            <div class="pyr-tier">
              <span>{t.baseNotes}</span>
              <strong>{activeResult.product.baseNotes.join(' · ')}</strong>
            </div>
          </div>

          <div class="metrics-row">
            <div class="metric-box">
              <strong>{t.longevity}: {activeResult.product.longevityHours}</strong>
              <div class="gold-bar"><i style="width: 94%"></i></div>
            </div>
            <div class="metric-box">
              <strong>{t.sillage}: {activeResult.product.sillage}/5</strong>
              <div class="gold-bar">
                <i style={`width: ${activeResult.product.sillage * 20}%`}></i>
              </div>
            </div>
            <div class="metric-box">
              <strong>{t.intensity}: {activeResult.product.intensity}/5</strong>
              <div class="gold-bar">
                <i style={`width: ${activeResult.product.intensity * 20}%`}></i>
              </div>
            </div>
          </div>

          <div class="match-actions">
            <span class="price-tag">€{activeResult.product.priceEur.toFixed(2)}</span>
            <button
              type="button"
              class="btn btn-gold"
              onclick={() => store.add(activeResult.product, true)}
            >
              {t.addToCart}
            </button>
            <button
              type="button"
              class="btn btn-ghost"
              onclick={() => (store.quickView = activeResult.product)}
            >
              {t.quickView}
            </button>
          </div>

          {#if runnerUps.length > 0}
            <div class="runner-ups">
              {#each runnerUps as r (r.product.slug)}
                <button
                  type="button"
                  class="runner-btn"
                  onclick={() => {
                    mode = 'inspiration';
                    selectedSlug = r.product.slug;
                  }}
                >
                  <div>
                    <strong>{r.product.name}</strong>
                    <small>{r.product.inspiredBy}</small>
                  </div>
                  <span>{r.pct}% · €{r.product.priceEur.toFixed(0)}</span>
                </button>
              {/each}
            </div>
          {/if}
        </div>
      </div>
    </div>
  </div>
  </div>
</section>
