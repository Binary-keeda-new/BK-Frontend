'use client';

import dynamic from 'next/dynamic';
import { UserProfile, TemplateType } from '../types';

const SpaceTemplate = dynamic(() => import('./PortfolioTemplates/SpaceTemplate').then((m) => m.SpaceTemplate), { ssr: true });
const GamingTemplate = dynamic(() => import('./PortfolioTemplates/GamingTemplate').then((m) => m.GamingTemplate), { ssr: true });
const GirliesTemplate = dynamic(() => import('./PortfolioTemplates/GirliesTemplate').then((m) => m.GirliesTemplate), { ssr: true });
const EmpleClassicTemplate = dynamic(() => import('./PortfolioTemplates/EmpleClassicTemplate').then((m) => m.EmpleClassicTemplate), { ssr: true });
const BusinessTemplate = dynamic(() => import('./PortfolioTemplates/BusinessTemplate').then((m) => m.BusinessTemplate), { ssr: true });
const TechnicalTemplate = dynamic(() => import('./PortfolioTemplates/TechnicalTemplate').then((m) => m.TechnicalTemplate), { ssr: true });

export const TEMPLATE_IDS: TemplateType[] = ['space', 'gaming', 'girlies', 'emple-classic', 'business', 'technical'];

export function isTemplateId(value: unknown): value is TemplateType {
  return typeof value === 'string' && (TEMPLATE_IDS as string[]).includes(value.toLowerCase().trim());
}

export function PortfolioRenderer({ profile, template }: { profile: UserProfile; template?: string }) {
  const active = (isTemplateId(template) ? template : profile.template || 'emple-classic').toLowerCase().trim();
  switch (active) {
    case 'space': return <SpaceTemplate profile={profile} />;
    case 'gaming': return <GamingTemplate profile={profile} />;
    case 'girlies': return <GirliesTemplate profile={profile} />;
    case 'business': return <BusinessTemplate profile={profile} />;
    case 'technical': return <TechnicalTemplate profile={profile} />;
    default: return <EmpleClassicTemplate profile={profile} />;
  }
}
