'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { AlertCircle, Check, ChevronLeft, ChevronRight, CircleHelp, Inbox, LoaderCircle, Search, X } from 'lucide-react';
import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useId, useState } from 'react';
import type { ComponentProps, ReactNode, RefObject } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { Card } from './card';

export type Tone = 'neutral' | 'positive' | 'warning' | 'critical' | 'accent';

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
  return <span className={cn('badge', 'tone-' + tone)}>{children}</span>;
}

export function StatusIndicator({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  return <span className={cn('status', 'tone-' + tone)}><i aria-hidden="true"/>{label}</span>;
}

export function Avatar({ initials, label }: { initials: string; label?: string }) {
  return <span className="avatar" role={label ? 'img' : undefined} aria-label={label} aria-hidden={!label}>{initials}</span>;
}

export function IconButton({ label, className, ...props }: ComponentProps<typeof Button> & { label: string }) {
  return <Button className={cn('icon-button', className)} aria-label={label} title={label} {...props}/>;
}

export function PageHeading({ title, description, label, action }: { title: string; description: string; label?: string; action?: ReactNode }) {
  return <div className="intro"><div>{label && <p className="eyebrow">{label}</p>}<h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

export function PanelHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="panel-head"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div>;
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return <nav aria-label="Breadcrumb" className="breadcrumbs"><ol>{items.map(({ label, href }, index) => <li key={index}>
    {index > 0 && <ChevronRight size={13} aria-hidden="true"/>}
    {href ? <Link href={href}>{label}</Link> : <span aria-current="page">{label}</span>}
  </li>)}</ol></nav>;
}

export function Input({ label, className, ...props }: ComponentProps<'input'> & { label: string }) {
  return <label className={cn('field', className)}><span>{label}</span><input {...props}/></label>;
}

export function SearchField({ label, className, ...props }: ComponentProps<'input'> & { label: string }) {
  return <label className={cn('search', className)}><Search size={16} aria-hidden="true"/><span className="sr-only">{label}</span><input placeholder={label + '…'} {...props}/></label>;
}

export function SelectField({ label, children, ...props }: ComponentProps<'select'> & { label: string }) {
  return <label className="select-wrap"><span className="sr-only">{label}</span><select {...props}>{children}</select></label>;
}

export function Checkbox({ label, ...props }: Omit<ComponentProps<'input'>, 'type'> & { label: string }) {
  return <label className="check-field"><input type="checkbox" {...props}/>{label}</label>;
}

export function Toggle({ label, pressed, onChange }: { label: string; pressed: boolean; onChange: (pressed: boolean) => void }) {
  return <Button aria-pressed={pressed} className="kit-toggle" onClick={() => onChange(!pressed)}><span aria-hidden="true"/>{label}</Button>;
}

export function SegmentedControl({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) {
  return <div className="segmented" role="group" aria-label={label}>{options.map(option => <Button key={option.value} variant="ghost" aria-pressed={option.value === value} onClick={() => onChange(option.value)}>{option.label}</Button>)}</div>;
}

export function Progress({ label, value, max = 100 }: { label: string; value: number; max?: number }) {
  return <label className="kit-progress"><span>{label}</span><progress value={value} max={max}/></label>;
}

export function Divider() { return <hr className="kit-divider"/>; }

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="state-block"><Inbox size={23} aria-hidden="true"/><strong>{title}</strong>{description && <p>{description}</p>}{action}</div>;
}

export function ErrorState({ title, description, retry }: { title: string; description: string; retry?: () => void }) {
  return <div role="alert" className="state-block error-state"><AlertCircle size={23} aria-hidden="true"/><strong>{title}</strong><p>{description}</p>{retry && <Button onClick={retry}>Try again</Button>}</div>;
}

export function Skeleton({ className, ...props }: ComponentProps<'span'>) {
  return <span {...props} className={cn('kit-skeleton', className)} aria-hidden="true"/>;
}

export function LoadingPanel({ label = 'Loading' }: { label?: string }) {
  return <Card className="chart-panel loading-panel" aria-busy="true"><span role="status" className="sr-only">{label}</span><Skeleton className="skeleton-short"/><Skeleton/><Skeleton/><Skeleton className="skeleton-short"/></Card>;
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return <span className="kit-spinner" role="status"><LoaderCircle size={17} aria-hidden="true"/>{label}</span>;
}

export function Notice({ title, children, tone = 'accent' }: { title: string; children: ReactNode; tone?: Tone }) {
  return <div className={cn('kit-notice', 'tone-' + tone)}><CircleHelp size={18} aria-hidden="true"/><div><strong>{title}</strong><div>{children}</div></div></div>;
}

export function Disclosure({ label, children }: { label: string; children: ReactNode }) {
  return <details className="kit-disclosure"><summary>{label}</summary><div>{children}</div></details>;
}

export function KeyHint({ children }: { children: ReactNode }) { return <kbd className="key-hint">{children}</kbd>; }

export function DefinitionList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return <dl className="kit-definitions">{items.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>;
}

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  return <div className="pagination" role="group" aria-label="Pagination">
    <IconButton label="Previous page" disabled={page === 0} onClick={() => onChange(page - 1)}><ChevronLeft size={17}/></IconButton>
    <span>Page {page + 1} of {pages}</span>
    <IconButton label="Next page" disabled={page + 1 >= pages} onClick={() => onChange(page + 1)}><ChevronRight size={17}/></IconButton>
  </div>;
}

