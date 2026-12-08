import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { createJsonAdapter } from '../lib/extensions/adapters.mjs';

const python = process.env.ODK_PYTHON ?? 'python3';
const fixtures = [
  ['rest', process.execPath, ['examples/data-sources/rest.mjs'], 'http://127.0.0.1:4180/tickets'],
  ['drf', python, ['examples/data-sources/django_app.py'], 'http://127.0.0.1:4181/tickets/'],
  ['fastapi', python, ['-m','uvicorn','fastapi_app:app','--app-dir','examples/data-sources','--host','127.0.0.1','--port','4182'], 'http://127.0.0.1:4182/tickets'],
];
for (const [kind, executable, args, url] of fixtures) {
  const service = spawn(executable, args, { stdio:['ignore','ignore','pipe'] });
  let startupError = '';
  service.stderr.on('data', chunk => { startupError += String(chunk); });
  service.on('error', error => { startupError += String(error); });
  try {
    let response;
    for (let attempt = 0; attempt < 40 && !response; attempt++) {
      if (service.exitCode !== null) break;
      response = await fetch(url, { headers:{ Origin:'http://localhost:5173' } }).catch(() => undefined);
      if (!response) await delay(125);
    }
    assert.ok(response?.ok, kind + ' startup failed: ' + startupError);
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    await response.body?.cancel();
    const rows = await createJsonAdapter({kind,url}).load();
    assert.deepEqual(rows[0], {team:'Operations',open:18});
    assert.equal(rows.length, 2);
    console.log(kind + ' fixture passed HTTP, CORS and adapter verification.');
  } finally {
    service.kill();
  }
}
