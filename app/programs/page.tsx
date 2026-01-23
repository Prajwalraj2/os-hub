"use client";

/**
 * Programs Listing Page
 * ======================
 * 
 * Browse all open source programs with filtering and search.
 * Features:
 * - Hero section with search
 * - Category filters
 * - Status filters
 * - Program cards grid
 * - Pagination
 */

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ProgramListItem,
  ProgramsListResponse,
  STATUS_CONFIG,
  CATEGORY_CONFIG,
  EXPERIENCE_CONFIG,
} from "@/lib/types/program";

// ═══════════════════════════════════════════════════════════════════════════
// PROGRAM CARD COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

function ProgramCard({ program }: { program: ProgramListItem }) {
  const statusConfig = STATUS_CONFIG[program.status] || STATUS_CONFIG.closed;
  const experienceConfig = program.experienceLevel 
    ? EXPERIENCE_CONFIG[program.experienceLevel] 
    : null;

  // Format stipend range
  const formatStipend = () => {
    if (!program.isPaid) return null;
    if (program.stipendMin && program.stipendMax) {
      const currency = program.stipendCurrency || 'USD';
      return `${currency} ${program.stipendMin.toLocaleString()} - ${program.stipendMax.toLocaleString()}`;
    }
    return "Paid";
  };

  // Format dates
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <Link 
      href={`/programs/${program.slug}`}
      className="group block"
    >
      <div className="relative h-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:border-gray-300 hover:shadow-lg hover:-translate-y-1">
        {/* Featured badge */}
        {program.isFeatured && (
          <div className="absolute -top-3 right-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1 text-xs font-semibold text-white shadow-sm">
              ⭐ Featured
            </span>
          </div>
        )}

        {/* Header with logo and status */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Program logo/icon */}
            <div 
              className="flex h-14 w-14 items-center justify-center rounded-xl text-2xl shadow-sm"
              style={{ 
                backgroundColor: program.primaryColor ? `${program.primaryColor}15` : '#f3f4f6',
                borderColor: program.primaryColor || '#e5e7eb',
                borderWidth: '1px'
              }}
            >
              {program.logo ? (
                <img 
                  src={program.logo} 
                  alt={program.name} 
                  className="h-8 w-8 object-contain"
                />
              ) : (
                <span>{CATEGORY_CONFIG[program.category]?.icon || '🚀'}</span>
              )}
            </div>
            
            {/* Name and organization */}
            <div>
              <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                {program.shortName || program.name}
              </h3>
              <p className="text-sm text-gray-500 line-clamp-1">
                by {program.organizationName}
              </p>
            </div>
          </div>
          
          {/* Status badge */}
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusConfig.bgColor} ${statusConfig.color}`}>
            {statusConfig.label}
          </span>
        </div>

        {/* Tagline */}
        {program.tagline && (
          <p className="mt-4 text-sm text-gray-600 line-clamp-2">
            {program.tagline}
          </p>
        )}

        {/* Tags */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {/* Category */}
          <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
            {CATEGORY_CONFIG[program.category]?.icon} {CATEGORY_CONFIG[program.category]?.label || program.category}
          </span>
          
          {/* Experience level */}
          {experienceConfig && (
            <span className={`rounded-md px-2 py-1 text-xs ${experienceConfig.color}`}>
              {experienceConfig.label}
            </span>
          )}
          
          {/* Duration */}
          {program.durationWeeks && (
            <span className="rounded-md bg-purple-100 px-2 py-1 text-xs text-purple-700">
              {program.durationWeeks} weeks
            </span>
          )}
        </div>

        {/* Key info */}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-500">
          {/* Stipend */}
          {program.isPaid && (
            <span className="flex items-center gap-1 text-green-600 font-medium">
              💰 {formatStipend()}
            </span>
          )}
          
          {/* Remote */}
          {program.isRemote && (
            <span className="flex items-center gap-1">
              🌍 Remote
            </span>
          )}
          
          {/* Timeline */}
          {program.typicalMonths && (
            <span className="flex items-center gap-1">
              📅 {program.typicalMonths}
            </span>
          )}
        </div>

        {/* Benefits icons */}
        <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4">
          {program.providesMentorship && (
            <span className="flex items-center gap-1 text-xs text-gray-500" title="Mentorship provided">
              🧑‍🏫
            </span>
          )}
          {program.providesCertificate && (
            <span className="flex items-center gap-1 text-xs text-gray-500" title="Certificate provided">
              📜
            </span>
          )}
          {program.providesSwag && (
            <span className="flex items-center gap-1 text-xs text-gray-500" title="Swag included">
              🎁
            </span>
          )}
          {program.isStudentOnly && (
            <span className="flex items-center gap-1 text-xs text-gray-500" title="Students only">
              🎓
            </span>
          )}
          
          {/* Application deadline */}
          {program.applicationCloseDate && program.status === 'open' && (
            <span className="ml-auto text-xs text-orange-600 font-medium">
              Apply by {formatDate(program.applicationCloseDate)}
            </span>
          )}
        </div>

        {/* Featured languages */}
        {program.featuredLanguages.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {program.featuredLanguages.slice(0, 4).map((lang) => (
              <span 
                key={lang} 
                className="rounded bg-blue-50 px-1.5 py-0.5 text-xs text-blue-600"
              >
                {lang}
              </span>
            ))}
            {program.featuredLanguages.length > 4 && (
              <span className="text-xs text-gray-400">
                +{program.featuredLanguages.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SKELETON LOADING CARD
// ═══════════════════════════════════════════════════════════════════════════

function ProgramCardSkeleton() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="flex items-start gap-3">
        <Skeleton className="h-14 w-14 rounded-xl" />
        <div className="flex-1">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-2 h-4 w-24" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-10 w-full" />
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-6 w-24 rounded-md" />
        <Skeleton className="h-6 w-20 rounded-md" />
      </div>
      <div className="mt-4 flex gap-3">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// FILTER BUTTON COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

function FilterButton({ 
  active, 
  onClick, 
  children,
  count
}: { 
  active: boolean; 
  onClick: () => void; 
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all
        ${active 
          ? 'bg-blue-600 text-white shadow-sm' 
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }
      `}
    >
      {children}
      {count !== undefined && (
        <span className={`rounded-full px-1.5 py-0.5 text-xs ${active ? 'bg-blue-500' : 'bg-gray-200'}`}>
          {count}
        </span>
      )}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default function ProgramsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // State
  const [programs, setPrograms] = useState<ProgramListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    totalCount: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });
  
  // Filter state from URL
  const currentCategory = searchParams.get('category') || '';
  const currentStatus = searchParams.get('status') || '';
  const currentSearch = searchParams.get('search') || '';
  const currentPage = parseInt(searchParams.get('page') || '1');
  const currentIsPaid = searchParams.get('isPaid') || '';

  // ═══════════════════════════════════════════════════════════════════════════
  // FETCH PROGRAMS
  // ═══════════════════════════════════════════════════════════════════════════

  const fetchPrograms = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      if (currentCategory) params.set('category', currentCategory);
      if (currentStatus) params.set('status', currentStatus);
      if (currentSearch) params.set('search', currentSearch);
      if (currentIsPaid) params.set('isPaid', currentIsPaid);
      params.set('page', currentPage.toString());
      params.set('limit', '12');
      
      const response = await fetch(`/api/programs?${params.toString()}`);
      const data: ProgramsListResponse = await response.json();
      
      if (data.success) {
        setPrograms(data.data);
        setPagination(data.pagination);
      } else {
        setError('Failed to load programs');
      }
    } catch (err) {
      setError('Failed to load programs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentCategory, currentStatus, currentSearch, currentPage, currentIsPaid]);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  // ═══════════════════════════════════════════════════════════════════════════
  // FILTER HANDLERS
  // ═══════════════════════════════════════════════════════════════════════════

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set('page', '1'); // Reset to first page
    router.push(`/programs?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const search = formData.get('search') as string;
    updateFilter('search', search);
  };

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`/programs?${params.toString()}`);
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-gray-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-gray-200 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 py-16">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>
        
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Open Source Programs
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-blue-100">
              Discover programs like GSoC, Hacktoberfest, MLH Fellowship and more. 
              Find opportunities to contribute, learn, and grow.
            </p>
            
            {/* Search form */}
            <form onSubmit={handleSearch} className="mx-auto mt-8 max-w-xl">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <svg
                    className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <input
                    type="text"
                    name="search"
                    defaultValue={currentSearch}
                    placeholder="Search programs..."
                    className="w-full rounded-xl border-0 bg-white/90 py-3.5 pl-12 pr-4 text-gray-900 shadow-lg backdrop-blur-sm placeholder:text-gray-500 focus:ring-2 focus:ring-white"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-white px-6 py-3.5 font-semibold text-blue-600 shadow-lg transition-all hover:bg-blue-50"
                >
                  Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            {/* Status filters */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-500">Status:</span>
              <FilterButton 
                active={!currentStatus} 
                onClick={() => updateFilter('status', '')}
              >
                All
              </FilterButton>
              <FilterButton 
                active={currentStatus === 'open'} 
                onClick={() => updateFilter('status', 'open')}
              >
                🟢 Open
              </FilterButton>
              <FilterButton 
                active={currentStatus === 'upcoming'} 
                onClick={() => updateFilter('status', 'upcoming')}
              >
                🔵 Upcoming
              </FilterButton>
              <FilterButton 
                active={currentStatus === 'ongoing'} 
                onClick={() => updateFilter('status', 'ongoing')}
              >
                🟡 Ongoing
              </FilterButton>
            </div>
            
            <div className="h-6 w-px bg-gray-300" />
            
            {/* Paid filter */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-500">Stipend:</span>
              <FilterButton 
                active={!currentIsPaid} 
                onClick={() => updateFilter('isPaid', '')}
              >
                Any
              </FilterButton>
              <FilterButton 
                active={currentIsPaid === 'true'} 
                onClick={() => updateFilter('isPaid', 'true')}
              >
                💰 Paid
              </FilterButton>
              <FilterButton 
                active={currentIsPaid === 'false'} 
                onClick={() => updateFilter('isPaid', 'false')}
              >
                Free
              </FilterButton>
            </div>
          </div>
          
          {/* Category filters */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-gray-500">Category:</span>
            <FilterButton 
              active={!currentCategory} 
              onClick={() => updateFilter('category', '')}
            >
              All Categories
            </FilterButton>
            {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
              <FilterButton 
                key={key}
                active={currentCategory === key} 
                onClick={() => updateFilter('category', key)}
              >
                {config.icon} {config.label}
              </FilterButton>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Results header */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            {loading ? (
              'Loading programs...'
            ) : (
              <>
                Showing <span className="font-semibold">{programs.length}</span> of{' '}
                <span className="font-semibold">{pagination.totalCount}</span> programs
              </>
            )}
          </p>
          
          {/* Active filters */}
          {(currentCategory || currentStatus || currentSearch || currentIsPaid) && (
            <button
              onClick={() => router.push('/programs')}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Error state */}
        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-center text-red-600">
            {error}
            <button 
              onClick={fetchPrograms}
              className="ml-2 underline hover:no-underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProgramCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && programs.length === 0 && (
          <div className="rounded-2xl border border-gray-200 bg-white py-16 text-center">
            <div className="text-6xl">🔍</div>
            <h3 className="mt-4 text-xl font-semibold text-gray-900">No programs found</h3>
            <p className="mt-2 text-gray-600">
              Try adjusting your filters or search terms
            </p>
            <button
              onClick={() => router.push('/programs')}
              className="mt-4 rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Programs grid */}
        {!loading && !error && programs.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {programs.map((program) => (
              <ProgramCard key={program.id} program={program} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={!pagination.hasPrevPage}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Previous
            </button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => goToPage(pageNum)}
                    className={`h-10 w-10 rounded-lg text-sm font-medium transition-colors ${
                      pageNum === currentPage
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              {pagination.totalPages > 5 && (
                <>
                  <span className="px-2 text-gray-400">...</span>
                  <button
                    onClick={() => goToPage(pagination.totalPages)}
                    className={`h-10 w-10 rounded-lg text-sm font-medium transition-colors ${
                      pagination.totalPages === currentPage
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {pagination.totalPages}
                  </button>
                </>
              )}
            </div>
            
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={!pagination.hasNextPage}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        )}
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-gray-200 bg-gray-50 py-12">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900">
            Know a program we're missing?
          </h2>
          <p className="mt-2 text-gray-600">
            Help us grow this list by suggesting new open source programs.
          </p>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 shadow-sm hover:bg-gray-50"
          >
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
            Suggest a Program
          </a>
        </div>
      </section>
    </div>
  );
}

