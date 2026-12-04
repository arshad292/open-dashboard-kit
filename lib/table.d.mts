import type { ReactNode } from 'react';

export type TableColumn<Row> = {
  key: keyof Row & string;
  label: string;
  numeric?: boolean;
  cell?: (row: Row) => ReactNode;
  csv?: (row: Row) => string | number;
};

export type TableSort<Row> = { key: keyof Row & string; direction: 'ascending' | 'descending' };

export function sortRows<Row>(rows: readonly Row[], sort: TableSort<Row>): Row[];
export function escapeCsv(value: unknown): string;
export function tableCsv<Row>(rows: readonly Row[], columns: readonly TableColumn<Row>[]): string;
export function downloadCsv(csv: string, filename: string): void;
