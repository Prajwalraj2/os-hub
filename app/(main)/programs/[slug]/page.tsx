"use client";

/**
 * Program Detail Page  —  /programs/[slug]
 *
 * Professional, theme-aware view of a single program: hero (logo, status,
 * quick tags, Apply/Website), optional stats row, and a two-column body
 * (About / Timeline / Eligibility / Application / Tech + a sticky sidebar of
 * Quick info, Benefits, Links, Social, Organizer). Feeds the shell breadcrumb.
 */

import { useState, useEffect } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { ExternalLink, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBreadcrumb } from "@/components/layout/breadcrumb-context";
import {
  Program,
  ProgramDetailResponse,
  CATEGORY_CONFIG,
  EXPERIENCE_CONFIG,
} from "@/lib/types/program";

const STATUS: Record<string, { label: string; cls: string }> = {
  open: { label: "Applications open", cls: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  upcoming: { label: "Coming soon", cls: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
  ongoing: { label: "In progress", cls: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  closed: { label: "Closed", cls: "bg-muted text-muted-foreground" },
};

function fmtDate(d: string | null) {
  if (!d) return null;
  return new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default function ProgramDetailPage() {
  const slug = useParams().slug as string;
  const { setItems } = useBreadcrumb();
  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/programs/${slug}`)
      .then((r) => r.json())
      .then((d: ProgramDetailResponse) => {
        if (!alive) return;
        if (d.success) setProgram(d.data);
        else setError("not_found");
      })
      .catch(() => alive && setError("Failed to load program"))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!program) return;
    setItems([
      { label: "Open Source Programs", href: "/programs" },
      { label: program.shortName || program.name },
    ]);
  }, [program, setItems]);
  useEffect(() => () => setItems(null), [setItems]);

  if (error === "not_found") notFound();
  if (loading) return <DetailSkeleton />;
  if (error || !program) {
    return (
      <div className="mx-auto max-w-6xl">
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center text-sm text-destructive">
          Failed to load program.
        </div>
      </div>
    );
  }

  const status = STATUS[program.status] || STATUS.closed;
  const category = CATEGORY_CONFIG[program.category];
  const experience = program.experienceLevel ? EXPERIENCE_CONFIG[program.experienceLevel] : null;
  const primary = program.primaryColor || "#2563eb";

  const stipend = !program.isPaid
    ? "Unpaid / Volunteer"
    : program.stipendMin && program.stipendMax
      ? `${program.stipendCurrency || "USD"} ${program.stipendMin.toLocaleString()}–${program.stipendMax.toLocaleString()}`
      : program.stipendDetails || "Paid (amount varies)";

  const stats = [
    program.totalParticipantsAllTime && { icon: "👥", value: program.totalParticipantsAllTime, label: "Contributors" },
    program.organizationsCount && { icon: "🏢", value: program.organizationsCount, label: "Organizations" },
    program.projectsCount && { icon: "📁", value: program.projectsCount, label: "Projects" },
    program.countriesReached && { icon: "🌍", value: program.countriesReached, label: "Countries" },
  ].filter(Boolean) as { icon: string; value: number; label: string }[];

  const timeline = [
    program.applicationOpenDate && { icon: "📬", label: "Applications open", date: program.applicationOpenDate },
    program.applicationCloseDate && { icon: "⏰", label: "Applications close", date: program.applicationCloseDate },
    program.announcementDate && { icon: "📢", label: "Results announced", date: program.announcementDate },
    program.programStartDate && { icon: "🚀", label: "Program starts", date: program.programStartDate },
    program.programEndDate && { icon: "🏁", label: "Program ends", date: program.programEndDate },
  ].filter(Boolean) as { icon: string; label: string; date: string }[];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Hero */}
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="h-1.5" style={{ backgroundColor: primary }} />
        <div className="flex flex-col gap-6 p-6 md:flex-row md:items-start md:p-8">
          <div
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border text-3xl"
            style={{ backgroundColor: `${primary}18` }}
          >
            {program.logo ? (
              <img src={program.logo} alt={program.name} className="h-12 w-12 object-contain" />
            ) : (
              <span>{category?.icon || "🚀"}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">{program.name}</h1>
              {program.isFeatured && (
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  ⭐ Featured
                </span>
              )}
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.cls}`}>{status.label}</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">by {program.organizationName}</p>
            {program.tagline && <p className="mt-3 text-lg text-muted-foreground">{program.tagline}</p>}

            <div className="mt-4 flex flex-wrap gap-1.5">
              {category && <Tag>{category.icon} {category.label}</Tag>}
              {experience && <Tag>{experience.label}</Tag>}
              {program.isRemote && <Tag>🌍 Remote</Tag>}
              {program.isPaid && <Tag className="text-emerald-600 dark:text-emerald-400">💰 Paid</Tag>}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {program.applyUrl && program.status === "open" && (
                <Button asChild style={{ backgroundColor: primary }}>
                  <a href={program.applyUrl} target="_blank" rel="noopener noreferrer">
                    Apply now <ArrowRight className="h-4 w-4" />
                  </a>
                </Button>
              )}
              {program.website && (
                <Button asChild variant="outline">
                  <a href={program.website} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" /> Website
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats.length > 0 && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border bg-card p-4 text-center">
              <div className="text-2xl font-bold text-foreground">
                <span className="mr-1">{s.icon}</span>
                {s.value.toLocaleString()}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Body */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main */}
        <div className="space-y-6 lg:col-span-2">
          {program.description && (
            <Section title="About">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {program.description}
              </p>
            </Section>
          )}

          {timeline.length > 0 && (
            <Section title="Timeline">
              <div className="space-y-4">
                {timeline.map((t) => (
                  <div key={t.label} className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">{t.icon}</span>
                    <div>
                      <div className="text-sm font-medium text-foreground">{t.label}</div>
                      <div className="text-sm text-muted-foreground">{fmtDate(t.date)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {(program.eligibilityCriteria.length > 0 || program.additionalRequirements) && (
            <Section title="Eligibility">
              {program.eligibilityCriteria.length > 0 && (
                <ul className="space-y-2">
                  {program.eligibilityCriteria.map((c, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="mt-0.5 text-emerald-500">✓</span>
                      {c}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {program.isStudentOnly && <Tag>🎓 Students only</Tag>}
                {program.isProfessionalOnly && <Tag>💼 Professionals only</Tag>}
                {program.requiresUniversity && <Tag>🏫 University enrollment</Tag>}
                {program.minimumAge && <Tag>Min age: {program.minimumAge}+</Tag>}
              </div>
              {program.additionalRequirements && (
                <p className="mt-4 text-sm text-muted-foreground">{program.additionalRequirements}</p>
              )}
            </Section>
          )}

          {(program.applicationProcess || program.selectionProcess || program.applicationTips) && (
            <Section title="Application process">
              {program.applicationProcess && (
                <Block heading="How to apply" text={program.applicationProcess} />
              )}
              {program.selectionProcess && (
                <Block heading="Selection process" text={program.selectionProcess} />
              )}
              {program.applicationTips && (
                <div className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
                  <h4 className="text-sm font-medium text-amber-600 dark:text-amber-400">💡 Tips for applying</h4>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{program.applicationTips}</p>
                </div>
              )}
              {program.acceptanceRate && (
                <p className="mt-4 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Acceptance rate:</span> ~
                  {(program.acceptanceRate * 100).toFixed(1)}%
                </p>
              )}
            </Section>
          )}

          {(program.featuredLanguages.length > 0 ||
            program.featuredTechnologies.length > 0 ||
            program.featuredDomains.length > 0) && (
            <Section title="Technologies & domains">
              <TagGroup label="Languages" items={program.featuredLanguages} />
              <TagGroup label="Technologies" items={program.featuredTechnologies} />
              <TagGroup label="Domains" items={program.featuredDomains} />
            </Section>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-40 space-y-6">
            {/* Quick info */}
            <SideCard title="Quick info">
              <dl className="space-y-4 text-sm">
                <Fact label="Compensation" value={stipend} />
                {(program.durationWeeks || program.durationDetails) && (
                  <Fact
                    label="Duration"
                    value={program.durationWeeks ? `${program.durationWeeks} weeks` : program.durationDetails!}
                  />
                )}
                {program.commitment && <Fact label="Commitment" value={program.commitment} className="capitalize" />}
                <Fact
                  label="Location"
                  value={
                    program.isRemote
                      ? "Remote"
                      : program.isHybrid
                        ? "Hybrid"
                        : program.isInPerson
                          ? program.location || "In-person"
                          : "Flexible"
                  }
                />
                {program.frequency && <Fact label="Frequency" value={program.frequency} className="capitalize" />}
                {program.typicalMonths && <Fact label="Typical timing" value={program.typicalMonths} />}
                {program.yearStarted && <Fact label="Running since" value={String(program.yearStarted)} />}
              </dl>
            </SideCard>

            {/* Benefits */}
            {(program.benefits.length > 0 ||
              program.providesMentorship ||
              program.providesCertificate ||
              program.providesSwag ||
              program.providesJobOpportunities) && (
              <SideCard title="Benefits">
                <div className="space-y-2 text-sm text-foreground">
                  {program.providesMentorship && <Perk icon="🧑‍🏫" label="Dedicated mentorship" />}
                  {program.providesCertificate && <Perk icon="📜" label="Certificate of completion" />}
                  {program.providesSwag && <Perk icon="🎁" label="Swag & merchandise" />}
                  {program.providesJobOpportunities && <Perk icon="💼" label="Job opportunities" />}
                </div>
                {program.benefits.length > 0 && (
                  <ul className="mt-3 space-y-2 border-t pt-3 text-sm text-muted-foreground">
                    {program.benefits.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-emerald-500">✓</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </SideCard>
            )}

            {/* Links */}
            <SideCard title="Links & resources">
              <div className="space-y-1.5">
                {program.website && <LinkRow href={program.website} icon="🌐" label="Official website" />}
                {program.applyUrl && <LinkRow href={program.applyUrl} icon="📝" label="Application portal" />}
                {program.docsUrl && <LinkRow href={program.docsUrl} icon="📚" label="Documentation" />}
                {program.projectsListUrl && <LinkRow href={program.projectsListUrl} icon="📁" label="Projects list" />}
                {program.faqUrl && <LinkRow href={program.faqUrl} icon="❓" label="FAQ" />}
                {program.blogUrl && <LinkRow href={program.blogUrl} icon="📰" label="Blog" />}
              </div>
            </SideCard>

            {/* Organizer */}
            <SideCard title="Organized by">
              <div className="flex items-center gap-3">
                {program.organizationLogo ? (
                  <img src={program.organizationLogo} alt="" className="h-11 w-11 rounded-lg border object-contain" />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted">🏢</div>
                )}
                <div className="min-w-0">
                  <div className="truncate font-medium text-foreground">{program.organizationName}</div>
                  {program.organizationWebsite && (
                    <a
                      href={program.organizationWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline"
                    >
                      Visit website →
                    </a>
                  )}
                </div>
              </div>
            </SideCard>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── building blocks ────────────────────────────────────────────────────── */

function Tag({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground ${className}`}>
      {children}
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

function SideCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-6">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h2>
      {children}
    </div>
  );
}

function Block({ heading, text }: { heading: string; text: string }) {
  return (
    <div className="mb-4">
      <h4 className="text-sm font-medium text-foreground">{heading}</h4>
      <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

function TagGroup({ label, items }: { label: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mb-4 last:mb-0">
      <h4 className="text-sm font-medium text-foreground">{label}</h4>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {items.map((it) => (
          <span key={it} className="rounded-md bg-primary/10 px-2 py-0.5 text-xs text-primary">
            {it}
          </span>
        ))}
      </div>
    </div>
  );
}

function Fact({ label, value, className = "" }: { label: string; value: string; className?: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={`mt-1 font-medium text-foreground ${className}`}>{value}</dd>
    </div>
  );
}

function Perk({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-sm">{icon}</span>
      {label}
    </div>
  );
}

function LinkRow({ href, icon, label }: { href: string; icon: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent"
    >
      <span>{icon}</span>
      {label}
      <ExternalLink className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
    </a>
  );
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="rounded-xl border bg-card p-8">
        <div className="flex gap-6">
          <Skeleton className="h-20 w-20 rounded-2xl" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-72 max-w-full" />
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-16 w-full max-w-xl" />
          </div>
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  );
}
