// The base owns /api; individual requests own only the resource path.
export function apiBase(value = '') {
  const base = String(value || '').trim().replace(/\/+$/, '').replace(/(?:\/api)+$/, '');
  return `${base}/api`;
}
export function apiPath(value = '') {
  const path = String(value);
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(path)) throw new Error('API requests must use relative resource paths');
  return '/' + path.replace(/^\/+/, '').replace(/^(?:api\/)+/, '');
}
