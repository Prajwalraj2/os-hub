// ═══════════════════════════════════════════════════════════════════════════
// OPEN SOURCE ALTERNATIVES - TypeScript Types
// ═══════════════════════════════════════════════════════════════════════════
// Type definitions for the Open Source Alternatives feature.
// These types are used across API routes, components, and utilities.
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// MAIN CATEGORY TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface MainCategoryListItem {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  description: string | null;
  displayOrder: number;
  domainCount: number;
}

export interface MainCategoryDetail extends MainCategoryListItem {
  domains: DomainListItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MainCategoryCreateInput {
  slug: string;
  name: string;
  icon?: string;
  description?: string;
  displayOrder?: number;
}

export interface MainCategoryUpdateInput {
  slug?: string;
  name?: string;
  icon?: string | null;
  description?: string | null;
  displayOrder?: number;
}

// ═══════════════════════════════════════════════════════════════════════════
// DOMAIN TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface DomainListItem {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  description: string | null;
  displayOrder: number;
  mainCategoryId: string;
  mainCategorySlug?: string;
  mainCategoryName?: string;
  toolCategoryCount: number;
  alternativeCount: number;
}

export interface DomainDetail extends DomainListItem {
  mainCategory: {
    id: string;
    slug: string;
    name: string;
  };
  toolCategories: ToolCategoryListItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DomainCreateInput {
  slug: string;
  name: string;
  mainCategoryId: string;
  icon?: string;
  description?: string;
  displayOrder?: number;
}

export interface DomainUpdateInput {
  slug?: string;
  name?: string;
  mainCategoryId?: string;
  icon?: string | null;
  description?: string | null;
  displayOrder?: number;
}

// ═══════════════════════════════════════════════════════════════════════════
// TOOL CATEGORY TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface ToolCategoryListItem {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  description: string | null;
  displayOrder: number;
  domainId: string;
  domainSlug?: string;
  domainName?: string;
  alternativeCount: number;
}

