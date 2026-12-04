'use client';

import { ErrorState } from '@/components/ui/kit';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <ErrorState title="The workspace couldn’t load" description="Retry this page to recover the dashboard." retry={reset}/>;
}
