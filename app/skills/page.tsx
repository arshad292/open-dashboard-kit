import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SkillsBrowser } from '@/components/agent/skills-browser';
import type { SkillEntry } from '@/components/agent/skills-browser';
import { PageHeading } from '@/components/ui/kit';
import '../agent.css';

export const metadata = { title: 'Agent Skills' };

export default async function Skills() {
  const {skills}:{skills:SkillEntry[]} = JSON.parse(await readFile(join(process.cwd(),'public/agent/skills.json'),'utf8'));
  return <>
    <PageHeading title="Agent Skills" label="Toolkit" description="Search workflows, examples and references for dashboard development, then copy a skill into your coding project."/>
    <SkillsBrowser skills={skills}/>
  </>;
}
