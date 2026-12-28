<script lang="ts">
  import { PRODUCTS } from '../data/catalog';
  import { store } from '../stores/cart.svelte';
  import { UI } from '../data/i18n';

  let checkoutMode = $state(false);
  let orderPlaced = $state<string | null>(null);
  let customerName = $state('');
  let customerPhone = $state('');
  let courier = $state<'speedy' | 'econt'>('speedy');
  let city = $state('Варна');
  let office = $state('Офис Спиди — Варна, ТЦ „Ян Палах“');
  let payment = $state<'cod' | 'card'>('cod');

  let t = $derived(UI[store.lang]);

  let upsellProduct = $derived.by(() => {
    const inCart = new Set(store.items.map((i) => i.product.slug));
    if (store.perfumeCount === 1) {
      return PRODUCTS.find((p) => p.category === 'perfume' && !inCart.has(p.slug)) ?? null;
    }
    if (!store.freeShippingUnlocked) {
      return PRODUCTS.find((p) => p.category === 'candle' && !inCart.has(p.slug)) ?? null;
    }
    return null;
  });

  function submitDemoOrder(e: Event) {
    e.preventDefault();
    const id = 'AMR-' + Math.floor(100000 + Math.random() * 900000);
    orderPlaced = id;
    store.clear();
  }
</script>

