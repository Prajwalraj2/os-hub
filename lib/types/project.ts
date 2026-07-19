/**
 * Project Types
 * ==============
 * TypeScript interfaces for Project data used in Explore page
 */

// Program info attached to projects
export interface ProjectProgram {
  year: number | null;
  program: {
    slug: string;
    shortName: string | null;
    name: string;
    primaryColor: string | null;
  };
}

// Project list item (returned from GET /api/projects)
export interface ProjectListItem {
  id: string;
  fullName: string;
  owner: string;
  name: string;
  description: string | null;
  avatarUrl: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  language: string | null;
  topics: string[];
  license: string | null;
  hasGoodFirstIssues: boolean;
  goodFirstIssueCount: number;
  healthScore: number | null;
  healthGrade: string | null;
  githubPushedAt: string | null;
  lastSyncedAt: string | null;
  programProjects: ProjectProgram[];
  category: { id: string; slug: string; name: string; icon: string | null } | null;
}

// API Response types
export interface ProjectsListResponse {
  success: boolean;
  data: ProjectListItem[];
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  filters: {
    language: string | null;
    minStars: number | null;
    maxStars: number | null;
    hasGoodFirstIssues: boolean;
    programSlug: string | null;
    healthGrade: string | null;
    topic: string | null;
    search: string | null;
    sort: string;
    order: string;
  };
}

// Health grade configuration
export const HEALTH_GRADES: Record<string, { label: string; color: string; bgColor: string; description: string }> = {
  'A+': { label: 'A+', color: 'text-emerald-700', bgColor: 'bg-emerald-100', description: 'Excellent' },
  'A': { label: 'A', color: 'text-green-700', bgColor: 'bg-green-100', description: 'Great' },
  'B+': { label: 'B+', color: 'text-lime-700', bgColor: 'bg-lime-100', description: 'Good' },
  'B': { label: 'B', color: 'text-yellow-700', bgColor: 'bg-yellow-100', description: 'Fair' },
  'C': { label: 'C', color: 'text-orange-700', bgColor: 'bg-orange-100', description: 'Average' },
  'D': { label: 'D', color: 'text-red-600', bgColor: 'bg-red-100', description: 'Below Average' },
  'F': { label: 'F', color: 'text-red-800', bgColor: 'bg-red-200', description: 'Poor' },
};

// Language colors for badges (common languages)
export const LANGUAGE_COLORS: Record<string, string> = {
  'TypeScript': '#3178c6',
  'JavaScript': '#f1e05a',
  'Python': '#3572A5',
  'Java': '#b07219',
  'Go': '#00ADD8',
  'Rust': '#dea584',
  'C++': '#f34b7d',
  'C': '#555555',
  'C#': '#178600',
  'Ruby': '#701516',
  'PHP': '#4F5D95',
  'Swift': '#F05138',
  'Kotlin': '#A97BFF',
  'Dart': '#00B4AB',
  'Scala': '#c22d40',
  'Shell': '#89e051',
  'HTML': '#e34c26',
  'CSS': '#563d7c',
  'Vue': '#41b883',
  'Svelte': '#ff3e00',
};

// Sort options for the explore page
export const SORT_OPTIONS = [
  { value: 'stars', label: '⭐ Most Stars', order: 'desc' },
  { value: 'stars', label: '⭐ Least Stars', order: 'asc' },
  { value: 'updated', label: '🕐 Recently Updated', order: 'desc' },
  { value: 'created', label: '🆕 Newest First', order: 'desc' },
  { value: 'created', label: '📅 Oldest First', order: 'asc' },
  { value: 'health', label: '💚 Healthiest', order: 'desc' },
  { value: 'issues', label: '🎯 Most Good First Issues', order: 'desc' },
];

// Popular languages for quick filter
export const POPULAR_LANGUAGES = [
  'TypeScript',
  'JavaScript', 
  'Python',
  'Java',
  'Go',
  'Rust',
  'C++',
  'C#',
  'Ruby',
  'PHP',
  'Swift',
  'Kotlin',
];

// Stars range presets
export const STARS_PRESETS = [
  { label: 'Any', min: null, max: null },
  { label: '100+', min: 100, max: null },
  { label: '1k+', min: 1000, max: null },
  { label: '5k+', min: 5000, max: null },
  { label: '10k+', min: 10000, max: null },
  { label: '50k+', min: 50000, max: null },
];

// Activity filter options
export const ACTIVITY_OPTIONS = [
  { value: 'any', label: 'Any time' },
  { value: 'day', label: 'Today' },
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
  { value: 'year', label: 'This year' },
];

// Helper function to format large numbers
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return num.toString();
}

// Helper function to format relative time
export function formatRelativeTime(dateStr: string | null): string {
  if (!dateStr) return 'Unknown';
  
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}

// Get language color with fallback
export function getLanguageColor(language: string | null): string {
  if (!language) return '#6b7280';
  return LANGUAGE_COLORS[language] || '#6b7280';
}

