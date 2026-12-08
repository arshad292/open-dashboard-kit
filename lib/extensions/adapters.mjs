export const MAX_RESPONSE_BYTES = 512 * 1024;
export const MAX_DATA_ROWS = 2500;
const kinds = ['rest', 'drf', 'fastapi', 'supabase', 'static'];
const blockedKeys = new Set(['__proto__', 'constructor', 'prototype']);
const isScalar = value => value === null || typeof value === 'boolean' ||
  (typeof value === 'string' && value.length <= 360) || (typeof value === 'number' && Number.isFinite(value));

export function normalizeData(payload, kind) {
  if (!kinds.includes(kind)) throw new Error('Unsupported data adapter.');
  const candidate = kind === 'drf' ? payload?.results : kind === 'fastapi' ? payload?.items : payload;
  if (!Array.isArray(candidate) || candidate.length > MAX_DATA_ROWS) throw new Error('Expected a list of up to 2,500 records.');
  return candidate.map(row => {
    if (!row || typeof row !== 'object' || Object.getPrototypeOf(row) !== Object.prototype) throw new Error('Expected plain records.');
    const pairs = Object.entries(row);
    if (pairs.length > 20 || pairs.some(([key, value]) => !key.trim() || key.length > 64 ||
      blockedKeys.has(key) || /[\x00-\x1f]/.test(key) || !isScalar(value))) throw new Error('Record has invalid fields or non-scalar values.');
    return Object.fromEntries(pairs);
  });
}

async function responseText(response) {
  const size = Number(response.headers.get('content-length'));
  if (size > MAX_RESPONSE_BYTES) throw new Error('Response exceeds the data limit.');
  if (!response.body) throw new Error('The response did not contain JSON.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let received = 0, text = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return text + decoder.decode();
      received += value.byteLength;
      if (received > MAX_RESPONSE_BYTES) throw new Error('Response exceeds the data limit.');
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export function createJsonAdapter({ kind, url, headers, fetcher = fetch, timeoutMs = 10000 }) {
  if (!kinds.includes(kind)) throw new Error('Unsupported data adapter.');
  if (typeof url !== 'string' || !url || /[\\\s]/.test(url)) throw new Error('Invalid data URL.');
  const remote = !url.startsWith('/') || url.startsWith('//');
  if (remote) {
    const parsed = new URL(url);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
    if ((parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && local)) || parsed.username || parsed.password) throw new Error('Use HTTPS or a local development URL without credentials.');
  }
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 60000) throw new Error('Invalid data timeout.');

  return Object.freeze({
    async load({ signal } = {}) {
      const timeout = AbortSignal.timeout(timeoutMs);
      const response = await fetcher(url, {
        method: 'GET', headers: { Accept: 'application/json', ...headers },
        credentials: 'omit', redirect: 'error',
        signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
      });
      if (!response.ok) throw new Error('Data request returned HTTP ' + response.status + '.');
      if (!/\bapplication\/(?:[\w.+-]+\+)?json\b/i.test(response.headers.get('content-type') ?? '')) {
        throw new Error('Expected a JSON response.');
      }
      return normalizeData(JSON.parse(await responseText(response)), kind);
    },
  });
}
