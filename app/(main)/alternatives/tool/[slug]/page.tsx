"use client";

/**
 * Alternative Detail Page  —  /alternatives/tool/[slug]
 *
 * A professional product page for a single open-source alternative:
 * hero (logo, name, "replaces", key stats, actions), a two-column body
 * (overview / screenshots / what-it-replaces / contribute + a sticky facts
 * sidebar), and similar alternatives. Fully theme-aware.
 */

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Star,
  GitFork,
  Scale,
  ExternalLink,
  Github,
  BookOpen,
  Play,
  BadgeCheck,
  Sparkles,
  Target,
  ArrowRight,
} from "lucide-react";
import { AlternativeCard } from "@/components/alternatives";
import { Button } from "@/components/ui/button";
import { useBreadcrumb } from "@/components/layout/breadcrumb-context";
import {
  SETUP_DIFFICULTY_CONFIG,
  MATURITY_LEVEL_CONFIG,
  PRICING_MODEL_CONFIG,
  formatStars,
} from "@/lib/types/alternatives";
import { cn } from "@/lib/utils";

interface AlternativeDetail {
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
  lastUpdated: string | null;
  isFeatured: boolean;
  isVerified: boolean;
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
  domain: {
    id: string;
    slug: string;
    name: string;
    mainCategory: { id: string; slug: string; name: string };
  };
  toolCategory: { id: string; slug: string; name: string } | null;
  project: {
    id: string;
    fullName: string;
    stars: number;
    forks: number;
    healthGrade: string | null;
    goodFirstIssueCount: number;
  } | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  relatedAlternatives: any[];
}

const PLATFORM_ICONS: Record<string, string> = {
  Web: "🌐",
  Desktop: "💻",
  Mobile: "📱",
  "Self-hosted": "🏠",
  Cloud: "☁️",
  CLI: "⌨️",
  "Browser Extension": "🧩",
};

