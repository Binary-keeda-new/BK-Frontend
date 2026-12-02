import AdminGate from '@/features/admin/access/AdminGate'

export default function AdminLayout({ children }: { children?: React.ReactNode }) {
  return <AdminGate>{children}</AdminGate>
}
