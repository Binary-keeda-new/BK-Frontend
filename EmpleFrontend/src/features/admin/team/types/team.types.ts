export type TeamCategory =
  | 'Leadership'
  | 'Mentorship'
  | 'Forever With Emple'
  | 'Interns';

export type TeamMember = {
  _id: string;
  name: string;
  role: string;
  category: TeamCategory;
  dept: string;
  avatar: string;
  bio: string;
  skills: string[];
  joined: string;
  linkedin: string;
  github: string;
  otherLinks?: string[];
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type TeamMemberPayload = {
  name: string;
  role: string;
  category: TeamCategory;
  dept?: string;
  avatar?: string;
  bio?: string;
  skills?: string[];
  joined?: string;
  linkedin?: string;
  github?: string;
  otherLinks?: string[];
  order?: number;
  isActive?: boolean;
};
