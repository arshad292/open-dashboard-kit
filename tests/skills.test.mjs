import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
const root=new URL('../skills/',import.meta.url);
const mirror=new URL('../.claude/skills/',import.meta.url);
const dirs=(await readdir(root,{withFileTypes:true})).filter(d=>d.isDirectory()).map(d=>d.name).sort();
test('all eight skills exist',()=>assert.deepEqual(dirs,['dashboard-accessibility','dashboard-code-review','dashboard-design','data-visualization','design-system','logistics-dashboard','responsive-layout','ui-ux-design']));
for(const dir of dirs)test('valid skill and identical Claude copy: '+dir,async()=>{const a=await readFile(new URL(dir+'/SKILL.md',root),'utf8');const b=await readFile(new URL(dir+'/SKILL.md',mirror),'utf8');assert.equal(a,b);assert.match(dir,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);assert.ok(dir.length<=64);const header=a.match(/^---\n([\s\S]*?)\n---\n/);assert.ok(header);assert.equal(header[1].match(/^name: (.+)$/m)?.[1],dir);const desc=header[1].match(/^description: (.+)$/m)?.[1];assert.ok(desc&&desc.length<=1024);assert.ok(a.split('\n').length<500);});
test('dashboard reference copy matches',async()=>assert.equal(await readFile(new URL('dashboard-design/references/design-guidance.md',root),'utf8'),await readFile(new URL('dashboard-design/references/design-guidance.md',mirror),'utf8')));
