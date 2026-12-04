'use client';
import { Menu, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';
import {Button} from '@/components/ui/button';
const subscribe=()=>()=>{};
export function Header({onMenu,section='Analytics'}:{onMenu:()=>void;section?:string}){const {resolvedTheme,setTheme}=useTheme();const mounted=useSyncExternalStore(subscribe,()=>true,()=>false);const dark=mounted&&resolvedTheme==='dark';return <header className="topbar"><div className="topbar-left"><Button id="mobile-nav-trigger" className="mobile-menu" variant="ghost" onClick={onMenu} aria-label="Open navigation"><Menu size={22}/></Button><span className="breadcrumb">Workspace <span>/</span> <strong>{section}</strong></span></div><div className="topbar-right"><span className="demo-label"><span/> Synthetic data</span><Button aria-label={dark?'Switch to light theme':'Switch to dark theme'} onClick={()=>setTheme(dark?'light':'dark')}>{dark?<Sun size={18}/>:<Moon size={18}/>}</Button><span className="avatar" aria-label="Demo workspace">OD</span></div></header>;}
