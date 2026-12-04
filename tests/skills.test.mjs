import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
for(const file of ['SKILL.md','references/design-guidance.md'])test(`skill copy matches canonical ${file}`,async()=>{const a=await readFile(new URL(`../skills/dashboard-design/${file}`,import.meta.url),'utf8');const b=await readFile(new URL(`../.claude/skills/dashboard-design/${file}`,import.meta.url),'utf8');assert.equal(a,b);if(file==='SKILL.md'){assert.match(a,/^---\nname: dashboard-design\ndescription: .+\n/);}});
