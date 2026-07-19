"use client";

/**
 * Project Table
 *
 * Dense table view of projects (the Cards/Table toggle's table mode).
 * Columns: Project, Field, Language, Stars, Health, Good first, Programs.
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
import {
  ProjectListItem,
  HEALTH_GRADES,
  formatNumber,
  getLanguageColor,
} from "@/lib/types/project";

export function ProjectTable({ projects }: { projects: ProjectListItem[] }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Project</TableHead>
              <TableHead>Field</TableHead>
              <TableHead>Language</TableHead>
              <TableHead className="text-right">Stars</TableHead>
              <TableHead>Health</TableHead>
              <TableHead className="text-right">Good first</TableHead>
              <TableHead>Programs</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((p) => {
              const health = p.healthGrade ? HEALTH_GRADES[p.healthGrade] : null;
              const langColor = getLanguageColor(p.language);
              return (
                <TableRow key={p.id}>
                  <TableCell>
                    <Link
                      href={`https://github.com/${p.fullName}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-foreground hover:text-primary"
                    >
                      {p.name}
                    </Link>{" "}
                    <span className="text-muted-foreground">{p.owner}</span>
                  </TableCell>

                  <TableCell>
                    {p.category ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        {p.category.icon && <span>{p.category.icon}</span>}
                        {p.category.name}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>

                  <TableCell>
                    {p.language ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: langColor }}
                        />
                        {p.language}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>

                  <TableCell className="text-right tabular-nums">
                    {formatNumber(p.stars)}
                  </TableCell>

                  <TableCell>
                    {health ? (
                      <span
                        className={`rounded px-1.5 py-0.5 text-xs font-bold ${health.bgColor} ${health.color}`}
                      >
                        {health.label}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>

                  <TableCell className="text-right tabular-nums">
                    {p.goodFirstIssueCount > 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {p.goodFirstIssueCount}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>

                  <TableCell>
                    {p.programProjects.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {p.programProjects.slice(0, 2).map((pp, i) => (
                          <span
                            key={i}
                            className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground"
                          >
                            {pp.program.shortName || pp.program.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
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
