import { PRODUCTS, PERFUMES, type Product } from '../data/catalog';
import type { Lang } from '../data/i18n';

export interface ConciergeReply {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  products?: Product[];
}

export function createWelcomeReply(lang: Lang): ConciergeReply {
  return {
    id: 'welcome',
    role: 'assistant',
    text:
      lang === 'bg'
        ? 'Добре дошли в MAISON AMIRA! Аз съм вашият личен парфюмерист. Кажете ми кой световен аромат харесвате (напр. Baccarat Rouge 540, Aventus, Nishane Ani) или какъв повод/подарък търсите.'
        : 'Welcome to MAISON AMIRA! Tell me which iconic fragrance you love (e.g. Baccarat Rouge 540, Aventus, Nishane Ani) or what occasion you are shopping for.',
  };
}

export function answerConcierge(rawQuery: string, lang: Lang): ConciergeReply {
  const q = rawQuery.trim().toLowerCase();
  const id = 'msg-' + Date.now();

  // Shipping & promos
  if (/достав|спиди|еконт|shipping|speedy|econt/.test(q)) {
    return {
      id,
      role: 'assistant',
      text:
        lang === 'bg'
          ? 'Доставяме за 24 ч. със Спиди и Еконт с опция преглед. Поръчки над €80 ползват БЕЗПЛАТНА доставка до офис на Спиди. При 2 парфюма системата автоматично дава −20% на втория!'
          : '24h dispatch via Speedy & Econt. Orders over €80 get FREE Speedy office shipping, and buying 2 perfumes automatically unlocks 20% OFF the 2nd!',
    };
  }

  if (/варна|адрес|бутик|магазин|телефон|палах|varna|boutique|address/.test(q)) {
    return {
      id,
      role: 'assistant',
      text:
        lang === 'bg'
          ? 'Физическият бутик на AMIRA PERFUMES е в гр. Варна, ТЦ „Ян Палах“. Телефон за връзка: +359 898 400 369. Там можете да тествате на живо всички 13 Extrait de Parfum аромата.'
          : 'Visit our Varna Boutique at TC Yan Palah, Varna (+359 898 400 369) to test all 13 Extrait de Parfum creations in person.',
    };
  }

  // Direct inspiration or note match
  const matched = PRODUCTS.filter((p) => {
    const hay = [
      p.name,
      p.inspiredBy ?? '',
      p.subtitleBg,
      p.subtitleEn,
      ...p.topNotes,
      ...p.heartNotes,
      ...p.baseNotes,
    ]
      .join(' ')
      .toLowerCase();
    const tokens = q.split(/[\s,?!.]+/).filter((w) => w.length >= 3);
    return tokens.some((tk) => hay.includes(tk));
  });

  if (matched.length > 0) {
    const top = matched.slice(0, 3);
    return {
      id,
      role: 'assistant',
      text:
        lang === 'bg'
          ? `Ето най-точните попадения от колекцията на AMIRA (${top.length}):`
          : `Here are the closest matches from the AMIRA collection (${top.length}):`,
      products: top,
    };
  }

  // Intent buckets: men / women / gift / candle / pet / strongest
  if (/мъж|men|male|за него/.test(q)) {
    const picks = PERFUMES.filter((p) => p.gender === 'men' || p.slug === 'x-by-amira').slice(0, 3);
    return {
      id,
      role: 'assistant',
      text:
        lang === 'bg'
          ? 'Топ 3 мъжки Extrait de Parfum с брутален шлейф и трайност 16–24 ч.:'
          : 'Top 3 masculine Extrait de Parfum picks with 16–24h longevity:',
      products: picks,
    };
  }

  if (/дам|жен|women|her|за нея/.test(q)) {
    const picks = PERFUMES.filter((p) => p.gender === 'women' || p.slug === 'caprise').slice(0, 3);
    return {
      id,
      role: 'assistant',
      text:
        lang === 'bg'
          ? 'Най-обичаните дамски и флорално-гурме композиции на AMIRA:'
          : 'Most loved feminine & floral-gourmand AMIRA creations:',
      products: picks,
    };
  }

  if (/подар|комплект|сет|gift|bundle/.test(q)) {
    const picks = PRODUCTS.filter((p) => p.category === 'bundle').slice(0, 3);
    return {
      id,
      role: 'assistant',
      text:
        lang === 'bg'
          ? 'Луксозните подаръчни комплекти спестяват до €15 и идват готови за подаряване:'
          : 'Luxury gift sets save up to €15 and arrive ready to gift:',
      products: picks,
    };
  }

  if (/свещ|candle|дом/.test(q)) {
    const picks = PRODUCTS.filter((p) => p.category === 'candle').slice(0, 3);
    return {
      id,
      role: 'assistant',
      text:
        lang === 'bg'
          ? '100% ръчно лети соеви свещи (€13.00, 40+ ч. чисто горене):'
          : '100% hand-poured soy candles (€13.00, 40+ hour clean burn):',
      products: picks,
    };
  }

  if (/куче|любимец|pet|puppy/.test(q)) {
    const picks = PRODUCTS.filter((p) => p.gender === 'pet');
    return {
      id,
      role: 'assistant',
      text:
        lang === 'bg'
          ? 'Щадящата безалкохолна серия за домашни любимци Mr. & Miss Puppy:'
          : 'Our gentle alcohol-free pet fragrance line Mr. & Miss Puppy:',
      products: picks,
    };
  }

  // Default flagship trio
  const flagships = PERFUMES.filter((p) =>
    ['amira-prive', 'caprise', 'x-by-amira'].includes(p.slug)
  );
  return {
    id,
    role: 'assistant',
    text:
      lang === 'bg'
        ? 'Започнете с трите абсолютни флагмана на AMIRA (50% Extrait de Parfum, 18–24 ч. трайност):'
        : 'Start with our three 50% Extrait de Parfum flagships (18–24h longevity):',
    products: flagships,
  };
}
