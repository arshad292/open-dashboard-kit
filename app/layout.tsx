import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';
import { WorkspaceShell } from '@/components/navigation/workspace-shell';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Open Dashboard Kit | Analytics', template: '%s | Open Dashboard Kit' },
  description: 'Seven reusable dashboard templates, accessible React components, and Agent Skills for dashboard development.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body><ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
    <WorkspaceShell>{children}</WorkspaceShell>
  </ThemeProvider></body></html>;
}
