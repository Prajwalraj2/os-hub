"use client";

/**
 * Alternative Edit/Create Form
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Alternative {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  logo: string | null;
  website: string | null;
  githubUrl: string | null;
  license: string | null;
  pricingModel: string | null;
  platforms: string[];
  languages: string[];
  stars: number | null;
  forks: number | null;
  setupDifficulty: string | null;
  maturityLevel: string | null;
  isFeatured: boolean;
  domainId: string;
  toolCategoryId: string | null;
  projectId: string | null;
  replaces: { proprietary: { id: string } }[];
}

interface ToolCategory {
  id: string;
  name: string;
  domain: {
    id: string;
    name: string;
    mainCategory: {
      id: string;
      name: string;
    };
  };
}

interface Domain {
  id: string;
  name: string;
  mainCategory: {
    id: string;
    name: string;
  };
}

interface ProprietaryTool {
  id: string;
  name: string;
}

interface Project {
  id: string;
  fullName: string;
}

interface AlternativeFormProps {
  alternative?: Alternative;
  toolCategories: ToolCategory[];
  domains: Domain[];
  proprietaryTools: ProprietaryTool[];
  projects: Project[];
  defaultToolCategoryId?: string;
  defaultDomainId?: string;
  mode: "create" | "edit";
}

const PLATFORMS = ["Web", "Windows", "macOS", "Linux", "iOS", "Android", "Docker", "Self-hosted"];
const LICENSES = ["MIT", "Apache-2.0", "GPL-3.0", "BSD-3-Clause", "AGPL-3.0", "MPL-2.0", "ISC", "Unlicense"];
const PRICING_MODELS = ["free", "freemium", "open-core", "paid-support", "donation"];
const SETUP_DIFFICULTIES = ["easy", "medium", "hard"];
const MATURITY_LEVELS = ["alpha", "beta", "stable", "mature"];

export function AlternativeForm({ 
  alternative, 
  toolCategories, 
  domains,
  proprietaryTools,
  projects,
  defaultToolCategoryId,
  defaultDomainId, 
  mode 
}: AlternativeFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: alternative?.name || "",
    slug: alternative?.slug || "",
    tagline: alternative?.tagline || "",
    description: alternative?.description || "",
    logo: alternative?.logo || "",
    website: alternative?.website || "",
    githubUrl: alternative?.githubUrl || "",
    license: alternative?.license || "",
    pricingModel: alternative?.pricingModel || "",
    platforms: alternative?.platforms || [],
    languages: alternative?.languages?.join(", ") || "",
    stars: alternative?.stars || 0,
    forks: alternative?.forks || 0,
    setupDifficulty: alternative?.setupDifficulty || "",
    maturityLevel: alternative?.maturityLevel || "",
    isFeatured: alternative?.isFeatured || false,
    domainId: alternative?.domainId || defaultDomainId || "",
    toolCategoryId: alternative?.toolCategoryId || defaultToolCategoryId || "",
    projectId: alternative?.projectId || "",
    replacesIds: alternative?.replaces?.map(r => r.proprietary.id) || [],
  });

  // Group tool categories by domain
  const groupedCategories = toolCategories.reduce((acc, tc) => {
    const domainId = tc.domain.id;
    if (!acc[domainId]) {
      acc[domainId] = {
        domain: tc.domain,
        toolCategories: [],
      };
    }
    acc[domainId].toolCategories.push(tc);
    return acc;
  }, {} as Record<string, { domain: ToolCategory["domain"]; toolCategories: ToolCategory[] }>);

  // Group domains by main category
  const groupedDomains = domains.reduce((acc, d) => {
    const catId = d.mainCategory.id;
    if (!acc[catId]) {
      acc[catId] = {
        category: d.mainCategory,
        domains: [],
      };
    }
    acc[catId].domains.push(d);
    return acc;
  }, {} as Record<string, { category: Domain["mainCategory"]; domains: Domain[] }>);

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

  const togglePlatform = (platform: string) => {
    const newPlatforms = formData.platforms.includes(platform)
      ? formData.platforms.filter(p => p !== platform)
      : [...formData.platforms, platform];
    setFormData({ ...formData, platforms: newPlatforms });
  };

  const toggleReplaces = (toolId: string) => {
    const newReplaces = formData.replacesIds.includes(toolId)
      ? formData.replacesIds.filter(id => id !== toolId)
      : [...formData.replacesIds, toolId];
    setFormData({ ...formData, replacesIds: newReplaces });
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
      const payload = {
        ...formData,
        languages: formData.languages.split(",").map(l => l.trim()).filter(Boolean),
        projectId: formData.projectId || null,
        toolCategoryId: formData.toolCategoryId || null,
      };

      const url = mode === "create"
        ? "/api/admin/alternatives/items"
        : `/api/admin/alternatives/items/${alternative?.id}`;

      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `Failed to ${mode} alternative`);
      }

      if (mode === "create") {
        const data = await res.json();
        router.push(`/admin/alternatives/items/${data.data.id}`);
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
      {/* Domain (Required) */}
      <div className="space-y-2">
        <Label htmlFor="domainId">Domain *</Label>
        <Select
          value={formData.domainId}
          onValueChange={(value) => setFormData({ ...formData, domainId: value, toolCategoryId: "" })}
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

      {/* Tool Category (Optional) */}
      <div className="space-y-2">
        <Label htmlFor="toolCategoryId">Tool Category (Optional)</Label>
        <Select
          value={formData.toolCategoryId || "none"}
          onValueChange={(value) => setFormData({ ...formData, toolCategoryId: value === "none" ? "" : value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a tool category (optional)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            {Object.values(groupedCategories).map(({ domain, toolCategories: domainTCs }) => (
              <div key={domain.id}>
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
                  {domain.mainCategory.name} → {domain.name}
                </div>
                {domainTCs.map((tc) => (
                  <SelectItem key={tc.id} value={tc.id}>
                    {tc.name}
                  </SelectItem>
                ))}
              </div>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Basic Info */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="e.g., Hoppscotch"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug">Slug *</Label>
          <Input
            id="slug"
            value={formData.slug}
            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            placeholder="e.g., hoppscotch"
            required
          />
        </div>
      </div>

      {/* Tagline */}
      <div className="space-y-2">
        <Label htmlFor="tagline">Tagline</Label>
        <Input
          id="tagline"
          value={formData.tagline}
          onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
          placeholder="A short catchy description"
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Detailed description of the alternative"
          rows={4}
        />
      </div>

      {/* URLs */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="website">Website URL</Label>
          <Input
            id="website"
            type="url"
            value={formData.website}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            placeholder="https://example.com"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="githubUrl">GitHub URL</Label>
          <Input
            id="githubUrl"
            type="url"
            value={formData.githubUrl}
            onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
            placeholder="https://github.com/owner/repo"
          />
        </div>
      </div>

      {/* Logo URL */}
      <div className="space-y-2">
        <Label htmlFor="logo">Logo URL</Label>
        <Input
          id="logo"
          type="url"
          value={formData.logo}
          onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
          placeholder="https://example.com/logo.png"
        />
        {formData.logo && (
          <img
            src={formData.logo}
            alt="Logo preview"
            className="h-12 w-12 rounded-lg object-contain bg-muted p-1 mt-2"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        )}
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="stars">GitHub Stars</Label>
          <Input
            id="stars"
            type="number"
            value={formData.stars}
            onChange={(e) => setFormData({ ...formData, stars: parseInt(e.target.value) || 0 })}
            min={0}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="forks">GitHub Forks</Label>
          <Input
            id="forks"
            type="number"
            value={formData.forks}
            onChange={(e) => setFormData({ ...formData, forks: parseInt(e.target.value) || 0 })}
            min={0}
          />
        </div>
      </div>

      {/* License & Pricing */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="license">License</Label>
          <Select
            value={formData.license}
            onValueChange={(value) => setFormData({ ...formData, license: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select license" />
            </SelectTrigger>
            <SelectContent>
              {LICENSES.map((license) => (
                <SelectItem key={license} value={license}>
                  {license}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="pricingModel">Pricing Model</Label>
          <Select
            value={formData.pricingModel}
            onValueChange={(value) => setFormData({ ...formData, pricingModel: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select pricing" />
            </SelectTrigger>
            <SelectContent>
              {PRICING_MODELS.map((model) => (
                <SelectItem key={model} value={model}>
                  {model.charAt(0).toUpperCase() + model.slice(1).replace("-", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Setup & Maturity */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="setupDifficulty">Setup Difficulty</Label>
          <Select
            value={formData.setupDifficulty}
            onValueChange={(value) => setFormData({ ...formData, setupDifficulty: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select difficulty" />
            </SelectTrigger>
            <SelectContent>
              {SETUP_DIFFICULTIES.map((diff) => (
                <SelectItem key={diff} value={diff}>
                  {diff.charAt(0).toUpperCase() + diff.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="maturityLevel">Maturity Level</Label>
          <Select
            value={formData.maturityLevel}
            onValueChange={(value) => setFormData({ ...formData, maturityLevel: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select maturity" />
            </SelectTrigger>
            <SelectContent>
              {MATURITY_LEVELS.map((level) => (
                <SelectItem key={level} value={level}>
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Platforms */}
      <div className="space-y-2">
        <Label>Platforms</Label>
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((platform) => (
            <button
              key={platform}
              type="button"
              onClick={() => togglePlatform(platform)}
              className={`rounded-full px-3 py-1 text-sm transition-colors ${
                formData.platforms.includes(platform)
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-300"
                  : "bg-muted text-muted-foreground border hover:bg-muted"
              }`}
            >
              {platform}
            </button>
          ))}
        </div>
      </div>

      {/* Languages */}
      <div className="space-y-2">
        <Label htmlFor="languages">Programming Languages</Label>
        <Input
          id="languages"
          value={formData.languages}
          onChange={(e) => setFormData({ ...formData, languages: e.target.value })}
          placeholder="TypeScript, JavaScript, Go (comma-separated)"
        />
      </div>

      {/* Replaces (Proprietary Tools) */}
      {proprietaryTools.length > 0 && (
        <div className="space-y-2">
          <Label>Replaces (Proprietary Tools)</Label>
          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 border rounded-lg">
            {proprietaryTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => toggleReplaces(tool.id)}
                className={`rounded-full px-3 py-1 text-sm transition-colors ${
                  formData.replacesIds.includes(tool.id)
                    ? "bg-red-500/10 text-red-700 dark:text-red-400 border border-red-300"
                    : "bg-muted text-muted-foreground border hover:bg-muted"
                }`}
              >
                {tool.name}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Select proprietary tools this alternative can replace</p>
        </div>
      )}

      {/* Link to Project */}
      <div className="space-y-2">
        <Label htmlFor="projectId">Link to OS Hub Project (Optional)</Label>
        <Select
          value={formData.projectId || "none"}
          onValueChange={(value) => setFormData({ ...formData, projectId: value === "none" ? "" : value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a project (optional)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                {project.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">Link to an existing project to sync data</p>
      </div>

      {/* Featured Toggle */}
      <div className="flex items-center justify-between rounded-lg border p-4">
        <div>
          <Label htmlFor="isFeatured">Featured</Label>
          <p className="text-xs text-muted-foreground">Show on the alternatives homepage</p>
        </div>
        <Switch
          id="isFeatured"
          checked={formData.isFeatured}
          onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })}
        />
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
          {saving ? "Saving..." : mode === "create" ? "Create Alternative" : "Save Changes"}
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
