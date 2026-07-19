/**
 * Event Detail Page  —  /events/[slug]  (server component)
 *
 * Professional, theme-aware view of a single event: hero (logo, status, type/
 * format/pricing, CTAs), and a two-column body (About / Important dates /
 * Topics + a sticky sidebar of Quick info & Organizer). Feeds the breadcrumb.
 */

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EventStatusBadge } from "@/components/events";
import { SetBreadcrumb } from "@/components/layout/set-breadcrumb";
import { Button } from "@/components/ui/button";
import {
  formatEventDate,
  formatEventDateRange,
  getFormatLabel,
  getEventTypeLabel,
} from "@/lib/types/events";

interface EventDetailPageProps {
  params: Promise<{ slug: string }>;
}

async function getEvent(slug: string) {
  return prisma.event.findUnique({ where: { slug, isActive: true } });
}

export default async function EventDetailPage({ params }: EventDetailPageProps) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  const hasLocation = event.city || event.country || event.venue;
  const hasOrganizer = event.organizerName || event.organizerUrl;
  const hasDeadlines = event.cfpDeadline || event.registrationDeadline || event.earlyBirdDeadline;

  const tag = "inline-flex items-center rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground";

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <SetBreadcrumb items={[{ label: "Open Source Events", href: "/events" }, { label: event.name }]} />

      {/* Hero */}
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="h-1.5 bg-amber-500" />
        <div className="flex flex-col gap-6 p-6 md:flex-row md:items-start md:p-8">
          {event.logo ? (
            <img src={event.logo} alt="" className="h-20 w-20 shrink-0 rounded-2xl border bg-background object-contain p-2" />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
              </svg>
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{event.name}</h1>
            {event.tagline && <p className="mt-2 text-lg text-muted-foreground">{event.tagline}</p>}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <EventStatusBadge startDate={event.startDate} endDate={event.endDate} />
              {event.eventType && <span className={tag}>{getEventTypeLabel(event.eventType)}</span>}
              {event.format && <span className={tag}>{getFormatLabel(event.format)}</span>}
              {event.pricingType && <span className={`${tag} capitalize`}>{event.pricingType}</span>}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {event.websiteUrl && (
                <Button asChild>
                  <a href={event.websiteUrl} target="_blank" rel="noopener noreferrer">Visit website</a>
                </Button>
              )}
              {event.registrationUrl && (
                <Button asChild variant="outline">
                  <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer">Register</a>
                </Button>
              )}
              {event.cfpUrl && (
                <Button asChild variant="outline">
                  <a href={event.cfpUrl} target="_blank" rel="noopener noreferrer">Submit a talk</a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {event.description && (
            <Section title="About">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{event.description}</p>
            </Section>
          )}

          {hasDeadlines && (
            <Section title="Important dates">
              <div className="grid gap-4 sm:grid-cols-3">
                {event.cfpDeadline && (
                  <DateCard label="CFP deadline" date={formatEventDate(event.cfpDeadline)} href={event.cfpUrl} cta="Submit talk" />
                )}
                {event.earlyBirdDeadline && (
                  <DateCard label="Early bird" date={formatEventDate(event.earlyBirdDeadline)} />
                )}
                {event.registrationDeadline && (
                  <DateCard label="Registration" date={formatEventDate(event.registrationDeadline)} href={event.registrationUrl} cta="Register" />
                )}
              </div>
            </Section>
          )}

          {event.topics && event.topics.length > 0 && (
            <Section title="Topics">
              <div className="flex flex-wrap gap-2">
                {event.topics.map((topic) => (
                  <span key={topic} className="rounded-md bg-amber-500/10 px-2.5 py-1 text-sm font-medium text-amber-600 dark:text-amber-400">
                    {topic}
                  </span>
                ))}
              </div>
            </Section>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-40 space-y-6">
            <SideCard title="Quick info">
              <dl className="space-y-4 text-sm">
                {(event.startDate || event.endDate) && (
                  <Fact label="Dates" value={formatEventDateRange(event.startDate, event.endDate)} />
                )}
                {hasLocation && (
                  <Fact label="Location" value={[event.venue, event.city, event.country].filter(Boolean).join(", ")} />
                )}
                {event.virtualPlatform && <Fact label="Virtual platform" value={event.virtualPlatform} />}
                {(event.priceRange || event.pricingType) && (
                  <Fact
                    label="Pricing"
                    value={
                      event.priceRange ||
                      (event.pricingType!.charAt(0).toUpperCase() + event.pricingType!.slice(1))
                    }
                  />
                )}
                {event.audienceLevel && <Fact label="Audience" value={event.audienceLevel} className="capitalize" />}
                {event.timezone && <Fact label="Timezone" value={event.timezone} />}
              </dl>
            </SideCard>

            {hasOrganizer && (
              <SideCard title="Organizer">
                <div className="flex items-center gap-3">
                  {event.organizerLogo ? (
                    <img src={event.organizerLogo} alt="" className="h-11 w-11 rounded-lg border object-contain" />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted text-muted-foreground">🏢</div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{event.organizerName || "Unknown"}</p>
                    {event.organizerUrl && (
                      <a href={event.organizerUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                        Visit website →
                      </a>
                    )}
                  </div>
                </div>
              </SideCard>
            )}
          </div>
        </div>
      </div>
    </div>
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

function DateCard({ label, date, href, cta }: { label: string; date: string; href?: string | null; cta?: string }) {
  return (
    <div className="rounded-lg border bg-muted/40 p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-base font-semibold text-foreground">{date}</p>
      {href && cta && (
        <a href={href} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-amber-600 hover:underline dark:text-amber-400">
          {cta} →
        </a>
      )}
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
