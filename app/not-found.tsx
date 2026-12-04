import Link from 'next/link';
import { EmptyState } from '@/components/ui/kit';

export default function NotFound() {
  return <EmptyState title="This dashboard page couldn’t be found" action={<Link href="/templates" className="btn btn-primary">Browse templates</Link>}/>;
}
