import { ArrowUpRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { PageHeading } from '@/components/ui/kit';

export const metadata = { title: 'Agent Skills' };

const skills = [
  ['dashboard-design', 'Dashboard architecture and end-to-end implementation'],
  ['ui-ux-design', 'Workflow hierarchy and user interaction'],
  ['design-system', 'Semantic tokens and component APIs'],
  ['data-visualization', 'Metric definitions and accessible charts'],
  ['responsive-layout', 'Mobile and desktop layout behavior'],
  ['dashboard-accessibility', 'Keyboard navigation, contrast, semantics and focus'],
  ['dashboard-code-review', 'Correctness, security and regression review'],
  ['logistics-dashboard', 'Freight and delivery reporting'],
];

export default function Skills() {
  return <>
    <PageHeading title="Eight Agent Skills" label="Toolkit" description="Source instructions for Claude Code and other Agent Skills-compatible tools."/>
    <Card className="chart-panel"><h2>Install locally</h2><p>Clone the repository, start Claude Code in its root, then invoke a skill by name.</p>
      <pre className="source-code">{'git clone https://github.com/arshad292/open-dashboard-kit.git\ncd open-dashboard-kit\n# In Claude Code: /dashboard-design'}</pre></Card>
    <div className="template-grid">{skills.map(([name, description]) => <Card key={name} className="template-card">
      <h2>{name}</h2><p>{description}</p><a className="btn btn-outline" href={'https://github.com/arshad292/open-dashboard-kit/tree/master/skills/' + name}>View skill source <ArrowUpRight size={15} aria-hidden="true"/></a>
    </Card>)}</div>
  </>;
}
