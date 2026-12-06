import type { ReactNode } from 'react';
import './globals.css';
import '../odk/styles.css';

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body className="odk"><main className="main-content">{children}</main></body></html>;
}
