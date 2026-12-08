import type { ComponentType } from 'react';
import type { DataAdapter, DataRow } from './adapters.mjs';

export const EXTENSION_API_VERSION: 1;
export type ExtensionViewProps = {
  rows: readonly DataRow[];
  options?: Readonly<Record<string, string | number | boolean>>;
};
type Entry = { id: string; title: string };
type View = Entry & { render: ComponentType<ExtensionViewProps> };
export type ExtensionEntries = {
  widgets: View;
  charts: View;
  templates: View;
  themes: Entry & { tokens: Readonly<Record<`--${string}`, string>> };
  adapters: Entry & DataAdapter;
};
export type DashboardPlugin = { id: string; apiVersion: 1 } & {
  [K in keyof ExtensionEntries]?: readonly ExtensionEntries[K][];
};
export function createDashboardRegistry(plugins?: readonly DashboardPlugin[]): {
  register(plugin: DashboardPlugin): void;
  get<K extends keyof ExtensionEntries>(kind: K, id: string): Readonly<ExtensionEntries[K]> | undefined;
  list<K extends keyof ExtensionEntries>(kind: K): Readonly<ExtensionEntries[K]>[];
};
