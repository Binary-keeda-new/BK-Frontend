import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import '@/features/visualizer/visualizer.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Visualizer | Emple',
};

/**
 * Stands in for the <html> and <body> of the mentor's Visualizer app. Its stylesheet applies only
 * inside .viz-scope, and it is a dark design in both Emple themes.
 */
export default function VisualizerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`viz-scope dark ${geistSans.variable} ${geistMono.variable} flex min-h-full flex-1 flex-col`}>
      <div className="flex min-h-full flex-1 flex-col bg-bg text-text antialiased">{children}</div>
    </div>
  );
}
