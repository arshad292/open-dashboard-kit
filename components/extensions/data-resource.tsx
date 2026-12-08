'use client';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { DataAdapter, DataRow } from '@/lib/extensions/adapters.mjs';
import { EmptyState, ErrorState, LoadingPanel } from '@/components/ui/kit';

type Result = { adapter: DataAdapter; attempt: number; rows?: DataRow[]; failed?: boolean };

export function DataResource({ adapter, children }: { adapter: DataAdapter; children: (rows: DataRow[]) => ReactNode }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>();
  useEffect(() => {
    const controller = new AbortController();
    Promise.resolve().then(() => adapter.load({ signal: controller.signal })).then(
      rows => { if (!controller.signal.aborted) setResult({ adapter, attempt, rows }); },
      () => { if (!controller.signal.aborted) setResult({ adapter, attempt, failed: true }); },
    );
    return () => controller.abort();
  }, [adapter, attempt]);

  if (!result || result.adapter !== adapter || result.attempt !== attempt) return <LoadingPanel label="Loading dataset"/>;
  if (result.failed) return <ErrorState title="Could not load the dataset" description="Check the connection or data source and retry." retry={() => setAttempt(n => n + 1)}/>;
  if (!result.rows?.length) return <EmptyState title="No records returned" description="The data source responded with an empty list."/>;
  return <>{children(result.rows)}</>;
}
