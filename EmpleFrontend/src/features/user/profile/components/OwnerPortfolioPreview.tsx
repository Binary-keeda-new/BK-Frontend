'use client';

import { useEffect, useState } from 'react';
import { UserProfile } from '../types';
import { getMyProfile } from '../services/profile.service';
import { PortfolioRenderer } from './PortfolioRenderer';

/**
 * Owner-only preview of a portfolio, including drafts. The profile is loaded through the
 * authenticated owner endpoint, so a visitor (or another user) can never see a draft by
 * guessing the username or adding ?preview to the URL.
 */
export function OwnerPortfolioPreview({ username, template }: { username: string; template?: string }) {
  const [state, setState] = useState<{ status: 'loading' } | { status: 'denied' } | { status: 'ok'; profile: UserProfile }>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getMyProfile()
      .then((res) => {
        if (!active) return;
        const mine = res?.data;
        if (res?.success && mine?.username && mine.username.toLowerCase() === username.toLowerCase()) {
          setState({ status: 'ok', profile: mine });
        } else {
          setState({ status: 'denied' });
        }
      })
      .catch(() => active && setState({ status: 'denied' }));
    return () => { active = false; };
  }, [username]);

  if (state.status === 'loading') {
    return <div className="flex h-screen items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-b-2 border-indigo-600" /></div>;
  }
  if (state.status === 'denied') {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Profile not found</h1>
        <p className="text-sm opacity-70">This preview is only available to the portfolio owner. Sign in with the owner account, or view the published portfolio.</p>
      </div>
    );
  }
  return (
    <>
      {!state.profile.isPublished && (
        <div className="fixed left-1/2 top-3 z-[200] -translate-x-1/2 rounded-full bg-black/80 px-4 py-1.5 text-xs font-semibold text-white shadow-lg">
          Draft preview: only you can see this. Publish your portfolio to make it public.
        </div>
      )}
      <PortfolioRenderer profile={state.profile} template={template} />
    </>
  );
}
