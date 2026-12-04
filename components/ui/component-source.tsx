'use client';
import {useState} from 'react';
import {Button} from './button';
export function ComponentSource({code}:{code:string}){const [message,setMessage]=useState('');async function copy(){try{await navigator.clipboard.writeText(code);setMessage('Copied');}catch{setMessage('Copy unavailable — select the example manually.');}}return <div><pre className="source-code">{code}</pre><Button onClick={copy}>Copy usage</Button><span role="status" className="metric-foot">{message}</span></div>;}
