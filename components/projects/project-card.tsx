"use client";

/**
 * ProjectCard Component
 * =====================
 * 
 * Displays a single project in a card format for the Explore page.
 * Shows:
 * - Project avatar and name
 * - Description
 * - Stats (stars, forks, issues)
 * - Language badge
 * - Health grade
 * - Good first issues indicator
 * - Program badges (GSoC, Hacktoberfest, etc.)
 * - Topics tags
 * - Last activity
 */

import Link from "next/link";
import {
  ProjectListItem,
  HEALTH_GRADES,
  formatNumber,
  formatRelativeTime,
  getLanguageColor,
} from "@/lib/types/project";

interface ProjectCardProps {
  project: ProjectListItem;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const healthConfig = project.healthGrade ? HEALTH_GRADES[project.healthGrade] : null;
  const languageColor = getLanguageColor(project.language);

  return (
    <Link
      href={`https://github.com/${project.fullName}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group block"
    >
      <div className="relative h-full rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:border-gray-300 hover:shadow-lg hover:-translate-y-1">
        {/* Header: Avatar + Name + Health */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* Project Avatar */}
            {project.avatarUrl ? (
              <img
                src={project.avatarUrl}
                alt={project.owner}
                className="h-10 w-10 shrink-0 rounded-lg bg-gray-100"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 text-lg font-bold text-gray-500">
                {project.owner[0]?.toUpperCase()}
              </div>
            )}

            {/* Name and Owner */}
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                {project.name}
              </h3>
              <p className="truncate text-sm text-gray-500">{project.owner}</p>
            </div>
          </div>

          {/* Health Grade Badge */}
          {healthConfig && (
            <span
              className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-bold ${healthConfig.bgColor} ${healthConfig.color}`}
              title={`Health: ${healthConfig.description}`}
            >
              {healthConfig.label}
            </span>
          )}
        </div>

        {/* Description */}
        {project.description && (
          <p className="mt-3 text-sm text-gray-600 line-clamp-2">
            {project.description}
          </p>
        )}

        {/* Stats Row */}
        <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
          {/* Stars */}
          <span className="flex items-center gap-1" title={`${project.stars.toLocaleString()} stars`}>
            <svg className="h-4 w-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="font-medium">{formatNumber(project.stars)}</span>
          </span>

          {/* Forks */}
          <span className="flex items-center gap-1" title={`${project.forks.toLocaleString()} forks`}>
            <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
            </svg>
            <span>{formatNumber(project.forks)}</span>
          </span>

          {/* Open Issues */}
          <span className="flex items-center gap-1" title={`${project.openIssues.toLocaleString()} open issues`}>
            <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{formatNumber(project.openIssues)}</span>
          </span>
        </div>

        {/* Language Badge */}
        {project.language && (
          <div className="mt-3">
            <span 
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium"
              style={{ 
                backgroundColor: `${languageColor}15`,
                color: languageColor,
              }}
            >
              <span 
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: languageColor }}
              />
              {project.language}
            </span>
          </div>
        )}

        {/* Good First Issues Badge */}
        {project.hasGoodFirstIssues && project.goodFirstIssueCount > 0 && (
          <div className="mt-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
              🎯 {project.goodFirstIssueCount} Good First Issue{project.goodFirstIssueCount > 1 ? 's' : ''}
            </span>
          </div>
        )}

        {/* Program Badges (GSoC, Hacktoberfest, etc.) */}
        {project.programProjects && project.programProjects.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.programProjects.slice(0, 3).map((pp, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
                style={{
                  backgroundColor: pp.program.primaryColor ? `${pp.program.primaryColor}20` : '#f3f4f6',
                  color: pp.program.primaryColor || '#374151',
                }}
                title={`${pp.program.name}${pp.year ? ` ${pp.year}` : ''}`}
              >
                🏆 {pp.program.shortName || pp.program.name}
                {pp.year && <span className="opacity-70">{pp.year}</span>}
              </span>
            ))}
            {project.programProjects.length > 3 && (
              <span className="text-xs text-gray-400">
                +{project.programProjects.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Topics (limit to 4) */}
        {project.topics && project.topics.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {project.topics.slice(0, 4).map((topic) => (
              <span
                key={topic}
                className="rounded bg-blue-50 px-1.5 py-0.5 text-xs text-blue-600"
              >
                {topic}
              </span>
            ))}
            {project.topics.length > 4 && (
              <span className="text-xs text-gray-400">
                +{project.topics.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Footer: Last Activity + License */}
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-400">
          <span title="Last pushed">
            Updated {formatRelativeTime(project.githubPushedAt)}
          </span>
          {project.license && (
            <span className="truncate max-w-[100px]" title={project.license}>
              {project.license}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

// Skeleton loading card
export function ProjectCardSkeleton() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-200" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
        </div>
        <div className="h-5 w-8 animate-pulse rounded bg-gray-200" />
      </div>
      <div className="mt-3 space-y-2">
        <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
      </div>
      <div className="mt-3 flex gap-4">
        <div className="h-4 w-12 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-12 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-12 animate-pulse rounded bg-gray-200" />
      </div>
      <div className="mt-3">
        <div className="h-6 w-20 animate-pulse rounded-md bg-gray-200" />
      </div>
      <div className="mt-4 flex justify-between border-t border-gray-100 pt-3">
        <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
        <div className="h-3 w-16 animate-pulse rounded bg-gray-200" />
      </div>
    </div>
  );
}

