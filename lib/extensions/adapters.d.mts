export type DataCell = string | number | boolean | null;
export type DataRow = Record<string, DataCell>;
export type AdapterKind = 'rest' | 'drf' | 'fastapi' | 'supabase' | 'static';
export type DataAdapter = { load(context?: { signal?: AbortSignal }): Promise<DataRow[]> };
export type AdapterOptions = { kind: AdapterKind; url: string; headers?: Readonly<Record<string, string>>; fetcher?: typeof fetch; timeoutMs?: number };
export const MAX_RESPONSE_BYTES: number;
export const MAX_DATA_ROWS: number;
export function normalizeData(payload: unknown, kind: AdapterKind): DataRow[];
export function createJsonAdapter(options: AdapterOptions): DataAdapter;
