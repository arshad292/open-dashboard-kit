import { PlanningStudio } from '@/components/agent/planning-studio';
import { PageHeading } from '@/components/ui/kit';
import '../builder/studio.css';
import '../agent.css';

export const metadata = { title:'Dashboard planner', description:'Create a dashboard from a brief, profile a dataset and review the resulting configuration.' };

export default function Page() {
  return <><PageHeading label="Toolkit" title="Dashboard planner" description="Describe the decisions the dashboard should support. Inspect the proposed widgets, then export the plan for editing or implementation."/>
    <PlanningStudio/></>;
}
