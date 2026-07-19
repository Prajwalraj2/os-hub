"use client";

/**
 * Alternative Table
 *
 * Dense table view of alternatives (the Cards/Table toggle's table mode).
 * Columns: Alternative, Replaces, Category, License, Pricing, Stars.
 */

import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatStars, PRICING_MODEL_CONFIG } from "@/lib/types/alternatives";

type Row = {
  id: string;
  slug: string;
  name: string;
  license?: string | null;
  pricingModel?: string | null;
  stars?: number | null;
  replaces?: { slug: string; name: string }[];
  domain?: { slug: string; name: string } | null;
  toolCategory?: { slug: string; name: string } | null;
};

export function AlternativeTable({ alternatives }: { alternatives: Row[] }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Alternative</TableHead>
              <TableHead>Replaces</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>License</TableHead>
              <TableHead>Pricing</TableHead>
              <TableHead className="text-right">Stars</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {alternatives.map((a) => {
              const pricing = a.pricingModel
                ? PRICING_MODEL_CONFIG[a.pricingModel as keyof typeof PRICING_MODEL_CONFIG]
                : null;
              return (
                <TableRow key={a.id}>
                  <TableCell>
                    <Link
                      href={`/alternatives/tool/${a.slug}`}
                      className="font-medium text-foreground hover:text-primary"
                    >
                      {a.name}
                    </Link>
                  </TableCell>

                  <TableCell>
                    {a.replaces && a.replaces.length > 0 ? (
                      <span className="text-muted-foreground">
                        {a.replaces.slice(0, 2).map((r) => r.name).join(", ")}
                        {a.replaces.length > 2 && ` +${a.replaces.length - 2}`}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>

                  <TableCell>
                    <span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                      {a.toolCategory?.name || a.domain?.name || "—"}
                    </span>
                  </TableCell>

                  <TableCell>
                    {a.license ? a.license : <span className="text-muted-foreground">—</span>}
                  </TableCell>

                  <TableCell>
                    {pricing ? (
                      <span className="inline-flex items-center gap-1 text-sm">
                        {pricing.icon} {pricing.label}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>

                  <TableCell className="text-right tabular-nums">
                    {a.stars != null ? formatStars(a.stars) : <span className="text-muted-foreground">—</span>}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
