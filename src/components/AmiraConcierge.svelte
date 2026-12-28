<script lang="ts">
  import { store } from '../stores/cart.svelte';
  import {
    answerConcierge,
    createWelcomeReply,
    type ConciergeReply,
  } from '../lib/amiraConciergeEngine';

  let open = $state(false);
  let input = $state('');
  let messages = $state<ConciergeReply[]>([createWelcomeReply('bg')]);

  const quickPrompts = [
    'Нещо като Baccarat Rouge 540?',
    'Най-силен мъжки за зима',
    'Подаръчен комплект',
    'Доставка и −20% отстъпка',
  ];

  function send(text?: string) {
    const q = (text ?? input).trim();
    if (!q) return;
    messages = [
      ...messages,
      { id: 'u-' + Date.now(), role: 'user', text: q },
      answerConcierge(q, store.lang),
    ];
    input = '';
  }

  $effect(() => {
    if (typeof window === 'undefined') return;
    const onOpen = () => {
      open = true;
    };
    window.addEventListener('amira:open-concierge', onOpen);
    return () => window.removeEventListener('amira:open-concierge', onOpen);
  });
</script>

<button
  type="button"
  class="concierge-orb"
  onclick={() => (open = !open)}
  aria-label="Отвори личен парфюмерист AMIRA"
>
  <span class="orb-glyph">✦</span>
  <span class="orb-label">{store.lang === 'bg' ? 'Парфюмерист AI' : 'AI Perfumer'}</span>
</button>

{#if open}
  <div class="concierge-drawer" role="dialog" aria-label="AMIRA AI Парфюмерист">
    <div class="concierge-head">
      <div>
        <strong>✦ MAISON AMIRA · SOMMELIER</strong>
        <small>{store.lang === 'bg' ? 'Личен консултант по аромати' : 'Personal Fragrance Concierge'}</small>
      </div>
      <button type="button" onclick={() => (open = false)} aria-label="Затвори">✕</button>
    </div>

    <div class="concierge-feed">
      {#each messages as m (m.id)}
        <div class="msg" class:is-user={m.role === 'user'}>
          <p>{m.text}</p>
          {#if m.products && m.products.length > 0}
            <div class="msg-products">
              {#each m.products as p (p.slug)}
                <div class="mini-prod">
                  <img src={p.image} alt={p.alt} />
                  <div>
                    <strong>{p.name}</strong>
                    <small>{p.inspiredBy ?? p.concentration} · €{p.priceEur.toFixed(2)}</small>
                  </div>
                  <button type="button" onclick={() => store.add(p, true)}>+ Купи</button>
                </div>
              {/each}
            </div>
          {/if}
        </div>
      {/each}
    </div>

    <div class="concierge-chips">
      {#each quickPrompts as qp}
        <button type="button" onclick={() => send(qp)}>{qp}</button>
      {/each}
    </div>

    <form
      class="concierge-input"
      onsubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <input
        type="text"
        bind:value={input}
        placeholder={store.lang === 'bg' ? 'Питайте за аромат, нотка или подарък...' : 'Ask for a scent, note or gift...'}
      />
      <button type="submit" aria-label="Изпрати">→</button>
    </form>
  </div>
{/if}
