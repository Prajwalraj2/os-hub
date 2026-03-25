/**
 * Public Event Detail Page
 * 
 * Shows full details for a single event.
 */

import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/header";
import { EventStatusBadge } from "@/components/events";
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
  const event = await prisma.event.findUnique({
    where: { slug, isActive: true },
  });

  return event;
}

export default async function EventDetailPage({ params }: EventDetailPageProps) {
  const { slug } = await params;
  const event = await getEvent(slug);

  if (!event) {
    notFound();
  }

  const hasLocation = event.city || event.country || event.venue;
  const hasOrganizer = event.organizerName || event.organizerUrl;
  const hasDeadlines = event.cfpDeadline || event.registrationDeadline || event.earlyBirdDeadline;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* <Header /> */}

      {/* Breadcrumb */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Back to Events
          </Link>
        </div>
      </section>

      {/* Hero */}
      <section className="bg-gradient-to-br from-amber-500 via-orange-500 to-red-500">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            {/* Logo */}
            {event.logo ? (
              <img
                src={event.logo}
                alt=""
                className="h-24 w-24 rounded-2xl bg-white p-2 object-contain shadow-lg"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/20 text-white">
                <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
              </div>
            )}

            {/* Info */}
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white sm:text-4xl">{event.name}</h1>
              {event.tagline && (
                <p className="mt-2 text-lg text-amber-100">{event.tagline}</p>
              )}

              {/* Badges */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <EventStatusBadge
                  startDate={event.startDate}
                  endDate={event.endDate}
                  className="!bg-white/20 !text-white"
                />
                {event.eventType && (
                  <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-sm font-medium text-white">
                    {getEventTypeLabel(event.eventType)}
                  </span>
                )}
                {event.format && (
                  <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-sm font-medium text-white">
                    {getFormatLabel(event.format)}
                  </span>
                )}
                {event.pricingType && (
                  <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-sm font-medium text-white capitalize">
                    {event.pricingType}
                  </span>
                )}
              </div>

              {/* CTAs */}
              <div className="mt-6 flex flex-wrap gap-3">
                {event.websiteUrl && (
                  <a
                    href={event.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-amber-600 hover:bg-amber-50 transition-colors"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                    </svg>
                    Visit Website
                  </a>
                )}
                {event.registrationUrl && (
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-white/20 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/30 transition-colors"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
                    </svg>
                    Register
                  </a>
                )}
                {event.cfpUrl && (
                  <a
                    href={event.cfpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-white/20 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/30 transition-colors"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                    </svg>
                    Submit Talk
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* About */}
              {event.description && (
                <div className="rounded-xl border border-gray-200 bg-white p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">About</h2>
                  <div className="prose prose-gray max-w-none">
                    <p className="text-gray-600 whitespace-pre-wrap">{event.description}</p>
                  </div>
                </div>
              )}

              {/* Important Dates */}
              {hasDeadlines && (
                <div className="rounded-xl border border-gray-200 bg-white p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Important Dates</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {event.cfpDeadline && (
                      <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-sm font-medium text-gray-500">CFP Deadline</p>
                        <p className="mt-1 text-lg font-semibold text-gray-900">
                          {formatEventDate(event.cfpDeadline)}
                        </p>
                        {event.cfpUrl && (
                          <a
                            href={event.cfpUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-block text-sm text-amber-600 hover:underline"
                          >
                            Submit Talk →
                          </a>
                        )}
                      </div>
                    )}
                    {event.earlyBirdDeadline && (
                      <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-sm font-medium text-gray-500">Early Bird</p>
                        <p className="mt-1 text-lg font-semibold text-gray-900">
                          {formatEventDate(event.earlyBirdDeadline)}
                        </p>
                      </div>
                    )}
                    {event.registrationDeadline && (
                      <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-sm font-medium text-gray-500">Registration</p>
                        <p className="mt-1 text-lg font-semibold text-gray-900">
                          {formatEventDate(event.registrationDeadline)}
                        </p>
                        {event.registrationUrl && (
                          <a
                            href={event.registrationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-block text-sm text-amber-600 hover:underline"
                          >
                            Register →
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Topics */}
              {event.topics && event.topics.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Topics</h2>
                  <div className="flex flex-wrap gap-2">
                    {event.topics.map((topic) => (
                      <span
                        key={topic}
                        className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-700"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Quick Info */}
              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Info</h2>
                <dl className="space-y-4">
                  {/* Dates */}
                  {(event.startDate || event.endDate) && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Dates</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {formatEventDateRange(event.startDate, event.endDate)}
                      </dd>
                    </div>
                  )}

                  {/* Location */}
                  {hasLocation && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Location</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {[event.venue, event.city, event.country].filter(Boolean).join(", ")}
                      </dd>
                    </div>
                  )}

                  {/* Virtual Platform */}
                  {event.virtualPlatform && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Virtual Platform</dt>
                      <dd className="mt-1 text-sm text-gray-900">{event.virtualPlatform}</dd>
                    </div>
                  )}

                  {/* Pricing */}
                  {(event.pricingType || event.priceRange) && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Pricing</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {event.priceRange || (event.pricingType && event.pricingType.charAt(0).toUpperCase() + event.pricingType.slice(1))}
                      </dd>
                    </div>
                  )}

                  {/* Audience */}
                  {event.audienceLevel && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Audience</dt>
                      <dd className="mt-1 text-sm text-gray-900 capitalize">{event.audienceLevel}</dd>
                    </div>
                  )}

                  {/* Timezone */}
                  {event.timezone && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Timezone</dt>
                      <dd className="mt-1 text-sm text-gray-900">{event.timezone}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Organizer */}
              {hasOrganizer && (
                <div className="rounded-xl border border-gray-200 bg-white p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Organizer</h2>
                  <div className="flex items-center gap-3">
                    {event.organizerLogo ? (
                      <img
                        src={event.organizerLogo}
                        alt=""
                        className="h-12 w-12 rounded-lg object-contain bg-gray-100 p-1"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
                        </svg>
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-900">{event.organizerName || "Unknown"}</p>
                      {event.organizerUrl && (
                        <a
                          href={event.organizerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-amber-600 hover:underline"
                        >
                          Visit website →
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-500 sm:px-6 lg:px-8">
          <p>
            Information incorrect?{" "}
            <a href="mailto:contact@oshub.dev" className="text-amber-600 hover:underline">
              Let us know
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