export default function AlternativeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { setItems } = useBreadcrumb();
  const [alt, setAlt] = useState<AlternativeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    fetch(`/api/alternatives/${slug}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data.success) {
          if (alive) setError(res.status === 404 ? "not_found" : data.error || "Failed to load");
          return;
        }
        if (alive) setAlt(data.data);
      })
      .catch(() => alive && setError("Failed to load alternative."))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [slug]);

  // Feed the header breadcrumb the real path.
  useEffect(() => {
    if (!alt) return;
    setItems([
      { label: "Open Source Alternatives", href: "/alternatives" },
      {
        label: alt.domain.mainCategory.name,
        href: `/alternatives?mainCategory=${alt.domain.mainCategory.slug}`,
      },
      {
        label: alt.domain.name,
        href: `/alternatives?mainCategory=${alt.domain.mainCategory.slug}&domain=${alt.domain.slug}`,
      },
      { label: alt.name },
    ]);
  }, [alt, setItems]);
  useEffect(() => () => setItems(null), [setItems]);

  if (error === "not_found") notFound();

  if (loading) return <DetailSkeleton />;

  if (error) {
    return (
      <div className="mx-auto max-w-6xl">
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center text-sm text-destructive">
          {error}
          <button onClick={() => window.location.reload()} className="ml-2 underline hover:no-underline">
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!alt) return null;

  const setupConfig = alt.setupDifficulty
    ? SETUP_DIFFICULTY_CONFIG[alt.setupDifficulty as keyof typeof SETUP_DIFFICULTY_CONFIG]
    : null;
  const maturityConfig = alt.maturityLevel
    ? MATURITY_LEVEL_CONFIG[alt.maturityLevel as keyof typeof MATURITY_LEVEL_CONFIG]
    : null;
  const pricingConfig = alt.pricingModel
    ? PRICING_MODEL_CONFIG[alt.pricingModel as keyof typeof PRICING_MODEL_CONFIG]
    : null;

  const category = alt.toolCategory?.name || alt.domain.name;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <div className="rounded-xl border bg-card p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          {/* Logo */}
          {alt.logo ? (
            <img
              src={alt.logo}
              alt={alt.name}
              className="h-20 w-20 shrink-0 rounded-2xl border bg-background object-contain p-2"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-3xl font-bold text-primary">
              {alt.name[0]}
            </div>
          )}

          <div className="min-w-0 flex-1">
            {/* Name + badges */}
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">{alt.name}</h1>
              {alt.isVerified && (
                <span className="inline-flex items-center gap-1 text-sky-500" title="Verified">
                  <BadgeCheck className="h-5 w-5" />
                </span>
              )}
              {alt.isFeatured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <Sparkles className="h-3.5 w-3.5" /> Featured
                </span>
              )}
              <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {category}
              </span>
            </div>

            {alt.tagline && <p className="mt-2 text-lg text-muted-foreground">{alt.tagline}</p>}

            {/* Replaces */}
            {alt.replaces.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">Replaces</span>
                {alt.replaces.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/alternatives/replaces/${tool.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-accent"
                  >
                    {tool.logo && <img src={tool.logo} alt="" className="h-4 w-4 rounded" />}
                    {tool.name}
                    {tool.matchScore != null && (
                      <span className="text-xs text-muted-foreground">{tool.matchScore}%</span>
                    )}
                  </Link>
                ))}
              </div>
            )}

            {/* Stat pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {alt.stars != null && (
                <StatPill icon={<Star className="h-4 w-4 text-amber-400" />} label={`${formatStars(alt.stars)} stars`} />
              )}
              {alt.forks != null && (
                <StatPill icon={<GitFork className="h-4 w-4" />} label={`${formatStars(alt.forks)} forks`} />
              )}
              {alt.license && <StatPill icon={<Scale className="h-4 w-4" />} label={alt.license} />}
              {pricingConfig && (
                <StatPill icon={<span>{pricingConfig.icon}</span>} label={pricingConfig.label} />
              )}
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-wrap gap-2">
              {alt.website && (
                <Button asChild>
                  <a href={alt.website} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" /> Visit website
                  </a>
                </Button>
              )}
              {alt.githubUrl && (
                <Button asChild variant="outline">
                  <a href={alt.githubUrl} target="_blank" rel="noopener noreferrer">
                    <Github className="h-4 w-4" /> GitHub
                  </a>
                </Button>
              )}
              {alt.docsUrl && (
                <Button asChild variant="outline">
                  <a href={alt.docsUrl} target="_blank" rel="noopener noreferrer">
                    <BookOpen className="h-4 w-4" /> Docs
                  </a>
                </Button>
              )}
              {alt.demoUrl && (
                <Button asChild variant="outline">
                  <a href={alt.demoUrl} target="_blank" rel="noopener noreferrer">
                    <Play className="h-4 w-4" /> Live demo
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Body ─────────────────────────────────────────────────────────── */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main */}
        <div className="space-y-8 lg:col-span-2">
          {/* Overview */}
          {alt.description && (
            <Section title="Overview">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {alt.description}
              </p>
            </Section>
          )}

          {/* Screenshots */}
          {alt.screenshots.length > 0 && (
            <Section title="Screenshots">
              <div className="flex snap-x gap-4 overflow-x-auto pb-2">
                {alt.screenshots.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`${alt.name} screenshot ${i + 1}`}
                    className="h-56 shrink-0 snap-start rounded-lg border object-cover"
                  />
                ))}
              </div>
            </Section>
          )}

          {/* What it replaces (detailed) */}
          {alt.replaces.length > 0 && (
            <Section title={`Why it replaces ${alt.replaces.length === 1 ? alt.replaces[0].name : "these tools"}`}>
              <div className="space-y-3">
                {alt.replaces.map((tool) => (
                  <div key={tool.slug} className="flex items-start gap-3 rounded-lg border p-4">
                    {tool.logo ? (
                      <img src={tool.logo} alt="" className="h-10 w-10 rounded-lg border bg-background object-contain p-1" />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted font-semibold text-muted-foreground">
                        {tool.name[0]}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-foreground">
                          {tool.name}
                          {tool.company && (
                            <span className="ml-2 text-xs font-normal text-muted-foreground">{tool.company}</span>
                          )}
                        </p>
                        {tool.matchScore != null && (
                          <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            {tool.matchScore}% match
                          </span>
                        )}
                      </div>
                      {tool.notes && <p className="mt-1 text-sm text-muted-foreground">{tool.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Contribute */}
          {alt.project && alt.project.goodFirstIssueCount > 0 && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-semibold text-foreground">Contribute to {alt.name}</h2>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                This project has{" "}
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {alt.project.goodFirstIssueCount} good first issues
                </span>{" "}
                waiting for contributors.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {alt.githubUrl && (
                  <Button asChild size="sm">
                    <a
                      href={`${alt.githubUrl}/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View good first issues <ArrowRight className="h-4 w-4" />
                    </a>
                  </Button>
                )}
                <Button asChild size="sm" variant="outline">
                  <Link href={`/explore?search=${encodeURIComponent(alt.project.fullName)}`}>
                    Open in Explorer
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-40 space-y-6">
            <div className="rounded-xl border bg-card p-6">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Quick facts
              </h2>
              <dl className="space-y-4 text-sm">
                <Fact label="Category" value={category} />
                {alt.platforms.length > 0 && (
                  <FactChips
                    label="Platforms"
                    items={alt.platforms.map((p) => `${PLATFORM_ICONS[p] || "📦"} ${p}`)}
                  />
                )}
                {alt.languages.length > 0 && <FactChips label="Languages" items={alt.languages} />}
                {setupConfig && (
                  <div>
                    <dt className="text-muted-foreground">Setup difficulty</dt>
                    <dd className={cn("mt-1 inline-flex rounded-md bg-muted px-2 py-0.5 text-xs font-medium", setupConfig.color)}>
                      {setupConfig.label}
                    </dd>
                  </div>
                )}
                {maturityConfig && (
                  <div>
                    <dt className="text-muted-foreground">Maturity</dt>
                    <dd className={cn("mt-1 inline-flex rounded-md bg-muted px-2 py-0.5 text-xs font-medium", maturityConfig.color)}>
                      {maturityConfig.label}
                    </dd>
                  </div>
                )}
                {pricingConfig && (
                  <div>
                    <dt className="text-muted-foreground">Pricing</dt>
                    <dd className={cn("mt-1 inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium", pricingConfig.color)}>
                      {pricingConfig.icon} {pricingConfig.label}
                    </dd>
                  </div>
                )}
                {alt.deploymentOptions.length > 0 && (
                  <FactChips label="Deployment" items={alt.deploymentOptions} />
                )}
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* ── Similar ──────────────────────────────────────────────────────── */}
      {alt.relatedAlternatives.length > 0 && (
        <div>
          <h2 className="mb-5 text-xl font-bold tracking-tight text-foreground">Similar alternatives</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {alt.relatedAlternatives.slice(0, 4).map((a) => (
              <AlternativeCard key={a.id} alternative={a} variant="compact" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── small building blocks ──────────────────────────────────────────────── */

function StatPill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1 text-sm text-foreground">
      {icon}
      {label}
    </span>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-6">
      <h2 className="mb-4 text-lg font-semibold text-foreground">{title}</h2>
      {children}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-medium text-foreground">{value}</dd>
    </div>
  );
}

function FactChips({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-1 flex flex-wrap gap-1.5">
        {items.map((it) => (
          <span key={it} className="rounded-md bg-muted px-2 py-0.5 text-xs text-foreground">
            {it}
          </span>
        ))}
      </dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="rounded-xl border bg-card p-8">
        <div className="flex flex-col gap-6 md:flex-row">
          <div className="h-20 w-20 animate-pulse rounded-2xl bg-muted" />
          <div className="flex-1 space-y-3">
            <div className="h-8 w-64 animate-pulse rounded bg-muted" />
            <div className="h-5 w-96 max-w-full animate-pulse rounded bg-muted" />
            <div className="flex gap-2">
              <div className="h-8 w-24 animate-pulse rounded bg-muted" />
              <div className="h-8 w-24 animate-pulse rounded bg-muted" />
            </div>
            <div className="flex gap-2 pt-2">
              <div className="h-9 w-32 animate-pulse rounded bg-muted" />
              <div className="h-9 w-24 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <div className="h-40 animate-pulse rounded-xl border bg-card" />
          <div className="h-40 animate-pulse rounded-xl border bg-card" />
        </div>
        <div className="h-64 animate-pulse rounded-xl border bg-card" />
      </div>
    </div>
  );
}
