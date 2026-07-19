/**
 * Legacy tool-category route → canonical faceted browse.
 * /alternatives/[category]/[domain]/[toolCategory]
 *   → /alternatives?mainCategory=…&domain=…&toolCategory=…
 */

import { redirect } from "next/navigation";

export default async function ToolCategoryRedirect({
  params,
}: {
  params: Promise<{ category: string; domain: string; toolCategory: string }>;
}) {
  const { category, domain, toolCategory } = await params;
  redirect(
    `/alternatives?mainCategory=${encodeURIComponent(category)}&domain=${encodeURIComponent(
      domain,
    )}&toolCategory=${encodeURIComponent(toolCategory)}`,
  );
}
