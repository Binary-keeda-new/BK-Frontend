export type JobType = 'private' | 'government' | 'internship';

export interface GovStage {
  name?: string;
  label: string;
  status: 'released' | 'pending';
  link?: string;
}

export interface JobLink {
  label: string;
  url: string;
}

export interface Job {
  id: string;
  type: JobType;
  title: string;
  company: string;
  location?: string;
  description: string;
  postedAt: string;
  applyLink: string;
  admitCardUrl?: string | null;
  admitCardReleasedAt?: string | null;
  resultUrl?: string | null;
  resultReleasedAt?: string | null;
  lastActivityAt?: string;
  lastUpdated?: string;
  // Private job extras
  salary?: string;
  tags?: string[];
  // Government job extras
  stages?: GovStage[];
  links?: JobLink[];     // Government job: multiple important links
  department?: string;
  lastDate?: string;
  lastDateToApply?: string;
  _id?: string;
  createdAt?: string;
}

export type FilterType = 'all' | 'private' | 'government' | 'internship';
