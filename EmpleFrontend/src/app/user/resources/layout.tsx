import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Resources | Emple',
};

export default function UserResourcesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