export function Modal({ title, description, open, onOpenChange, children, trigger, initialFocus }: { title: string; description: string; open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode; trigger?: ReactNode; initialFocus?: RefObject<HTMLElement | null> }) {
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>{trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
    <Dialog.Portal><Dialog.Overlay className="dialog-overlay"/><Dialog.Content className="kit-modal" onOpenAutoFocus={event => {
      if (initialFocus?.current) {
        event.preventDefault();
        initialFocus.current.focus();
      }
    }} onCloseAutoFocus={trigger ? undefined : event => event.preventDefault()}>
      <Dialog.Title>{title}</Dialog.Title><Dialog.Description>{description}</Dialog.Description>
      <Dialog.Close asChild><IconButton label="Close dialog" variant="ghost" className="modal-close"><X size={19}/></IconButton></Dialog.Close>
      {children}
    </Dialog.Content></Dialog.Portal>
  </Dialog.Root>;
}

export function ConfirmDialog({ label, title, description, confirmLabel = 'Confirm', onConfirm }: { label: string; title: string; description: string; confirmLabel?: string; onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  return <Modal title={title} description={description} open={open} onOpenChange={setOpen} trigger={<Button>{label}</Button>}>
    <div className="modal-actions"><Dialog.Close asChild><Button>Cancel</Button></Dialog.Close><Button variant="primary" onClick={() => { onConfirm(); setOpen(false); }}>{confirmLabel}</Button></div>
  </Modal>;
}

const ToastContext = createContext<(message: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{ text: string } | null>(null);
  const notify = useCallback((text: string) => setMessage({ text }), []);
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [message]);
  return <ToastContext.Provider value={notify}>{children}<div className="toast-region" role="status">{message && <div className="kit-toast"><Check size={18} aria-hidden="true"/>{message.text}<IconButton label="Dismiss notification" variant="ghost" onClick={() => setMessage(null)}><X size={16}/></IconButton></div>}</div></ToastContext.Provider>;
}

export function useToast() { return useContext(ToastContext); }

export function Popup({ label, trigger, children, className }: { label: string; trigger: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  return <details className={cn('kit-popup', className)} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
  }} onKeyDown={event => {
    if (event.key !== 'Escape' || !event.currentTarget.open) return;
    event.stopPropagation();
    event.currentTarget.querySelector('summary')?.focus();
    event.currentTarget.open = false;
  }}>
    <summary aria-label={label} aria-controls={id}>{trigger}</summary>
    <div id={id} className="popup-body">{children}</div>
  </details>;
}
