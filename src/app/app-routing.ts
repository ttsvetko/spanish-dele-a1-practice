export interface ParsedAppLocation {
  segments: string[];
  query: URLSearchParams;
}

export function normalizeBasePath(baseHref = '/'): string {
  const pathname = String(baseHref).split(/[?#]/, 1)[0] || '/';
  const withLeadingSlash = pathname.startsWith('/') ? pathname : '/' + pathname;
  return withLeadingSlash.endsWith('/') ? withLeadingSlash : withLeadingSlash + '/';
}

export function parseAppLocation(pathname: string, search = '', basePath = '/'): ParsedAppLocation {
  const base = normalizeBasePath(basePath);
  let routePath = pathname || '/';
  if (routePath.startsWith(base)) {
    routePath = routePath.slice(base.length);
  } else {
    routePath = routePath.replace(/^\\/+/, '');
  }
  const segments = routePath.split('/').filter(Boolean).map(segment => {
    try { return decodeURIComponent(segment); } catch { return segment; }
  });
  return { segments, query: new URLSearchParams(search || '') };
}

export function buildAppLocation(basePath: string, routePath = '', query = ''): string {
  const base = normalizeBasePath(basePath);
  const route = String(routePath || '').split('/').filter(Boolean).map(segment => {
    try { return encodeURIComponent(decodeURIComponent(segment)); }
    catch { return encodeURIComponent(segment); }
  }).join('/');
  const pathname = route ? base + route : base;
  const normalizedQuery = query ? (query.startsWith('?') ? query : '?' + query) : '';
  return pathname + normalizedQuery;
}

export function migrateLegacyHash(hash: string, search = '', basePath = '/'): string | null {
  if (!String(hash || '').startsWith('#/')) return null;
  const legacy = String(hash).slice(2);
  const separator = legacy.indexOf('?');
  const routePath = separator < 0 ? legacy : legacy.slice(0, separator);
  const hashQuery = separator < 0 ? '' : legacy.slice(separator + 1);
  const query = search || (hashQuery ? '?' + hashQuery : '');
  return buildAppLocation(basePath, routePath, query);
}

export function parseLegacyUnitIndex(segment: string | null | undefined, unitCount: number): number | null {
  if (!/^\\d+$/.test(String(segment ?? ''))) return null;
  const index = Number(segment);
  return Number.isSafeInteger(index) && index >= 0 && index < unitCount ? index : null;
}
