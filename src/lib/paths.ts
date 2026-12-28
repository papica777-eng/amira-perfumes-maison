const rawBase = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

export function asset(path: string): string {
  if (!path || path === '/') return rawBase ? `${rawBase}/` : '/';
  if (/^https?:\/\//i.test(path) || path.startsWith('mailto:') || path.startsWith('tel:')) {
    return path;
  }
  const clean = path.startsWith('/') ? path : `/${path}`;
  return rawBase ? `${rawBase}${clean}` : clean;
}
