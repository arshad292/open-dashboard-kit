'use client';

import { useState } from 'react';
import { Copy } from 'lucide-react';
import { Button } from './button';
import { Disclosure, useToast } from './kit';

export function ComponentSource({ code, source, path }: { code: string; source: string; path: string }) {
  const [message, setMessage] = useState('');
  const notify = useToast();
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setMessage('');
      notify(label + ' copied');
    } catch {
      setMessage('Clipboard access is unavailable. Select and copy the code manually.');
    }
  }
  return <Disclosure label="Usage and source">
    <pre className="source-code" tabIndex={0} aria-label="Usage example"><code>{code}</code></pre>
    <div className="source-actions"><Button onClick={() => void copy(code, 'Usage')}><Copy size={14} aria-hidden="true"/>Copy usage</Button>
      <Button onClick={() => void copy(source, 'Source')}><Copy size={14} aria-hidden="true"/>Copy source</Button></div>
    <span role="status">{message}</span>
    <Disclosure label={path}><pre className="source-code" tabIndex={0} aria-label="Complete source"><code>{source}</code></pre></Disclosure>
  </Disclosure>;
}
