// ═══════════════════════════════════════════════════════════════════════════
// RESOURCES - TYPE DEFINITIONS
// ═══════════════════════════════════════════════════════════════════════════
// Types for Company Portals, Communities, and Blogs/News sections

// ═══════════════════════════════════════════════════════════════════════════
// COMPANY PORTALS
// ═══════════════════════════════════════════════════════════════════════════

export interface CompanyPortal {
  id: string;
  slug: string;
  name: string;
  logo: string | null;
  portalUrl: string;
  notableProjects: string | null;
  description: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface CreateCompanyPortalPayload {
  name: string;
  slug: string;
  logo?: string | null;
  portalUrl: string;
  notableProjects?: string | null;
  description?: string | null;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateCompanyPortalPayload extends Partial<CreateCompanyPortalPayload> {}

// ═══════════════════════════════════════════════════════════════════════════
// COMMUNITIES
// ═══════════════════════════════════════════════════════════════════════════

export const COMMUNITY_PLATFORM_VALUES = [
  "reddit",
  "discord",
  "slack",
  "forum",
  "telegram",
  "matrix",
  "other",
] as const;

export type CommunityPlatform = (typeof COMMUNITY_PLATFORM_VALUES)[number];

export const COMMUNITY_PLATFORMS = [
  { value: "reddit", label: "Reddit" },
  { value: "discord", label: "Discord" },
  { value: "slack", label: "Slack" },
  { value: "forum", label: "Forum" },
  { value: "telegram", label: "Telegram" },
  { value: "matrix", label: "Matrix" },
  { value: "other", label: "Other" },
] as const;

export interface Community {
  id: string;
  slug: string;
  name: string;
  logo: string | null;
  url: string;
  description: string | null;
  platform: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface CreateCommunityPayload {
  name: string;
  slug: string;
  logo?: string | null;
  url: string;
  description?: string | null;
  platform?: string | null;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateCommunityPayload extends Partial<CreateCommunityPayload> {}

// ═══════════════════════════════════════════════════════════════════════════
// BLOGS & NEWS
// ═══════════════════════════════════════════════════════════════════════════

export const BLOG_TYPE_VALUES = [
  "blog",
  "news",
  "newsletter",
  "podcast",
  "magazine",
  "other",
] as const;

export type BlogType = (typeof BLOG_TYPE_VALUES)[number];

export const BLOG_TYPES = [
  { value: "blog", label: "Blog" },
  { value: "news", label: "News" },
  { value: "newsletter", label: "Newsletter" },
  { value: "podcast", label: "Podcast" },
  { value: "magazine", label: "Magazine" },
  { value: "other", label: "Other" },
] as const;

export interface Blog {
  id: string;
  slug: string;
  name: string;
  logo: string | null;
  url: string;
  description: string | null;
  type: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface CreateBlogPayload {
  name: string;
  slug: string;
  logo?: string | null;
  url: string;
  description?: string | null;
  type?: string | null;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateBlogPayload extends Partial<CreateBlogPayload> {}

// ═══════════════════════════════════════════════════════════════════════════
// API RESPONSE TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface ResourceListResponse<T> {
  success: boolean;
  data: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ResourceDetailResponse<T> {
  success: boolean;
  data: T;
}

// ═══════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

export function getPlatformLabel(platform: string | null): string {
  if (!platform) return "";
  const labels: Record<string, string> = {
    reddit: "Reddit",
    discord: "Discord",
    slack: "Slack",
    forum: "Forum",
    telegram: "Telegram",
    matrix: "Matrix",
    other: "Other",
  };
  return labels[platform] || platform;
}

export function getBlogTypeLabel(type: string | null): string {
  if (!type) return "";
  const labels: Record<string, string> = {
    blog: "Blog",
    news: "News",
    newsletter: "Newsletter",
    podcast: "Podcast",
    magazine: "Magazine",
    other: "Other",
  };
  return labels[type] || type;
}
