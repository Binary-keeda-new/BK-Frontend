import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { UserProfile } from '@/features/user/profile/types';
import { ShareProfileButton } from '@/features/user/profile/components/ShareProfileButton';
import { resolveImageUrl } from '@/shared/utils/imageUrl';
import { PortfolioRenderer, isTemplateId } from '@/features/user/profile/components/PortfolioRenderer';
import { OwnerPortfolioPreview } from '@/features/user/profile/components/OwnerPortfolioPreview';

// Public fetch: published portfolios only. Drafts are previewed by their owner through OwnerPortfolioPreview.
async function fetchProfile(username: string): Promise<UserProfile | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  const url = `${baseUrl}/api/v1/profile/u/${encodeURIComponent(username)}`;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    return data.success ? data.data : null;
  } catch (err) {
    console.error('Error fetching profile:', err);
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const profile = await fetchProfile(resolvedParams.username);

  if (!profile) {
    return { title: 'Profile Not Found' };
  }

  const title = `${profile.personalInfo?.fullName || resolvedParams.username}'s Portfolio | Emple`;
  const description =
    profile.personalInfo?.headline ||
    profile.about?.bio ||
    `Check out ${resolvedParams.username}'s professional portfolio on Emple.`;
  const imageUrl = resolveImageUrl(profile.profilePhoto) || undefined;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://emple.com';
  const canonicalUrl = `${appUrl}/u/${resolvedParams.username}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      type: 'profile',
      url: canonicalUrl,
      siteName: 'Emple',
      images: imageUrl ? [imageUrl] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

export const dynamic = 'force-dynamic';

export default async function PublicPortfolioPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await Promise.resolve(params);
  const resolvedSearchParams = await Promise.resolve(searchParams);
  const previewParam = resolvedSearchParams?.preview;
  const preview = Array.isArray(previewParam) ? previewParam[0] : previewParam;

  // ?preview opens the owner-only draft preview (authenticated, client side).
  if (preview) {
    return <OwnerPortfolioPreview username={resolvedParams.username} template={isTemplateId(preview) ? preview : undefined} />;
  }

  const profile = await fetchProfile(resolvedParams.username);

  if (!profile) {
    notFound();
  }

  return (
    <>
      <PortfolioRenderer profile={profile} />
      <div className="fixed bottom-6 right-6 z-[100]">
        <ShareProfileButton
          title={`${profile.personalInfo?.fullName || profile.username}'s Portfolio`}
          variant="floating"
        />
      </div>
    </>
  );
}
