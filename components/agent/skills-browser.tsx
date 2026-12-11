'use client';

import { useDeferredValue, useState } from 'react';
import { Card } from '@/components/ui/card';
import { HandbookCode } from '@/components/ui/handbook-code';
import { EmptyState, SearchField } from '@/components/ui/kit';

export type SkillEntry = {
  name:string; description:string; compatibility:string; instructions:string;
  references:{title:string;path:string;text:string}[];
};

export function SkillsBrowser({skills}: {skills:SkillEntry[]}) {
  const [query,setQuery] = useState('');
  const [selected,setSelected] = useState('');
  const terms = useDeferredValue(query).trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = skills.filter(skill => {
    const text = [skill.name,skill.description,skill.instructions,...skill.references.map(ref => ref.text)].join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  });
  const active = results.find(skill => skill.name === selected);
  return <div className="agent-layout agent-skills">
    <Card className="chart-panel agent-form"><h2>Install in your project</h2>
      <p>Use the package CLI to copy complete skill directories. Choose the destination that your coding client reads.</p>
      <HandbookCode code={'npm exec -- odk skills dashboard-generation\nnpm exec -- odk skills data-integration --agent portable'}/>
    </Card>
    <SearchField label="Search skill names, instructions and references" value={query} onChange={event => setQuery(event.target.value)}/>
    <p role="status">{results.length} matching skills</p>
    {active && <Card className="chart-panel agent-form" id="skill-details">
      <h2>{active.name} instructions</h2>
      <p>{active.compatibility}</p>
      <div className="agent-actions"><a className="btn btn-outline" href={'https://github.com/arshad292/open-dashboard-kit/tree/master/skills/' + active.name}>View original files</a></div>
      <HandbookCode code={'npm exec -- odk skills ' + active.name + ' --agent portable'}/>
      <pre className="source-code agent-instructions" tabIndex={0}>{active.instructions}</pre>
      <h3>Supporting references and examples</h3>
      {active.references.map(ref => <details className="agent-skill-ref" key={ref.path}><summary>{ref.title}</summary><pre className="source-code" tabIndex={0}>{ref.text}</pre></details>)}
    </Card>}
    {results.length ? <div className="template-grid">{results.map(skill => <Card className="template-card" key={skill.name}>
      <h2>{skill.name}</h2><p>{skill.description}</p>
      <div className="agent-actions"><button type="button" className="btn btn-outline" aria-pressed={active?.name === skill.name}
        onClick={() => {
          const next = selected === skill.name ? '' : skill.name;
          setSelected(next);
          if (next) requestAnimationFrame(() => document.getElementById('skill-details')?.scrollIntoView({block:'start'}));
        }}>Read {skill.name}</button>
      <a className="component-link" href={'https://github.com/arshad292/open-dashboard-kit/tree/master/skills/' + skill.name}>View skill source</a></div>
    </Card>)}</div> : <EmptyState title="No matching skills" description="Try a workflow, toolkit feature or skill name."/>}
  </div>;
}
