/**
 * Program Types
 * ==============
 * TypeScript interfaces for Open Source Programs
 */

// Program list item (returned from GET /api/programs)
export interface ProgramListItem {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  tagline: string | null;
  organizationName: string;
  logo: string | null;
  primaryColor: string | null;
  website: string | null;
  applyUrl: string | null;
  category: string;
  programType: string | null;
  tags: string[];
  frequency: string;
  typicalMonths: string | null;
  status: string;
  applicationOpenDate: string | null;
  applicationCloseDate: string | null;
  programStartDate: string | null;
  programEndDate: string | null;
  currentYear: number | null;
  isPaid: boolean;
  stipendMin: number | null;
  stipendMax: number | null;
  stipendCurrency: string | null;
  experienceLevel: string | null;
  isStudentOnly: boolean;
  providesMentorship: boolean;
  providesSwag: boolean;
  providesCertificate: boolean;
  durationWeeks: number | null;
  isRemote: boolean;
  isFeatured: boolean;
  displayOrder: number;
  featuredLanguages: string[];
  featuredDomains: string[];
}

// Full program details (returned from GET /api/programs/[slug])
export interface Program extends ProgramListItem {
  description: string;
  organizationLogo: string | null;
  organizationWebsite: string | null;
  coverImage: string | null;
  docsUrl: string | null;
  projectsListUrl: string | null;
  faqUrl: string | null;
  blogUrl: string | null;
  twitterHandle: string | null;
  discordUrl: string | null;
  slackUrl: string | null;
  youtubeUrl: string | null;
  linkedinUrl: string | null;
  announcementDate: string | null;
  eligibilityCriteria: string[];
  isProfessionalOnly: boolean;
  requiresUniversity: boolean;
  minimumAge: number | null;
  maximumAge: number | null;
  geographicRestrictions: string[];
  additionalRequirements: string | null;
  stipendDetails: string | null;
  benefits: string[];
  providesJobOpportunities: boolean;
  durationDetails: string | null;
  commitment: string | null;
  isHybrid: boolean;
  isInPerson: boolean;
  location: string | null;
  featuredTechnologies: string[];
  yearStarted: number | null;
  totalParticipantsAllTime: number | null;
  participantsLastYear: number | null;
  organizationsCount: number | null;
  projectsCount: number | null;
  countriesReached: number | null;
  applicationProcess: string | null;
  applicationTips: string | null;
  selectionProcess: string | null;
  acceptanceRate: number | null;
  successStories: string[];
  testimonials: string[];
  metaTitle: string | null;
  metaDescription: string | null;
  createdAt: string;
  updatedAt: string;
}

// API Response types
export interface ProgramsListResponse {
  success: boolean;
  data: ProgramListItem[];
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  filters: {
    category: string | null;
    status: string | null;
    isPaid: boolean | null;
    experienceLevel: string | null;
    featured: boolean;
    search: string | null;
  };
}

export interface ProgramDetailResponse {
  success: boolean;
  data: Program;
}

export interface ProgramCategoriesResponse {
  success: boolean;
  data: {
    categories: Array<{
      name: string;
      count: number;
      programs: Array<{
        slug: string;
        name: string;
        logo: string | null;
      }>;
    }>;
    totalPrograms: number;
  };
}

// Status colors and labels
export const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
  open: { label: 'Applications Open', color: 'text-green-700', bgColor: 'bg-green-100' },
  upcoming: { label: 'Coming Soon', color: 'text-blue-700', bgColor: 'bg-blue-100' },
  ongoing: { label: 'In Progress', color: 'text-amber-700', bgColor: 'bg-amber-100' },
  closed: { label: 'Closed', color: 'text-gray-700', bgColor: 'bg-gray-100' },
};

// Category icons and labels
export const CATEGORY_CONFIG: Record<string, { label: string; icon: string; description: string }> = {
  student: { label: 'Student Programs', icon: '🎓', description: 'Programs designed for students' },
  seasonal: { label: 'Seasonal Events', icon: '📅', description: 'Time-limited events like Hacktoberfest' },
  company: { label: 'Company Sponsored', icon: '🏢', description: 'Backed by tech companies' },
  community: { label: 'Community Driven', icon: '👥', description: 'Open source community initiatives' },
  mentorship: { label: 'Mentorship', icon: '🧑‍🏫', description: 'Programs with dedicated mentors' },
  fellowship: { label: 'Fellowships', icon: '🏆', description: 'Fellowship opportunities' },
};

// Experience level config
export const EXPERIENCE_CONFIG: Record<string, { label: string; color: string }> = {
  beginner: { label: 'Beginner Friendly', color: 'bg-green-100 text-green-800' },
  intermediate: { label: 'Intermediate', color: 'bg-yellow-100 text-yellow-800' },
  advanced: { label: 'Advanced', color: 'bg-red-100 text-red-800' },
  any: { label: 'All Levels', color: 'bg-blue-100 text-blue-800' },
};

