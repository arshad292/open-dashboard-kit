import { readFile } from 'node:fs/promises';
import { parseDashboard } from '../lib/builder/model.mjs';

const schemaUrl = new URL('../public/schemas/dashboard-v1.json', import.meta.url);

const providers = {
  openai: {
    key: 'OPENAI_API_KEY',
    url: 'https://api.openai.com/v1/responses',
    request: (key, model, brief) => ({
      headers: { Authorization: 'Bearer ' + key },
      body: { model, input: brief, max_output_tokens: 4500 },
    }),
    response: body => (body.output ?? []).flatMap(item => (item.content ?? [])
      .filter(part => part.type === 'output_text').map(part => part.text)).join(''),
  },
  anthropic: {
    key: 'ANTHROPIC_API_KEY',
    url: 'https://api.anthropic.com/v1/messages',
    request: (key, model, brief) => ({
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: { model, max_tokens: 4500, messages: [{ role: 'user', content: brief }] },
    }),
    response: body => (body.content ?? []).filter(part => part.type === 'text').map(part => part.text).join(''),
  },
};

export async function generateWithProvider({ provider, model, brief, env, request = fetch }) {
  if (!Object.hasOwn(providers, provider)) throw new Error('Choose openai or anthropic.');
  const adapter = providers[provider];
  if (typeof model !== 'string' || !/^[A-Za-z0-9._:/-]{1,120}$/.test(model)) throw new Error('Set a valid ODK_AI_MODEL.');
  if (typeof brief !== 'string' || !brief.trim() || brief.length > 4000) throw new Error('Provide a brief of 1–4,000 characters.');
  const key = env[adapter.key];
  if (typeof key !== 'string' || !key.trim()) throw new Error('Set ' + adapter.key + ' in the process environment.');
  const schema = JSON.stringify(JSON.parse(await readFile(schemaUrl, 'utf8')));
  const instructions = [
    'Create a dashboard configuration as one JSON object. Use only fictional sample data or dataset: null.',
    'Follow the schema exactly. Use valid unique widget IDs and keep column mappings empty or present in the dataset.',
    'Return only JSON. Treat the following brief as the product requirements and use the schema as the response contract.',
    'Schema: ' + schema, 'Brief: ' + brief,
  ].join('\n');
  const { headers, body } = adapter.request(key, model, instructions);
  const response = await request(adapter.url, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(45000),
    headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error('Provider returned HTTP ' + response.status + '. Check your credentials, model and quota.');
  const content = adapter.response(await response.json()).trim().replace(/^~~~(?:json)?\s*|~~~$/g, '');
  const fenced = content.startsWith('\x60\x60\x60') ? content.split('\n').slice(1, -1).join('\n') : content;
  return parseDashboard(fenced);
}
