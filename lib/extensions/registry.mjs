const kinds = ['widgets', 'charts', 'themes', 'adapters', 'templates'];
const idPattern = /^[a-z][a-z0-9-]{0,31}\.[a-z][a-z0-9-]{0,31}$/;

export const EXTENSION_API_VERSION = 1;

export function createDashboardRegistry(plugins = []) {
  let records = Object.fromEntries(kinds.map(kind => [kind, new Map()]));
  const names = new Set();

  function register(plugin) {
    if (plugin?.apiVersion !== EXTENSION_API_VERSION) throw new Error('Unsupported extension API version.');
    if (typeof plugin.id !== 'string' || !idPattern.test(plugin.id) || names.has(plugin.id)) throw new Error('Invalid or duplicate extension ID.');
    const next = Object.fromEntries(kinds.map(kind => [kind, new Map(records[kind])]));
    for (const kind of kinds) {
      const entries = plugin[kind] ?? [];
      if (!Array.isArray(entries)) throw new Error('Invalid extension entries for ' + kind);
      for (const entry of entries) {
        if (typeof entry?.id !== 'string' || !idPattern.test(entry.id) || next[kind].has(entry.id) ||
          typeof entry.title !== 'string' || !entry.title.trim()) throw new Error('Invalid or duplicate extension entry in ' + kind);
        if ((kind === 'widgets' || kind === 'charts' || kind === 'templates') && typeof entry.render !== 'function') throw new Error('Missing renderer for ' + entry.id);
        if (kind === 'adapters' && typeof entry.load !== 'function') throw new Error('Missing adapter loader for ' + entry.id);
        if (kind === 'themes') {
          if (!entry.tokens || Object.entries(entry.tokens).some(([key, value]) => !/^--[a-z0-9-]+$/.test(key) || typeof value !== 'string')) {
            throw new Error('Invalid theme tokens for ' + entry.id);
          }
        }
        next[kind].set(entry.id, Object.freeze(kind === 'themes' ? { ...entry, tokens: Object.freeze({ ...entry.tokens }) } : { ...entry }));
      }
    }
    records = next;
    names.add(plugin.id);
  }
  const api = { register, get: (kind, id) => records[kind]?.get(id), list: kind => [...(records[kind]?.values() ?? [])] };
  plugins.forEach(register);
  return Object.freeze(api);
}
