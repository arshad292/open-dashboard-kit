import { generateWithProvider } from './dashboard-provider.mjs';

try {
  const [provider, ...description] = process.argv.slice(2);
  if (!provider || !description.length) throw new Error('Usage: node scripts/generate-dashboard.mjs openai|anthropic "Dashboard brief"');
  const result = await generateWithProvider({ provider, model: process.env.ODK_AI_MODEL, brief: description.join(' '), env: process.env });
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error('Dashboard generation failed: ' + error.message);
  process.exitCode = 1;
}
