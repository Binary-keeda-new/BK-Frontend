import type { Metadata } from 'next';
import VisualizerShell from './VisualizerShell';

export const metadata: Metadata = {
  title: 'Visualizer | Emple',
};

export default function VisualizerLayout({ children }: { children: React.ReactNode }) {
  return <VisualizerShell>{children}</VisualizerShell>;
}