{#if store.isOpen}
  <div
    class="cart-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label="Количка"
    onclick={(e) => {
      if (e.target === e.currentTarget) {
        store.isOpen = false;
        checkoutMode = false;
        orderPlaced = null;
      }
    }}
  >
    <aside class="cart-panel">
      <div class="cart-head">
        <h3>
          {#if orderPlaced}
            {store.lang === 'bg' ? 'Поръчка потвърдена' : 'Order Confirmed'}
          {:else if checkoutMode}
            {store.lang === 'bg' ? 'Бърза поръчка' : 'Express Checkout'}
          {:else}
            {t.cart} ({store.totalCount})
          {/if}
        </h3>
        <button
          type="button"
          onclick={() => {
            store.isOpen = false;
            checkoutMode = false;
            orderPlaced = null;
          }}
          aria-label="Затвори количката"
        >
          ✕
        </button>
      </div>

      {#if orderPlaced}
        <div class="checkout-form">
          <div class="promo-alert" style="margin: 0;">
            ✦ {store.lang === 'bg'
              ? `Демо поръчка № ${orderPlaced} е регистрирана успешно!`
              : `Demo order #${orderPlaced} registered successfully!`}
          </div>
          <p style="color: #a9a093; font-size: 0.9rem; margin-top: 0.5rem;">
            {store.lang === 'bg'
              ? `Куриер: ${courier === 'speedy' ? 'Спиди' : 'Еконт'} · ${city} (${office}). Това е интерактивен VIP демо checkout, готов за директна връзка със Shopify / Stripe / API на Еконт и Спиди.`
              : `Courier: ${courier.toUpperCase()} · ${city}. Interactive VIP demo checkout ready for live Shopify / Stripe / Speedy & Econt API integration.`}
          </p>
          <button
            type="button"
            class="btn btn-gold"
            onclick={() => {
              orderPlaced = null;
              checkoutMode = false;
              store.isOpen = false;
            }}
          >
            {store.lang === 'bg' ? 'Обратно към бутика' : 'Back to Boutique'}
          </button>
        </div>
      {:else if checkoutMode}
        <form class="checkout-form" onsubmit={submitDemoOrder}>
          <div class="demo-note">
            ✦ {store.lang === 'bg'
              ? 'Интерактивен 1-страничен checkout (Спиди / Еконт) — демо режим.'
              : 'Interactive 1-page Speedy / Econt checkout — live demo mode.'}
          </div>

          <label>
            {store.lang === 'bg' ? 'Име и фамилия' : 'Full Name'}
            <input type="text" required bind:value={customerName} placeholder="Иван Иванов" />
          </label>

          <label>
            {store.lang === 'bg' ? 'Телефон за куриер' : 'Phone Number'}
            <input type="tel" required bind:value={customerPhone} placeholder="+359 888 000 000" />
          </label>

          <label>
            {store.lang === 'bg' ? 'Куриер' : 'Courier'}
            <select bind:value={courier}>
              <option value="speedy">
                Спиди {store.freeShippingUnlocked ? '(БЕЗПЛАТНО над €80)' : '(до офис)'}
              </option>
              <option value="econt">Еконт (до офис или адрес)</option>
            </select>
          </label>

          <label>
            {store.lang === 'bg' ? 'Град' : 'City'}
            <select bind:value={city}>
              <option value="Варна">Варна</option>
              <option value="София">София</option>
              <option value="Бургас">Бургас</option>
              <option value="Пловдив">Пловдив</option>
              <option value="Русе">Русе</option>
              <option value="Стара Загора">Стара Загора</option>
            </select>
          </label>

          <label>
            {store.lang === 'bg' ? 'Офис / Адрес' : 'Office / Address'}
            <input type="text" required bind:value={office} />
          </label>

          <label>
            {store.lang === 'bg' ? 'Начин на плащане' : 'Payment Method'}
            <select bind:value={payment}>
              <option value="cod">
                {store.lang === 'bg' ? 'Наложен платеж при доставка (преглед и тест)' : 'Cash on Delivery'}
              </option>
              <option value="card">
                {store.lang === 'bg' ? 'Банкова карта (Stripe / Apple Pay / Google Pay)' : 'Card (Stripe / Apple Pay)'}
              </option>
            </select>
          </label>

          <div style="display: flex; gap: 0.6rem; margin-top: 0.5rem;">
            <button
              type="button"
              class="btn btn-ghost"
              onclick={() => (checkoutMode = false)}
            >
              ← {store.lang === 'bg' ? 'Назад' : 'Back'}
            </button>
            <button type="submit" class="btn btn-gold" style="flex: 1;">
              {store.lang === 'bg' ? 'Завърши поръчката' : 'Place Order'} · €{store.finalTotalEur.toFixed(2)}
            </button>
          </div>
        </form>
      {:else}
        <div class="shipping-bar">
          {#if store.freeShippingUnlocked}
            ✦ {t.freeShippingDone}
          {:else}
            {t.freeShippingLeft} <strong>€{store.freeShippingRemaining.toFixed(2)}</strong> {t.freeShippingSuffix}
          {/if}
          <div class="bar-track">
            <div class="bar-fill" style={`width: ${store.freeShippingProgress}%`}></div>
          </div>
        </div>

        {#if store.secondPerfumeDiscountEur > 0}
          <div class="promo-alert">
            ✦ {t.secondPerfumeUnlocked} <strong>-€{store.secondPerfumeDiscountEur.toFixed(2)}</strong>
          </div>
        {:else if store.perfumeCount === 1}
          <div class="promo-alert hint">
            ✦ {t.secondPerfumeHint}
          </div>
        {/if}

        <div class="cart-items">
          {#if store.items.length === 0}
            <p style="color: #a9a093; font-size: 0.9rem; padding: 2rem 0; text-align: center;">
              {t.emptyCart}
            </p>
          {:else}
            {#each store.items as item (item.product.slug)}
              <div class="cart-row">
                <img src={item.product.image} alt={item.product.alt} />
                <div>
                  <strong>{item.product.name}</strong>
                  <small>{item.product.concentration}</small>
                  <div class="qty-ctrl">
                    <button
                      type="button"
                      onclick={() => store.updateQty(item.product.slug, -1)}
                      aria-label="Намали количество"
                    >
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      onclick={() => store.updateQty(item.product.slug, 1)}
                      aria-label="Увеличи количество"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div style="text-align: right;">
                  <strong style="color: #f2dfb4;">
                    €{(item.product.priceEur * item.qty).toFixed(2)}
                  </strong>
                  <br />
                  <button
                    type="button"
                    style="font-size: 0.72rem; color: #a9a093; margin-top: 0.35rem;"
                    onclick={() => store.remove(item.product.slug)}
                  >
                    {store.lang === 'bg' ? 'Премахни' : 'Remove'}
                  </button>
                </div>
              </div>
            {/each}
          {/if}
        </div>

        {#if upsellProduct && store.items.length > 0}
          <div class="cart-upsell">
            <div>
              <strong>
                {store.perfumeCount === 1
                  ? (store.lang === 'bg' ? 'Отключи -20% на 2-ри парфюм:' : 'Unlock 20% OFF 2nd perfume:')
                  : (store.lang === 'bg' ? 'Допълни за безплатна доставка:' : 'Add for free shipping:')}
              </strong>
              <span>{upsellProduct.name} · €{upsellProduct.priceEur.toFixed(2)}</span>
            </div>
            <button type="button" onclick={() => store.add(upsellProduct, false)}>
              + {store.lang === 'bg' ? 'Добави' : 'Add'}
            </button>
          </div>
        {/if}

        {#if store.items.length > 0}
          <div class="cart-foot">
            <div class="totals">
              <div class="row">
                <span>{store.lang === 'bg' ? 'Междинна сума' : 'Subtotal'}</span>
                <span>€{store.subtotalEur.toFixed(2)}</span>
              </div>
              {#if store.secondPerfumeDiscountEur > 0}
                <div class="row discount">
                  <span>{store.lang === 'bg' ? 'Отстъпка -20% (2-ри парфюм)' : '2nd Perfume -20%'}</span>
                  <span>−€{store.secondPerfumeDiscountEur.toFixed(2)}</span>
                </div>
              {/if}
              <div class="row">
                <span>{store.lang === 'bg' ? 'Доставка (Спиди)' : 'Shipping (Speedy)'}</span>
                <span>{store.freeShippingUnlocked ? (store.lang === 'bg' ? 'БЕЗПЛАТНА' : 'FREE') : '€3.50'}</span>
              </div>
              <div class="row grand">
                <span>{store.lang === 'bg' ? 'Общо' : 'Total'}</span>
                <span>€{store.finalTotalEur.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              class="btn btn-gold"
              style="width: 100%;"
              onclick={() => (checkoutMode = true)}
            >
              {t.checkoutBtn}
            </button>
          </div>
        {/if}
      {/if}
    </aside>
  </div>
{/if}
