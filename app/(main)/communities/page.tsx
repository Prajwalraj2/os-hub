"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ResourceDirectory,
  DirName,
  DirLink,
  DirBadge,
  DirText,
  type DirRow,
} from "@/components/shared/resource-directory";
import { Community, COMMUNITY_PLATFORMS, getPlatformLabel } from "@/lib/types/resources";

export default function CommunitiesPage() {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState("");

  const fetchCommunities = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (platform) params.set("platform", platform);
      const res = await fetch(`/api/communities?${params}`);
      const data = await res.json();
      if (data.success) setCommunities(data.data);
    } catch (error) {
      console.error("Failed to fetch communities:", error);
    } finally {
      setLoading(false);
    }
  }, [search, platform]);

  useEffect(() => {
    const t = setTimeout(fetchCommunities, 300);
    return () => clearTimeout(t);
  }, [fetchCommunities]);

  const rows: DirRow[] = communities.map((c) => ({
    id: c.id,
    cells: [
      <DirName key="n" logo={c.logo} name={c.name} />,
      <DirBadge key="p">{getPlatformLabel(c.platform)}</DirBadge>,
      <DirLink key="l" href={c.url} label="Join" />,
      <DirText key="d" text={c.description} />,
    ],
  }));

  return (
    <ResourceDirectory
      title="Communities & Groups"
      subtitle="Connect with open-source enthusiasts through forums, subreddits, Discord servers and more."
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search communities…"
      filters={
        <Select value={platform || "all"} onValueChange={(v) => setPlatform(v === "all" ? "" : v)}>
          <SelectTrigger className="w-[180px]" size="sm">
            <SelectValue placeholder="All platforms" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All platforms</SelectItem>
            {COMMUNITY_PLATFORMS.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
      loading={loading}
      columns={["Community", "Platform", "Link", "Description"]}
      rows={rows}
      emptyText="No communities found. Try adjusting your search or filter."
      count={`${communities.length} communit${communities.length !== 1 ? "ies" : "y"}`}
    />
  );
}
