import type { Dashboard } from './model.mjs';
export const samples: Record<'commerce' | 'freight' | 'support', Dashboard>;
export function blankDashboard(): Dashboard;
