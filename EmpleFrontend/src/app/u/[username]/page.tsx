import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { UserProfile, TemplateType } from '@/features/user/profile/types';
import { ShareProfileButton } from '@/features/user/profile/components/ShareProfileButton';
import dynamicImport from 'next/dynamic';

// Lazy load the 6 new template components
const SpaceTemplate = dynamicImport(
  () => import('@/features/user/profile/components/PortfolioTemplates/SpaceTemplate').then((mod) => mod.SpaceTemplate),
  { ssr: true }
);
const GamingTemplate = dynamicImport(
  () => import('@/features/user/profile/components/PortfolioTemplates/GamingTemplate').then((mod) => mod.GamingTemplate),
  { ssr: true }
);
const GirliesTemplate = dynamicImport(
  () => import('@/features/user/profile/components/PortfolioTemplates/GirliesTemplate').then((mod) => mod.GirliesTemplate),
  { ssr: true }
);
const EmpleClassicTemplate = dynamicImport(
  () => import('@/features/user/profile/components/PortfolioTemplates/EmpleClassicTemplate').then((mod) => mod.EmpleClassicTemplate),
  { ssr: true }
);
const BusinessTemplate = dynamicImport(
  () => import('@/features/user/profile/components/PortfolioTemplates/BusinessTemplate').then((mod) => mod.BusinessTemplate),
  { ssr: true }
);
const TechnicalTemplate = dynamicImport(
  () => import('@/features/user/profile/components/PortfolioTemplates/TechnicalTemplate').then((mod) => mod.TechnicalTemplate),
  { ssr: true }
);

async function fetchProfile(username: string, hasPreview = false): Promise<UserProfile | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  const url = `${baseUrl}/api/v1/profile/u/${encodeURIComponent(username)}${hasPreview ? '?preview=true' : ''}`;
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
  const profile = await fetchProfile(resolvedParams.username, true);

  if (!profile) {
    return { title: 'Profile Not Found' };
  }

  const title = `${profile.personalInfo?.fullName || resolvedParams.username}'s Portfolio | Emple`;
  const description =
    profile.personalInfo?.headline ||
    profile.about?.bio ||
    `Check out ${resolvedParams.username}'s professional portfolio on Emple.`;
  const imageUrl = profile.profilePhoto
    ? profile.profilePhoto.startsWith('http')
      ? profile.profilePhoto
      : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${profile.profilePhoto}`
    : undefined;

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

  const profile = await fetchProfile(resolvedParams.username, Boolean(preview));

  if (!profile) {
    notFound();
  }

  // Resolve template with fallback to emple-classic
  const activeTemplate = (preview || profile.template || 'emple-classic').toLowerCase().trim() as TemplateType;

  return (
    <>
      {(() => {
        switch (activeTemplate) {
          case 'space':
            return <SpaceTemplate profile={profile} />;
          case 'gaming':
            return <GamingTemplate profile={profile} />;
          case 'girlies':
            return <GirliesTemplate profile={profile} />;
          case 'business':
            return <BusinessTemplate profile={profile} />;
          case 'technical':
            return <TechnicalTemplate profile={profile} />;
          case 'emple-classic':
          default:
            return <EmpleClassicTemplate profile={profile} />;
        }
      })()}

      {!preview && (
        <div className="fixed bottom-6 right-6 z-[100]">
          <ShareProfileButton
            title={`${profile.personalInfo?.fullName || profile.username}'s Portfolio`}
            variant="floating"
          />
        </div>
      )}
    </>
  );
}
