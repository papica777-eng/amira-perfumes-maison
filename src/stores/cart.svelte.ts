import { PRODUCTS, type Product } from '../data/catalog';
import type { Lang } from '../data/i18n';

export interface CartItem {
  product: Product;
  qty: number;
}

const STORAGE_KEY = 'amira_maison_cart_v1';

class MaisonStore {
  items = $state<CartItem[]>([]);
  isOpen = $state(false);
  lang = $state<Lang>('bg');
  quickView = $state<Product | null>(null);
  toast = $state<string | null>(null);

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: Array<{ slug: string; qty: number }> = JSON.parse(raw);
          const hydrated: CartItem[] = [];
          for (const entry of parsed) {
            const prod = PRODUCTS.find((p) => p.slug === entry.slug);
            if (prod && entry.qty > 0) {
              hydrated.push({ product: prod, qty: entry.qty });
            }
          }
          this.items = hydrated;
        }
      } catch {
        // Ignore corrupted storage
      }
    }
  }

  private persist() {
    if (typeof window === 'undefined') return;
    try {
      const compact = this.items.map((i) => ({ slug: i.product.slug, qty: i.qty }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage quota errors
    }
  }

  private showToast(msg: string) {
    this.toast = msg;
    setTimeout(() => {
      if (this.toast === msg) this.toast = null;
    }, 2600);
  }

  totalCount = $derived(this.items.reduce((sum, i) => sum + i.qty, 0));

  subtotalEur = $derived(
    this.items.reduce((sum, i) => sum + i.product.priceEur * i.qty, 0)
  );

  perfumeCount = $derived(
    this.items
      .filter((i) => i.product.category === 'perfume')
      .reduce((sum, i) => sum + i.qty, 0)
  );

  // Automatic AMIRA promotion: -20% on every 2nd perfume (applied to lower-priced perfume in each pair)
  secondPerfumeDiscountEur = $derived.by(() => {
    const unitPrices: number[] = [];
    for (const item of this.items) {
      if (item.product.category === 'perfume') {
        for (let k = 0; k < item.qty; k++) unitPrices.push(item.product.priceEur);
      }
    }
    if (unitPrices.length < 2) return 0;
    unitPrices.sort((a, b) => a - b);
    const pairs = Math.floor(unitPrices.length / 2);
    let discount = 0;
    for (let i = 0; i < pairs; i++) {
      discount += unitPrices[i] * 0.2;
    }
    return Math.round(discount * 100) / 100;
  });

  finalTotalEur = $derived(
    Math.max(0, Math.round((this.subtotalEur - this.secondPerfumeDiscountEur) * 100) / 100)
  );

  freeShippingThreshold = 80;

  freeShippingRemaining = $derived(
    Math.max(0, Math.round((this.freeShippingThreshold - this.finalTotalEur) * 100) / 100)
  );

  freeShippingUnlocked = $derived(this.finalTotalEur >= this.freeShippingThreshold);

  freeShippingProgress = $derived(
    Math.min(100, Math.round((this.finalTotalEur / this.freeShippingThreshold) * 100))
  );

  add(product: Product, openDrawer = false) {
    const existing = this.items.find((i) => i.product.slug === product.slug);
    if (existing) {
      existing.qty += 1;
      this.items = [...this.items];
    } else {
      this.items = [...this.items, { product, qty: 1 }];
    }
    this.persist();
    this.showToast(
      this.lang === 'bg'
        ? `${product.name} е добавен в количката`
        : `${product.name} added to bag`
    );
    if (openDrawer) this.isOpen = true;
  }

  updateQty(slug: string, delta: number) {
    const next: CartItem[] = [];
    for (const item of this.items) {
      if (item.product.slug === slug) {
        const q = item.qty + delta;
        if (q > 0) next.push({ ...item, qty: q });
      } else {
        next.push(item);
      }
    }
    this.items = next;
    this.persist();
  }

  remove(slug: string) {
    this.items = this.items.filter((i) => i.product.slug !== slug);
    this.persist();
  }

  clear() {
    this.items = [];
    this.persist();
  }

  toggleLang() {
    this.lang = this.lang === 'bg' ? 'en' : 'bg';
  }
}

export const store = new MaisonStore();
