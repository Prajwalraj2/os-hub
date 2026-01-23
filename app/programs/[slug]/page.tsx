"use client";

/**
 * Program Detail Page
 * ====================
 * 
 * Comprehensive view of a single open source program.
 * Features:
 * - Hero section with program branding
 * - Key information cards
 * - Timeline and dates
 * - Eligibility requirements
 * - Benefits and compensation
 * - Application process
 * - Statistics
 * - Related links
 */

import { useState, useEffect } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Program,
  ProgramDetailResponse,
  STATUS_CONFIG,
  CATEGORY_CONFIG,
  EXPERIENCE_CONFIG,
} from "@/lib/types/program";

// ═══════════════════════════════════════════════════════════════════════════
// HELPER COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

function InfoCard({ 
  icon, 
  title, 
  children,
  className = ""
}: { 
  icon: string; 
  title: string; 
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-gray-200 bg-white p-6 ${className}`}>
      <div className="flex items-center gap-2 text-lg font-semibold text-gray-900">
        <span>{icon}</span>
        <h3>{title}</h3>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function StatBox({ 
  value, 
  label,
  icon
}: { 
  value: string | number; 
  label: string;
  icon?: string;
}) {
  return (
    <div className="text-center">
      <div className="text-3xl font-bold text-blue-600">
        {icon && <span className="mr-1">{icon}</span>}
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      <div className="mt-1 text-sm text-gray-600">{label}</div>
    </div>
  );
}

function ExternalLink({ 
  href, 
  icon, 
  children 
}: { 
  href: string; 
  icon: string; 
  children: React.ReactNode 
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition-all hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900"
    >
      <span className="text-lg">{icon}</span>
      {children}
      <svg className="ml-auto h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </a>
  );
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero skeleton */}
      <div className="bg-gradient-to-br from-gray-700 to-gray-900 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-8 w-24 bg-white/20" />
          <div className="mt-8 flex items-start gap-6">
            <Skeleton className="h-24 w-24 rounded-2xl bg-white/20" />
            <div className="flex-1">
              <Skeleton className="h-10 w-72 bg-white/20" />
              <Skeleton className="mt-2 h-6 w-48 bg-white/20" />
              <Skeleton className="mt-4 h-20 w-full max-w-xl bg-white/20" />
            </div>
          </div>
        </div>
      </div>
      
      {/* Content skeleton */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-40 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default function ProgramDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  
  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch program details
  useEffect(() => {
    async function fetchProgram() {
      try {
        const response = await fetch(`/api/programs/${slug}`);
        const data: ProgramDetailResponse = await response.json();
        
        if (data.success) {
          setProgram(data.data);
        } else {
          setError('Program not found');
        }
      } catch (err) {
        setError('Failed to load program');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    
    fetchProgram();
  }, [slug]);

  // ═══════════════════════════════════════════════════════════════════════════
  // LOADING STATE
  // ═══════════════════════════════════════════════════════════════════════════

  if (loading) {
    return <LoadingSkeleton />;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ERROR STATE
  // ═══════════════════════════════════════════════════════════════════════════

  if (error || !program) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl">😕</div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Program Not Found</h1>
          <p className="mt-2 text-gray-600">
            The program you're looking for doesn't exist or has been removed.
          </p>
          <Link
            href="/programs"
            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
          >
            Browse All Programs
          </Link>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // HELPERS
  // ═══════════════════════════════════════════════════════════════════════════

  const statusConfig = STATUS_CONFIG[program.status] || STATUS_CONFIG.closed;
  const categoryConfig = CATEGORY_CONFIG[program.category];
  const experienceConfig = program.experienceLevel 
    ? EXPERIENCE_CONFIG[program.experienceLevel] 
    : null;

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatStipend = () => {
    if (!program.isPaid) return 'Unpaid / Volunteer';
    if (program.stipendMin && program.stipendMax) {
      const currency = program.stipendCurrency || 'USD';
      return `${currency} ${program.stipendMin.toLocaleString()} - ${program.stipendMax.toLocaleString()}`;
    }
    if (program.stipendDetails) return program.stipendDetails;
    return 'Paid (amount varies)';
  };

  const primaryColor = program.primaryColor || '#2563eb';

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section 
        className="relative overflow-hidden py-16"
        style={{ 
          background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 50%, ${primaryColor}99 100%)`
        }}
      >
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Back link */}
          <Link
            href="/programs"
            className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Programs
          </Link>

          {/* Main hero content */}
          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-start">
            {/* Logo */}
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-white shadow-lg">
              {program.logo ? (
                <img 
                  src={program.logo} 
                  alt={program.name} 
                  className="h-16 w-16 object-contain"
                />
              ) : (
                <span className="text-4xl">{categoryConfig?.icon || '🚀'}</span>
              )}
            </div>

            {/* Title and description */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-bold text-white sm:text-4xl">
                  {program.name}
                </h1>
                {program.isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-sm font-semibold text-amber-900">
                    ⭐ Featured
                  </span>
                )}
                <span className={`rounded-full px-3 py-1 text-sm font-medium ${statusConfig.bgColor} ${statusConfig.color}`}>
                  {statusConfig.label}
                </span>
              </div>
              
              <p className="mt-2 text-lg text-white/80">
                by {program.organizationName}
              </p>
              
              {program.tagline && (
                <p className="mt-4 max-w-2xl text-xl text-white/90">
                  {program.tagline}
                </p>
              )}

              {/* Quick tags */}
              <div className="mt-6 flex flex-wrap gap-2">
                {categoryConfig && (
                  <span className="rounded-full bg-white/20 px-3 py-1 text-sm text-white backdrop-blur-sm">
                    {categoryConfig.icon} {categoryConfig.label}
                  </span>
                )}
                {experienceConfig && (
                  <span className="rounded-full bg-white/20 px-3 py-1 text-sm text-white backdrop-blur-sm">
                    {experienceConfig.label}
                  </span>
                )}
                {program.isRemote && (
                  <span className="rounded-full bg-white/20 px-3 py-1 text-sm text-white backdrop-blur-sm">
                    🌍 Remote
                  </span>
                )}
                {program.isPaid && (
                  <span className="rounded-full bg-green-400/30 px-3 py-1 text-sm text-white backdrop-blur-sm">
                    💰 Paid
                  </span>
                )}
              </div>
            </div>

            {/* CTA buttons */}
            <div className="flex flex-col gap-3 lg:items-end">
              {program.applyUrl && program.status === 'open' && (
                <a
                  href={program.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-3 text-lg font-semibold shadow-lg transition-all hover:scale-105 hover:shadow-xl"
                  style={{ color: primaryColor }}
                >
                  Apply Now
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </a>
              )}
              {program.website && (
                <a
                  href={program.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/30 px-6 py-2 text-sm font-medium text-white backdrop-blur-sm transition-all hover:bg-white/10"
                >
                  Visit Website
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats Bar */}
      {(program.totalParticipantsAllTime || program.organizationsCount || program.projectsCount || program.countriesReached) && (
        <section className="border-b border-gray-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {program.totalParticipantsAllTime && (
                <StatBox 
                  value={program.totalParticipantsAllTime} 
                  label="Total Contributors" 
                  icon="👥"
                />
              )}
              {program.organizationsCount && (
                <StatBox 
                  value={program.organizationsCount} 
                  label="Organizations" 
                  icon="🏢"
                />
              )}
              {program.projectsCount && (
                <StatBox 
                  value={program.projectsCount} 
                  label="Projects" 
                  icon="📁"
                />
              )}
              {program.countriesReached && (
                <StatBox 
                  value={program.countriesReached} 
                  label="Countries" 
                  icon="🌍"
                />
              )}
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left column - Main content */}
          <div className="space-y-8 lg:col-span-2">
            {/* About */}
            <InfoCard icon="📝" title="About">
              <div className="prose prose-gray max-w-none">
                <p className="whitespace-pre-wrap text-gray-600">{program.description}</p>
              </div>
            </InfoCard>

            {/* Timeline */}
            {(program.applicationOpenDate || program.applicationCloseDate || program.programStartDate || program.programEndDate) && (
              <InfoCard icon="📅" title="Timeline">
                <div className="space-y-4">
                  {program.applicationOpenDate && (
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-600">
                        📬
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">Applications Open</div>
                        <div className="text-sm text-gray-500">{formatDate(program.applicationOpenDate)}</div>
                      </div>
                    </div>
                  )}
                  {program.applicationCloseDate && (
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
                        ⏰
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">Applications Close</div>
                        <div className="text-sm text-gray-500">{formatDate(program.applicationCloseDate)}</div>
                      </div>
                    </div>
                  )}
                  {program.announcementDate && (
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-purple-600">
                        📢
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">Results Announced</div>
                        <div className="text-sm text-gray-500">{formatDate(program.announcementDate)}</div>
                      </div>
                    </div>
                  )}
                  {program.programStartDate && (
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                        🚀
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">Program Starts</div>
                        <div className="text-sm text-gray-500">{formatDate(program.programStartDate)}</div>
                      </div>
                    </div>
                  )}
                  {program.programEndDate && (
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                        🏁
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">Program Ends</div>
                        <div className="text-sm text-gray-500">{formatDate(program.programEndDate)}</div>
                      </div>
                    </div>
                  )}
                </div>
              </InfoCard>
            )}

            {/* Eligibility */}
            {(program.eligibilityCriteria.length > 0 || program.additionalRequirements) && (
              <InfoCard icon="✅" title="Eligibility Requirements">
                {program.eligibilityCriteria.length > 0 && (
                  <ul className="space-y-2">
                    {program.eligibilityCriteria.map((criteria, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-600">
                        <span className="mt-1 text-green-500">✓</span>
                        {criteria}
                      </li>
                    ))}
                  </ul>
                )}
                
                {/* Quick eligibility flags */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {program.isStudentOnly && (
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">
                      🎓 Students Only
                    </span>
                  )}
                  {program.isProfessionalOnly && (
                    <span className="rounded-full bg-purple-100 px-3 py-1 text-sm text-purple-700">
                      💼 Professionals Only
                    </span>
                  )}
                  {program.requiresUniversity && (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-700">
                      🏫 University Enrollment Required
                    </span>
                  )}
                  {program.minimumAge && (
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700">
                      Min Age: {program.minimumAge}+
                    </span>
                  )}
                </div>

                {program.additionalRequirements && (
                  <p className="mt-4 text-sm text-gray-500">{program.additionalRequirements}</p>
                )}
              </InfoCard>
            )}

            {/* Application Process */}
            {(program.applicationProcess || program.applicationTips || program.selectionProcess) && (
              <InfoCard icon="📋" title="Application Process">
                {program.applicationProcess && (
                  <div className="mb-4">
                    <h4 className="font-medium text-gray-900">How to Apply</h4>
                    <p className="mt-2 whitespace-pre-wrap text-gray-600">{program.applicationProcess}</p>
                  </div>
                )}
                
                {program.selectionProcess && (
                  <div className="mb-4">
                    <h4 className="font-medium text-gray-900">Selection Process</h4>
                    <p className="mt-2 whitespace-pre-wrap text-gray-600">{program.selectionProcess}</p>
                  </div>
                )}
                
                {program.applicationTips && (
                  <div className="rounded-lg bg-amber-50 p-4">
                    <h4 className="font-medium text-amber-900">💡 Tips for Applying</h4>
                    <p className="mt-2 whitespace-pre-wrap text-amber-800 text-sm">{program.applicationTips}</p>
                  </div>
                )}

                {program.acceptanceRate && (
                  <div className="mt-4 text-sm text-gray-500">
                    <span className="font-medium">Acceptance Rate:</span> ~{(program.acceptanceRate * 100).toFixed(1)}%
                  </div>
                )}
              </InfoCard>
            )}

            {/* Technologies */}
            {(program.featuredLanguages.length > 0 || program.featuredTechnologies.length > 0 || program.featuredDomains.length > 0) && (
              <InfoCard icon="💻" title="Technologies & Domains">
                {program.featuredLanguages.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700">Programming Languages</h4>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {program.featuredLanguages.map((lang) => (
                        <span key={lang} className="rounded-lg bg-blue-100 px-3 py-1 text-sm text-blue-700">
                          {lang}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {program.featuredTechnologies.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700">Technologies</h4>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {program.featuredTechnologies.map((tech) => (
                        <span key={tech} className="rounded-lg bg-purple-100 px-3 py-1 text-sm text-purple-700">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {program.featuredDomains.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700">Domains</h4>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {program.featuredDomains.map((domain) => (
                        <span key={domain} className="rounded-lg bg-green-100 px-3 py-1 text-sm text-green-700">
                          {domain}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </InfoCard>
            )}
          </div>

          {/* Right column - Sidebar */}
          <div className="space-y-6">
            {/* Quick Info Card */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900">Quick Info</h3>
              
              <dl className="mt-4 space-y-4">
                {/* Compensation */}
                <div>
                  <dt className="text-sm text-gray-500">Compensation</dt>
                  <dd className="mt-1 font-medium text-gray-900">{formatStipend()}</dd>
                </div>
                
                {/* Duration */}
                {(program.durationWeeks || program.durationDetails) && (
                  <div>
                    <dt className="text-sm text-gray-500">Duration</dt>
                    <dd className="mt-1 font-medium text-gray-900">
                      {program.durationWeeks ? `${program.durationWeeks} weeks` : program.durationDetails}
                    </dd>
                  </div>
                )}
                
                {/* Commitment */}
                {program.commitment && (
                  <div>
                    <dt className="text-sm text-gray-500">Commitment</dt>
                    <dd className="mt-1 font-medium text-gray-900 capitalize">{program.commitment}</dd>
                  </div>
                )}
                
                {/* Location */}
                <div>
                  <dt className="text-sm text-gray-500">Location</dt>
                  <dd className="mt-1 font-medium text-gray-900">
                    {program.isRemote && 'Remote'}
                    {program.isHybrid && 'Hybrid'}
                    {program.isInPerson && (program.location || 'In-Person')}
                    {!program.isRemote && !program.isHybrid && !program.isInPerson && 'Flexible'}
                  </dd>
                </div>
                
                {/* Frequency */}
                <div>
                  <dt className="text-sm text-gray-500">Frequency</dt>
                  <dd className="mt-1 font-medium text-gray-900 capitalize">{program.frequency}</dd>
                </div>
                
                {/* Typical timing */}
                {program.typicalMonths && (
                  <div>
                    <dt className="text-sm text-gray-500">Typical Timing</dt>
                    <dd className="mt-1 font-medium text-gray-900">{program.typicalMonths}</dd>
                  </div>
                )}
                
                {/* Year started */}
                {program.yearStarted && (
                  <div>
                    <dt className="text-sm text-gray-500">Running Since</dt>
                    <dd className="mt-1 font-medium text-gray-900">{program.yearStarted}</dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Benefits Card */}
            {(program.benefits.length > 0 || program.providesMentorship || program.providesSwag || program.providesCertificate || program.providesJobOpportunities) && (
              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900">Benefits</h3>
                
                <div className="mt-4 space-y-3">
                  {program.providesMentorship && (
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">🧑‍🏫</span>
                      <span className="text-gray-700">Dedicated Mentorship</span>
                    </div>
                  )}
                  {program.providesCertificate && (
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100">📜</span>
                      <span className="text-gray-700">Certificate of Completion</span>
                    </div>
                  )}
                  {program.providesSwag && (
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pink-100">🎁</span>
                      <span className="text-gray-700">Swag & Merchandise</span>
                    </div>
                  )}
                  {program.providesJobOpportunities && (
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">💼</span>
                      <span className="text-gray-700">Job Opportunities</span>
                    </div>
                  )}
                </div>
                
                {program.benefits.length > 0 && (
                  <ul className="mt-4 space-y-2 border-t border-gray-100 pt-4">
                    {program.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                        <span className="text-green-500">✓</span>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Links Card */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900">Links & Resources</h3>
              
              <div className="mt-4 space-y-2">
                {program.website && (
                  <ExternalLink href={program.website} icon="🌐">
                    Official Website
                  </ExternalLink>
                )}
                {program.applyUrl && (
                  <ExternalLink href={program.applyUrl} icon="📝">
                    Application Portal
                  </ExternalLink>
                )}
                {program.docsUrl && (
                  <ExternalLink href={program.docsUrl} icon="📚">
                    Documentation
                  </ExternalLink>
                )}
                {program.projectsListUrl && (
                  <ExternalLink href={program.projectsListUrl} icon="📁">
                    Projects List
                  </ExternalLink>
                )}
                {program.faqUrl && (
                  <ExternalLink href={program.faqUrl} icon="❓">
                    FAQ
                  </ExternalLink>
                )}
                {program.blogUrl && (
                  <ExternalLink href={program.blogUrl} icon="📰">
                    Blog
                  </ExternalLink>
                )}
              </div>
              
              {/* Social links */}
              {(program.twitterHandle || program.discordUrl || program.slackUrl || program.youtubeUrl || program.linkedinUrl) && (
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <h4 className="text-sm font-medium text-gray-700">Social & Community</h4>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {program.twitterHandle && (
                      <a
                        href={`https://twitter.com/${program.twitterHandle}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-colors hover:bg-blue-100 hover:text-blue-500"
                        title="Twitter"
                      >
                        𝕏
                      </a>
                    )}
                    {program.discordUrl && (
                      <a
                        href={program.discordUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-colors hover:bg-indigo-100 hover:text-indigo-500"
                        title="Discord"
                      >
                        💬
                      </a>
                    )}
                    {program.slackUrl && (
                      <a
                        href={program.slackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-colors hover:bg-purple-100 hover:text-purple-500"
                        title="Slack"
                      >
                        📨
                      </a>
                    )}
                    {program.youtubeUrl && (
                      <a
                        href={program.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-colors hover:bg-red-100 hover:text-red-500"
                        title="YouTube"
                      >
                        ▶️
                      </a>
                    )}
                    {program.linkedinUrl && (
                      <a
                        href={program.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-colors hover:bg-blue-100 hover:text-blue-700"
                        title="LinkedIn"
                      >
                        in
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Organization Card */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900">Organized By</h3>
              
              <div className="mt-4 flex items-center gap-4">
                {program.organizationLogo ? (
                  <img 
                    src={program.organizationLogo} 
                    alt={program.organizationName}
                    className="h-12 w-12 rounded-lg object-contain"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
                    🏢
                  </div>
                )}
                <div>
                  <div className="font-medium text-gray-900">{program.organizationName}</div>
                  {program.organizationWebsite && (
                    <a
                      href={program.organizationWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline"
                    >
                      Visit website →
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      {program.applyUrl && program.status === 'open' && (
        <section className="border-t border-gray-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Ready to Apply?
            </h2>
            <p className="mt-2 text-gray-600">
              Don't miss your chance to be part of {program.shortName || program.name}!
            </p>
            <a
              href={program.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-xl px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl"
              style={{ backgroundColor: primaryColor }}
            >
              Apply Now
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
            {program.applicationCloseDate && (
              <p className="mt-4 text-sm text-gray-500">
                Applications close on {formatDate(program.applicationCloseDate)}
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

