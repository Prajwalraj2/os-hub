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
import { Blog, BLOG_TYPES, getBlogTypeLabel } from "@/lib/types/resources";

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (type) params.set("type", type);
      const res = await fetch(`/api/blogs?${params}`);
      const data = await res.json();
      if (data.success) setBlogs(data.data);
    } catch (error) {
      console.error("Failed to fetch blogs:", error);
    } finally {
      setLoading(false);
    }
  }, [search, type]);

  useEffect(() => {
    const t = setTimeout(fetchBlogs, 300);
    return () => clearTimeout(t);
  }, [fetchBlogs]);

  const rows: DirRow[] = blogs.map((b) => ({
    id: b.id,
    cells: [
      <DirName key="n" logo={b.logo} name={b.name} />,
      <DirBadge key="t">{getBlogTypeLabel(b.type)}</DirBadge>,
      <DirLink key="l" href={b.url} label="Visit" />,
      <DirText key="d" text={b.description} />,
    ],
  }));

  return (
    <ResourceDirectory
      title="Open Source Learnings"
      subtitle="Stay updated with the latest open-source news, trends and articles from top publications."
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search blogs & news…"
      filters={
        <Select value={type || "all"} onValueChange={(v) => setType(v === "all" ? "" : v)}>
          <SelectTrigger className="w-[180px]" size="sm">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {BLOG_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
      loading={loading}
      columns={["Name", "Type", "Link", "Description"]}
      rows={rows}
      emptyText="No blogs found. Try adjusting your search or filter."
      count={`${blogs.length} blog${blogs.length !== 1 ? "s" : ""} & news site${blogs.length !== 1 ? "s" : ""}`}
    />
  );
}
