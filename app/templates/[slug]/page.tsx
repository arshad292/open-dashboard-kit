import {notFound} from 'next/navigation';
import {workspaces} from '@/lib/workspaces.mjs';
import {WorkspaceDashboard} from '@/components/dashboard/workspace-dashboard';
export function generateStaticParams(){return Object.keys(workspaces).map(slug=>({slug}));}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!Object.hasOwn(workspaces,slug))notFound();return <WorkspaceDashboard slug={slug}/>;}
