'use client';

import { Copy } from 'lucide-react';
import { useState } from 'react';
import { Button } from './button';

export function HandbookCode({ code }: { code: string }) {
  const [status, setStatus] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus('Copied');
    } catch {
      setStatus('Select the code to copy it manually.');
    }
  }
  return <div className="handbook-code"><pre className="source-code" tabIndex={0}><code>{code}</code></pre>
    <div><Button onClick={() => void copy()}><Copy size={14} aria-hidden="true"/> Copy code</Button><span role="status">{status}</span></div>
  </div>;
}
