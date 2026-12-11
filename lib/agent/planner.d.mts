import type { Dashboard, Dataset, Widget, WidgetKind } from '../builder/model.mjs';
export const INDUSTRIES: readonly ['Commerce','Logistics','Support','Finance','Projects','Sales','General'];
export const OBJECTIVES: readonly ['overview','trends','comparison','operations'];
export type Industry = typeof INDUSTRIES[number];
export type Objective = typeof OBJECTIVES[number];
export type Profile = {
  rowCount: number; columnCount: number; duplicates: number; missing: number;
  fields: { name: string; type: 'empty'|'date'|'boolean'|'number'|'categorical'|'mixed'; distinct: number; missing: number; identifier: boolean;
    metrics: { min: number; max: number; average: number } | null }[];
};
export type Recommendation = Pick<Widget,'title'|'labelColumn'|'valueColumn'|'aggregate'|'format'> & { type: WidgetKind; reason: string };
export type Plan = { dashboard: Dashboard; profile: Profile | null; recommendations: Recommendation[]; objective: Objective; provenance: 'synthetic'|'provided'|'none' };
export type Finding = { severity: 'error'|'warning'|'suggestion'; rule: string; message: string; widgetId?: string };
export function profileDataset(dataset: unknown): Profile;
export function recommendWidgets(profile: Profile | null, options?: { industry?: Industry; objective?: Objective }): Recommendation[];
export function planDashboard(args: { brief: string; industry?: Industry; objective?: Objective; dataset?: Dataset | null }): Plan;
export function reviewDashboard(input: unknown): { valid: boolean; findings: Finding[] };
