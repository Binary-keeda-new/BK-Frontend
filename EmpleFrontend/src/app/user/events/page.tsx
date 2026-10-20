import { Suspense } from 'react';
import EventsPage from '@/features/user/events/components/EventsPage';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-[var(--muted2)]">Loading events...</div>}>
      <EventsPage />
    </Suspense>
  );
}