export function normalizeBasePath(baseHref = '/') {
  const pathname = String(baseHref).split(/[?#]/, 1)[0] || '/';
  const withLeadingSlash = pathname.startsWith('/') ? pathname : '/' + pathname;
  return withLeadingSlash.endsWith('/') ? withLeadingSlash : withLeadingSlash + '/';
}

export function parseAppLocation(pathname, search = '', basePath = '/') {
  const base = normalizeBasePath(basePath);
  let routePath = pathname || '/';
  if (routePath.startsWith(base)) {
    routePath = routePath.slice(base.length);
  } else {
    routePath = routePath.replace(/^\/+/, '');
  }
  const segments = routePath.split('/').filter(Boolean).map(segment => {
    try { return decodeURIComponent(segment); } catch { return segment; }
  });
  return { segments, query: new URLSearchParams(search || '') };
}

export function buildAppLocation(basePath, routePath = '', query = '') {
  const base = normalizeBasePath(basePath);
  const route = String(routePath || '').split('/').filter(Boolean).map(segment => { try { return encodeURIComponent(decodeURIComponent(segment)); } catch { return encodeURIComponent(segment); } }).join('/');
  const pathname = route ? base + route : base;
  const normalizedQuery = query ? (query.startsWith('?') ? query : '?' + query) : '';
  return pathname + normalizedQuery;
}
