import { gzipSync } from 'node:zlib';

const base = process.env.ODK_BENCHMARK_URL ?? 'http://127.0.0.1:3000';
for (const path of process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/home', '/builder', '/playground', '/integrations']) {
  const response = await fetch(new URL(path, base));
  if (!response.ok) throw new Error('Page request failed: ' + path);
  const html = await response.text();
  const scripts = [...new Set(Array.from(html.matchAll(/<script[^>]+src="([^"]+\.js)"[^>]*>/g), match => match[1]))];
  if (!scripts.length) throw new Error('No external scripts found: ' + path);
  const sizes = await Promise.all(scripts.map(async script => {
    const chunk = await fetch(new URL(script,base));
    if (!chunk.ok) throw new Error('Script request failed: ' + script);
    return gzipSync(Buffer.from(await chunk.arrayBuffer())).length;
  }));
  console.log(JSON.stringify({ path, scripts: scripts.length, gzipBytes: sizes.reduce((sum, bytes) => sum + bytes, 0) }));
}
