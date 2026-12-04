'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { Header } from './header';
import { MobileNav, Sidebar } from './sidebar';
import { ToastProvider } from '@/components/ui/kit';

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  return <ToastProvider><div className="shell" data-collapsed={collapsed}>
    <a className="skip" href="#main-content">Skip to content</a>
    <Sidebar collapsed={collapsed} toggle={() => setCollapsed(value => !value)}/>
    <MobileNav open={mobileOpen} onOpenChange={setMobileOpen}/>
    <div className="main-shell"><Header onMenu={() => setMobileOpen(true)}/><main id="main-content" tabIndex={-1} className="main-content">{children}</main></div>
  </div></ToastProvider>;
}
