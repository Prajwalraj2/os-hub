"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ResourceDirectory,
  DirName,
  DirLink,
  DirText,
  type DirRow,
} from "@/components/shared/resource-directory";
import { CompanyPortal } from "@/lib/types/resources";

export default function CompanyPortalsPage() {
  const [portals, setPortals] = useState<CompanyPortal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchPortals = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      const res = await fetch(`/api/company-portals?${params}`);
      const data = await res.json();
      if (data.success) setPortals(data.data);
    } catch (error) {
      console.error("Failed to fetch company portals:", error);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchPortals, 300);
    return () => clearTimeout(t);
  }, [fetchPortals]);

  const rows: DirRow[] = portals.map((p) => ({
    id: p.id,
    cells: [
      <DirName key="n" logo={p.logo} name={p.name} subtitle={p.description} />,
      <DirLink key="l" href={p.portalUrl} label="Visit portal" />,
      <DirText key="np" text={p.notableProjects} />,
    ],
  }));

  return (
    <ResourceDirectory
      title="Company OS Portals"
      subtitle="Discover open-source initiatives and projects from leading tech companies around the world."
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search companies…"
      loading={loading}
      columns={["Company", "OS Portal", "Notable Projects"]}
      rows={rows}
      emptyText="No portals found. Try adjusting your search."
      count={`${portals.length} company portal${portals.length !== 1 ? "s" : ""}`}
    />
  );
}
