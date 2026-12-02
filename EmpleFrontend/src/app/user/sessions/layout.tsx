import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sessions | Emple',
};

export default function SessionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
