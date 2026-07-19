"use client";

/**
 * Tool Category Edit/Create Form
 */

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ToolCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  displayOrder: number;
  domainId: string;
}

interface Domain {
  id: string;
  name: string;
  mainCategoryId: string;
  mainCategory: {
    id: string;
    name: string;
  };
}

interface ToolCategoryFormProps {
  toolCategory?: ToolCategory;
  domains: Domain[];
  defaultDomainId?: string;
  mode: "create" | "edit";
}

export function ToolCategoryForm({ toolCategory, domains, defaultDomainId, mode }: ToolCategoryFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: toolCategory?.name || "",
    slug: toolCategory?.slug || "",
    description: toolCategory?.description || "",
    icon: toolCategory?.icon || "",
    displayOrder: toolCategory?.displayOrder ?? 0,
    domainId: toolCategory?.domainId || defaultDomainId || "",
  });

  // Group domains by main category for better UX
  const groupedDomains = domains.reduce((acc, domain) => {
    const catId = domain.mainCategory.id;
    if (!acc[catId]) {
      acc[catId] = {
        category: domain.mainCategory,
        domains: [],
      };
    }
    acc[catId].domains.push(domain);
    return acc;
  }, {} as Record<string, { category: { id: string; name: string }; domains: Domain[] }>);

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      slug: mode === "create" ? generateSlug(name) : formData.slug,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    if (!formData.domainId) {
      setError("Please select a domain");
      setSaving(false);
      return;
    }

    try {
      const url = mode === "create"
        ? "/api/admin/alternatives/tool-categories"
        : `/api/admin/alternatives/tool-categories/${toolCategory?.id}`;

      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `Failed to ${mode} tool category`);
      }

      if (mode === "create") {
        const data = await res.json();
        router.push(`/admin/alternatives/tool-categories/${data.data.id}`);
      } else {
        setSaved(true);
        router.refresh();
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Domain */}
      <div className="space-y-2">
        <Label htmlFor="domainId">Domain *</Label>
        <Select
          value={formData.domainId}
          onValueChange={(value) => setFormData({ ...formData, domainId: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a domain" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(groupedDomains).map(({ category, domains: catDomains }) => (
              <div key={category.id}>
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
                  {category.name}
                </div>
                {catDomains.map((domain) => (
                  <SelectItem key={domain.id} value={domain.id}>
                    {domain.name}
                  </SelectItem>
                ))}
              </div>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="e.g., API Tools"
          required
        />
      </div>

      {/* Slug */}
      <div className="space-y-2">
        <Label htmlFor="slug">Slug *</Label>
        <Input
          id="slug"
          value={formData.slug}
          onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
          placeholder="e.g., api-tools"
          required
        />
        <p className="text-xs text-muted-foreground">URL-friendly identifier</p>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Brief description of this tool category"
          rows={3}
        />
      </div>

      {/* Icon */}
      <div className="space-y-2">
        <Label htmlFor="icon">Icon (Emoji)</Label>
        <div className="flex gap-2 items-center">
          <Input
            id="icon"
            value={formData.icon}
            onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
            placeholder="🔌"
            className="w-20 text-center text-2xl"
          />
          {formData.icon && (
            <span className="text-3xl">{formData.icon}</span>
          )}
        </div>
      </div>

      {/* Display Order */}
      <div className="space-y-2">
        <Label htmlFor="displayOrder">Display Order</Label>
        <Input
          id="displayOrder"
          type="number"
          value={formData.displayOrder}
          onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
          min={0}
        />
        <p className="text-xs text-muted-foreground">Lower numbers appear first</p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-200 p-3">
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Success */}
      {saved && (
        <div className="rounded-lg bg-green-500/10 border border-green-200 p-3">
          <p className="text-sm text-green-700 dark:text-green-400">Changes saved!</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          type="submit"
          disabled={saving}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          {saving ? "Saving..." : mode === "create" ? "Create Tool Category" : "Save Changes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
