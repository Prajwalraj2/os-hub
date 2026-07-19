/**
 * Legacy category route → canonical faceted browse.
 * /alternatives/[category] now redirects to /alternatives?mainCategory=…
 */

import { redirect } from "next/navigation";

export default async function CategoryRedirect({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  redirect(`/alternatives?mainCategory=${encodeURIComponent(category)}`);
}
