import { BuilderStudio } from '@/components/builder/studio';
import './studio.css';

export const metadata = {
  title: 'Dashboard builder',
  description: 'Build, preview and export a dashboard with reusable widgets and your own CSV or JSON data.',
};

export default function Page() {
  return <BuilderStudio/>;
}
