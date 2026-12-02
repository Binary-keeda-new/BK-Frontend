import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tech Shop | Emple',
};

export default function TechShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
