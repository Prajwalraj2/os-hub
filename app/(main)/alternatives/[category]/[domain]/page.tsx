/**
 * Legacy domain route → canonical faceted browse.
 * /alternatives/[category]/[domain] → /alternatives?mainCategory=…&domain=…
 */

import { redirect } from "next/navigation";

export default async function DomainRedirect({
  params,
}: {
  params: Promise<{ category: string; domain: string }>;
}) {
  const { category, domain } = await params;
  redirect(
    `/alternatives?mainCategory=${encodeURIComponent(category)}&domain=${encodeURIComponent(domain)}`,
  );
}
