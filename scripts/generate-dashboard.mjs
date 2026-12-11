import { planDashboard } from '../lib/agent/planner.mjs';
import { generateWithProvider } from './dashboard-provider.mjs';

try {
  const [provider, ...description] = process.argv.slice(2);
  if (!provider || !description.length) throw new Error('Usage: node scripts/generate-dashboard.mjs local|openai|anthropic "Dashboard brief"');
  const brief = description.join(' ');
  const result = provider === 'local'
    ? planDashboard({ brief }).dashboard
    : await generateWithProvider({ provider, model: process.env.ODK_AI_MODEL, brief, env: process.env });
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error('Dashboard generation failed: ' + error.message);
  process.exitCode = 1;
}
