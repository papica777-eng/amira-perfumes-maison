export type SiteMode = 'noir' | 'porcelain' | 'bento';

const STORAGE_KEY = 'amira-maison-mode';

function isSiteMode(val: string | null | undefined): val is SiteMode {
  return val === 'noir' || val === 'porcelain' || val === 'bento';
}

function readInitialMode(): SiteMode {
  if (typeof window === 'undefined') return 'noir';
  try {
    const params = new URLSearchParams(window.location.search);
    const param = params.get('mode');
    if (param === '1' || param === 'noir') return 'noir';
    if (param === '2' || param === 'porcelain') return 'porcelain';
    if (param === '3' || param === 'bento') return 'bento';

    const attr = document.documentElement.dataset.siteMode;
    if (isSiteMode(attr)) return attr;

    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isSiteMode(stored)) return stored;
  } catch {
    // Ignore storage/URL access errors
  }
  return 'noir';
}

class SiteModeStore {
  current = $state<SiteMode>('noir');
  initialized = false;

  init(): SiteMode {
    if (typeof window === 'undefined') return this.current;
    const mode = readInitialMode();
    this.current = mode;
    this.applyDom(mode, false);
    if (!this.initialized) {
      this.initialized = true;
      window.addEventListener('amira:site-mode', (ev: Event) => {
        const next = (ev as CustomEvent<{ mode?: SiteMode }>).detail?.mode;
        if (isSiteMode(next)) {
          this.current = next;
          this.applyDom(next, false);
        }
      });
    }
    return mode;
  }

  set(mode: SiteMode): void {
    this.current = mode;
    this.applyDom(mode, true);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('amira:site-mode', { detail: { mode } }));
    }
  }

  private applyDom(mode: SiteMode, syncUrl: boolean): void {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.siteMode = mode;
    if (!syncUrl || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
      const url = new URL(window.location.href);
      url.searchParams.set('mode', mode === 'bento' ? '3' : mode === 'porcelain' ? '2' : '1');
      window.history.replaceState(null, '', url.toString());
    } catch {
      // Ignore history/storage restrictions
    }
  }
}

export const siteMode = new SiteModeStore();

export function initSiteMode(): SiteMode {
  return siteMode.init();
}

export function setSiteMode(mode: SiteMode): void {
  siteMode.set(mode);
}
