/**
 * Legacy search route → canonical faceted browse.
 * /alternatives/search?q=… → /alternatives?search=…
 */

import { redirect } from "next/navigation";

export default async function SearchRedirect({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  redirect(q ? `/alternatives?search=${encodeURIComponent(q)}` : "/alternatives");
}