export interface ToolCategoryDetail extends ToolCategoryListItem {
  domain: {
    id: string;
    slug: string;
    name: string;
    mainCategory: {
      id: string;
      slug: string;
      name: string;
    };
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface ToolCategoryCreateInput {
  slug: string;
  name: string;
  domainId: string;
  icon?: string;
  description?: string;
  displayOrder?: number;
}

export interface ToolCategoryUpdateInput {
  slug?: string;
  name?: string;
  domainId?: string;
  icon?: string | null;
  description?: string | null;
  displayOrder?: number;
}

// ═══════════════════════════════════════════════════════════════════════════
// PROPRIETARY TOOL TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface ProprietaryToolListItem {
  id: string;
  slug: string;
  name: string;
  company: string | null;
  logo: string | null;
  website: string | null;
  alternativeCount: number;
}

export interface ProprietaryToolDetail extends ProprietaryToolListItem {
  description: string | null;
  alternatives: AlternativeListItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ProprietaryToolCreateInput {
  slug: string;
  name: string;
  company?: string;
  logo?: string;
  website?: string;
  description?: string;
}

export interface ProprietaryToolUpdateInput {
  slug?: string;
  name?: string;
  company?: string | null;
  logo?: string | null;
  website?: string | null;
  description?: string | null;
}

// ═══════════════════════════════════════════════════════════════════════════
// ALTERNATIVE TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface AlternativeListItem {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  logo: string | null;
  website: string | null;
  githubUrl: string | null;
  license: string | null;
  pricingModel: string | null;
  stars: number | null;
  isFeatured: boolean;
  isVerified: boolean;
  // Simplified replaces info for list display
  replaces: {
    id: string;
    slug: string;
    name: string;
    logo: string | null;
  }[];
  // Category info
  domain: {
    id: string;
    slug: string;
    name: string;
  };
  toolCategory: {
    id: string;
    slug: string;
    name: string;
  } | null;
}

export interface AlternativeDetail {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  logo: string | null;
  screenshots: string[];
  website: string | null;
  githubUrl: string | null;
  docsUrl: string | null;
  demoUrl: string | null;
  license: string | null;
  languages: string[];
  platforms: string[];
  deploymentOptions: string[];
  pricingModel: string | null;
  setupDifficulty: string | null;
  maturityLevel: string | null;
  stars: number | null;
  forks: number | null;
  lastUpdated: Date | null;
  isFeatured: boolean;
  isVerified: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
  // Full replaces info
  replaces: {
    id: string;
    slug: string;
    name: string;
    company: string | null;
    logo: string | null;
    website: string | null;
    matchScore: number | null;
    notes: string | null;
  }[];
  // Category info
  domain: {
    id: string;
    slug: string;
    name: string;
    mainCategory: {
      id: string;
      slug: string;
      name: string;
    };
  };
  toolCategory: {
    id: string;
    slug: string;
    name: string;
  } | null;
  // Linked project info (if exists)
  project: {
    id: string;
    fullName: string;
    stars: number;
    forks: number;
    healthGrade: string | null;
    goodFirstIssueCount: number;
  } | null;
}

export interface AlternativeCreateInput {
  slug: string;
  name: string;
  domainId: string;
  tagline?: string;
  description?: string;
  logo?: string;
  screenshots?: string[];
  website?: string;
  githubUrl?: string;
  docsUrl?: string;
  demoUrl?: string;
  projectId?: string;
  toolCategoryId?: string;
  license?: string;
  languages?: string[];
  platforms?: string[];
  deploymentOptions?: string[];
  pricingModel?: string;
  setupDifficulty?: string;
  maturityLevel?: string;
  stars?: number;
  forks?: number;
  lastUpdated?: Date;
  isFeatured?: boolean;
  isVerified?: boolean;
  displayOrder?: number;
  // IDs of proprietary tools this replaces
  replacesIds?: string[];
}

export interface AlternativeUpdateInput {
  slug?: string;
  name?: string;
  domainId?: string;
  tagline?: string | null;
  description?: string | null;
  logo?: string | null;
  screenshots?: string[];
  website?: string | null;
  githubUrl?: string | null;
  docsUrl?: string | null;
  demoUrl?: string | null;
  projectId?: string | null;
  toolCategoryId?: string | null;
  license?: string | null;
  languages?: string[];
  platforms?: string[];
  deploymentOptions?: string[];
  pricingModel?: string | null;
  setupDifficulty?: string | null;
  maturityLevel?: string | null;
  stars?: number | null;
  forks?: number | null;
  lastUpdated?: Date | null;
  isFeatured?: boolean;
  isVerified?: boolean;
  displayOrder?: number;
  // IDs of proprietary tools this replaces (replaces existing)
  replacesIds?: string[];
}

// ═══════════════════════════════════════════════════════════════════════════
// ALTERNATIVE REPLACES TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface AlternativeReplacesCreateInput {
  alternativeId: string;
  proprietaryId: string;
  matchScore?: number;
  notes?: string;
}

export interface AlternativeReplacesUpdateInput {
  matchScore?: number | null;
  notes?: string | null;
}

// ═══════════════════════════════════════════════════════════════════════════
// API RESPONSE TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface AlternativesApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// FILTER & QUERY TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface AlternativesFilterParams {
  search?: string;
  mainCategorySlug?: string;
  domainSlug?: string;
  toolCategorySlug?: string;
  proprietarySlug?: string;
  license?: string;
  pricingModel?: string;
  platform?: string;
  isFeatured?: boolean;
  isVerified?: boolean;
  sortBy?: 'name' | 'stars' | 'createdAt' | 'displayOrder';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface BrowseAlternativesParams {
  mainCategorySlug?: string;
  domainSlug?: string;
  toolCategorySlug?: string;
}

// ═══════════════════════════════════════════════════════════════════════════
// STATS TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface AlternativesStats {
  totalMainCategories: number;
  totalDomains: number;
  totalToolCategories: number;
  totalProprietaryTools: number;
  totalAlternatives: number;
  featuredAlternatives: number;
  verifiedAlternatives: number;
}

// ═══════════════════════════════════════════════════════════════════════════
// ENUM-LIKE CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════

export const PRICING_MODELS = [
  'free',
  'freemium',
  'open-core',
  'paid-support',
] as const;

export const SETUP_DIFFICULTIES = [
  'easy',
  'medium',
  'hard',
] as const;

