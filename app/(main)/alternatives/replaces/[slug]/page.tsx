"use client";

/**
 * Proprietary Tool → Alternatives  —  /alternatives/replaces/[slug]
 *
 * "Open source alternatives to {Tool}" — a professional, theme-aware listing of
 * every OSS alternative that replaces a given proprietary tool, ranked by match
 * score. Reached from the "Replaces X" chips across the section.
 */

import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, notFound } from "next/navigation";
import { ExternalLink, Github } from "lucide-react";
import { AlternativeCard, AlternativeCardSkeleton } from "@/components/alternatives";
import { Button } from "@/components/ui/button";
import { useBreadcrumb } from "@/components/layout/breadcrumb-context";

interface ProprietaryToolData {
  id: string;
  slug: string;
  name: string;
  company: string | null;
  logo: string | null;
  website: string | null;
  description: string | null;
  totalAlternatives: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  alternatives: (any & { matchScore: number | null })[];
  pagination: { page: number; limit: number; total: number; totalPages: number; hasMore: boolean };
}

export default function ProprietaryToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setItems } = useBreadcrumb();

  const [data, setData] = useState<ProprietaryToolData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const currentPage = parseInt(searchParams.get("page") || "1");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/alternatives/proprietary/${slug}?page=${currentPage}&limit=12`,
      );
      const body = await res.json();
      if (!res.ok || !body.success) {
        setError(res.status === 404 ? "not_found" : body.error || "Failed to load");
        return;
      }
      setData(body.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [slug, currentPage]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!data) return;
    setItems([
      { label: "Open Source Alternatives", href: "/alternatives" },
      { label: `${data.name} alternatives` },
    ]);
  }, [data, setItems]);
  useEffect(() => () => setItems(null), [setItems]);

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`/alternatives/replaces/${slug}?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (error === "not_found") notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Hero */}
      {loading ? (
        <div className="flex items-center gap-6 rounded-xl border bg-card p-6">
          <div className="h-16 w-16 animate-pulse rounded-2xl bg-muted" />
          <div className="space-y-3">
            <div className="h-8 w-80 max-w-full animate-pulse rounded bg-muted" />
            <div className="h-5 w-64 animate-pulse rounded bg-muted" />
          </div>
        </div>
      ) : data ? (
        <div className="rounded-xl border bg-card p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {data.logo ? (
              <img
                src={data.logo}
                alt={data.name}
                className="h-16 w-16 shrink-0 rounded-2xl border bg-background object-contain p-2"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-muted text-2xl font-bold text-muted-foreground">
                {data.name[0]}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Open source alternatives to {data.name}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {data.company && <>by {data.company} · </>}
                <span className="font-medium text-foreground">{data.totalAlternatives}</span>{" "}
                open-source {data.totalAlternatives === 1 ? "alternative" : "alternatives"}
              </p>
              {data.description && (
                <p className="mt-3 max-w-2xl text-sm text-muted-foreground">{data.description}</p>
              )}
              {data.website && (
                <Button asChild variant="outline" size="sm" className="mt-4">
                  <a href={data.website} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" /> Visit {data.name}
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Error */}
      {error && error !== "not_found" && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-center text-sm text-destructive">
          {error}
          <button onClick={fetchData} className="ml-2 underline hover:no-underline">
            Try again
          </button>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <AlternativeCardSkeleton key={i} />
          ))}
        </div>
      ) : data && data.alternatives.length > 0 ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.alternatives.map((alt) => (
              <div key={alt.id} className="relative">
                {alt.matchScore != null && alt.matchScore > 0 && (
                  <span className="absolute -right-2 -top-2 z-10 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow-sm">
                    {alt.matchScore}% match
                  </span>
                )}
                <AlternativeCard alternative={alt} />
              </div>
            ))}
          </div>

          {/* Pagination */}
          {data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button variant="outline" size="sm" onClick={() => goToPage(currentPage - 1)} disabled={currentPage <= 1}>
                ← Previous
              </Button>
              <span className="px-2 text-sm text-muted-foreground">
                Page {currentPage} of {data.pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(currentPage + 1)}
                disabled={!data.pagination.hasMore}
              >
                Next →
              </Button>
            </div>
          )}
        </>
      ) : (
        !loading && (
          <div className="rounded-xl border bg-card py-16 text-center">
            <div className="text-5xl">🔍</div>
            <h3 className="mt-4 text-lg font-semibold text-foreground">No alternatives yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              We don&apos;t have open-source alternatives for this tool yet.
            </p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/alternatives">Browse all alternatives</Link>
            </Button>
          </div>
        )
      )}

      {/* Suggest CTA */}
      {!loading && data && (
        <div className="rounded-xl border bg-muted/40 p-6 text-center">
          <h2 className="text-base font-semibold text-foreground">
            Know another alternative to {data.name}?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Help the community by suggesting open-source alternatives.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-4">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer">
              <Github className="h-4 w-4" /> Suggest an alternative
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
