"use client";

/**
 * Contribution Chart — a bar chart of contributions by type (Recharts via the
 * shadcn chart primitives). Theme-aware; one colour per contribution type.
 */

import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const META: Record<string, { label: string; color: string }> = {
  pr_created: { label: "PRs Created", color: "var(--chart-1)" },
  pr_merged: { label: "PRs Merged", color: "var(--chart-2)" },
  issue_opened: { label: "Issues", color: "var(--chart-3)" },
  review: { label: "Reviews", color: "var(--chart-4)" },
};

export function ContributionChart({ byType }: { byType: Record<string, number> }) {
  const data = Object.entries(byType)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({
      key: k,
      label: META[k]?.label ?? k,
      count: v,
      fill: META[k]?.color ?? "var(--chart-5)",
    }));

  if (data.length === 0) return null;

  const config: ChartConfig = { count: { label: "Contributions" } };
  for (const d of data) config[d.key] = { label: d.label, color: d.fill };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Contribution breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-52 w-full">
          <BarChart data={data} margin={{ top: 8, left: -16, right: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
            <YAxis tickLine={false} axisLine={false} width={32} allowDecimals={false} fontSize={12} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Bar dataKey="count" radius={6}>
              {data.map((d) => (
                <Cell key={d.key} fill={d.fill} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