export const MATURITY_LEVELS = [
  'stable',
  'beta',
  'alpha',
  'experimental',
] as const;

export const PLATFORMS = [
  'Web',
  'Desktop',
  'Mobile',
  'Self-hosted',
  'Cloud',
  'CLI',
  'Browser Extension',
] as const;

export const DEPLOYMENT_OPTIONS = [
  'Docker',
  'Kubernetes',
  'Binary',
  'Cloud',
  'npm',
  'pip',
  'Source',
] as const;

export type PricingModel = typeof PRICING_MODELS[number];
export type SetupDifficulty = typeof SETUP_DIFFICULTIES[number];
export type MaturityLevel = typeof MATURITY_LEVELS[number];
export type Platform = typeof PLATFORMS[number];
export type DeploymentOption = typeof DEPLOYMENT_OPTIONS[number];

// ═══════════════════════════════════════════════════════════════════════════
// FRONTEND CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════

export const ALTERNATIVES_SORT_OPTIONS = [
  { value: "stars", order: "desc", label: "Most Stars" },
  { value: "stars", order: "asc", label: "Least Stars" },
  { value: "name", order: "asc", label: "Name (A-Z)" },
  { value: "name", order: "desc", label: "Name (Z-A)" },
  { value: "updatedAt", order: "desc", label: "Recently Updated" },
] as const;

export const PLATFORM_FILTER_OPTIONS = [
  { value: "Web", label: "Web", icon: "🌐" },
  { value: "Desktop", label: "Desktop", icon: "💻" },
  { value: "Mobile", label: "Mobile", icon: "📱" },
  { value: "Self-hosted", label: "Self-hosted", icon: "🏠" },
  { value: "Cloud", label: "Cloud", icon: "☁️" },
  { value: "CLI", label: "CLI", icon: "⌨️" },
] as const;

export const PRICING_FILTER_OPTIONS = [
  { value: "free", label: "Free", icon: "🆓" },
  { value: "freemium", label: "Freemium", icon: "💫" },
  { value: "open-core", label: "Open Core", icon: "🔓" },
  { value: "paid-support", label: "Paid Support", icon: "💼" },
] as const;

export const LICENSE_FILTER_OPTIONS = [
  { value: "MIT", label: "MIT" },
  { value: "Apache-2.0", label: "Apache 2.0" },
  { value: "GPL-3.0", label: "GPL 3.0" },
  { value: "AGPL-3.0", label: "AGPL 3.0" },
  { value: "BSD-3-Clause", label: "BSD 3-Clause" },
  { value: "MPL-2.0", label: "MPL 2.0" },
] as const;

export const SETUP_DIFFICULTY_CONFIG = {
  easy: { label: "Easy", color: "text-green-600", bgColor: "bg-green-100" },
  medium: { label: "Medium", color: "text-yellow-600", bgColor: "bg-yellow-100" },
  hard: { label: "Hard", color: "text-red-600", bgColor: "bg-red-100" },
} as const;

export const MATURITY_LEVEL_CONFIG = {
  stable: { label: "Stable", color: "text-green-600", bgColor: "bg-green-100" },
  beta: { label: "Beta", color: "text-blue-600", bgColor: "bg-blue-100" },
  alpha: { label: "Alpha", color: "text-orange-600", bgColor: "bg-orange-100" },
  experimental: { label: "Experimental", color: "text-red-600", bgColor: "bg-red-100" },
} as const;

export const PRICING_MODEL_CONFIG = {
  free: { label: "Free", color: "text-green-600", bgColor: "bg-green-100", icon: "🆓" },
  freemium: { label: "Freemium", color: "text-blue-600", bgColor: "bg-blue-100", icon: "💫" },
  "open-core": { label: "Open Core", color: "text-purple-600", bgColor: "bg-purple-100", icon: "🔓" },
  "paid-support": { label: "Paid Support", color: "text-orange-600", bgColor: "bg-orange-100", icon: "💼" },
} as const;

// Helper function to format star count
export function formatStars(stars: number | null | undefined): string {
  if (!stars) return "0";
  if (stars >= 1000) {
    return `${(stars / 1000).toFixed(1)}k`;
  }
  return stars.toString();
}
