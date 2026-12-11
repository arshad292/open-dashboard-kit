import { performance } from 'node:perf_hooks';
import { cpus } from 'node:os';
import { briefs, connectAgent, dashboardWorkflow } from '../examples/agent-workflow.mjs';

const samples = [];
for (let run = 0; run < 10; run++) {
  const start = performance.now();
  const client = await connectAgent();
  const ready = performance.now();
  try {
    const startFirstCall = performance.now();
    await client.listTools();
    const firstList = performance.now()-startFirstCall;
    const tasks = [];
    const order = [...briefs.slice(run % briefs.length),...briefs.slice(0, run % briefs.length)];
    for (const task of order) {
      const startTask = performance.now();
      const files = await dashboardWorkflow(client,task);
      tasks.push({industry:task.industry,ms:performance.now()-startTask,bytes:files.reduce((sum,file) => sum + Buffer.byteLength(file.content),0)});
    }
    samples.push({startup:ready-start,firstList,tasks});
  } finally { await client.close(); }
}
const median = values => {
  const ordered = [...values].sort((a,b) => a-b);
  const high = Math.floor(ordered.length/2);
  return (ordered[high]+ordered[Math.floor((ordered.length-1)/2)])/2;
};
const summarize = values => ({medianMs:+median(values).toFixed(2),minMs:+Math.min(...values).toFixed(2),maxMs:+Math.max(...values).toFixed(2)});
console.log(JSON.stringify({
  node:process.version,platform:process.platform,arch:process.arch,cpu:cpus()[0]?.model,
  protocol:'2026-07-28',sessions:samples.length,callsPerTask:6,
  coldStartup:summarize(samples.map(sample => sample.startup)),
  firstListTools:summarize(samples.map(sample => sample.firstList)),
  tasks:briefs.map(brief => ({
    industry:brief.industry, outputBytes:samples[0].tasks.find(task => task.industry === brief.industry).bytes,
    ...summarize(samples.map(sample => sample.tasks.find(task => task.industry === brief.industry).ms)),
  })),
}, null, 2));
