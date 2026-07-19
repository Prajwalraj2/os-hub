"use client";

/**
 * Project Edit Form
 * 
 * Form to edit project details.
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

interface Project {
  id: string;
  description: string | null;
  homepageUrl: string | null;
  isArchived: boolean;
  hasGoodFirstIssues: boolean;
  goodFirstIssueCount: number;
  healthScore: number | null;
  healthGrade: string | null;
  syncTier: string;
  topics: string[];
}

interface ProjectEditFormProps {
  project: Project;
}

export function ProjectEditForm({ project }: ProjectEditFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    description: project.description || "",
    homepageUrl: project.homepageUrl || "",
    isArchived: project.isArchived,
    hasGoodFirstIssues: project.hasGoodFirstIssues,
    goodFirstIssueCount: project.goodFirstIssueCount,
    healthGrade: project.healthGrade || "",
    syncTier: project.syncTier,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update project");
      }

      setSaved(true);
      router.refresh();

      // Clear saved indicator after 3 seconds
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
          placeholder="Project description..."
        />
      </div>

      {/* Homepage URL */}
      <div className="space-y-2">
        <Label htmlFor="homepageUrl">Homepage URL</Label>
        <Input
          id="homepageUrl"
          type="url"
          value={formData.homepageUrl}
          onChange={(e) => setFormData({ ...formData, homepageUrl: e.target.value })}
          placeholder="https://example.com"
        />
      </div>

      {/* Toggles */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="isArchived">Archived</Label>
            <p className="text-xs text-muted-foreground">Mark project as archived</p>
          </div>
          <Switch
            id="isArchived"
            checked={formData.isArchived}
            onCheckedChange={(checked) => setFormData({ ...formData, isArchived: checked })}
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="hasGoodFirstIssues">Has Good First Issues</Label>
            <p className="text-xs text-muted-foreground">Project has beginner-friendly issues</p>
          </div>
          <Switch
            id="hasGoodFirstIssues"
            checked={formData.hasGoodFirstIssues}
            onCheckedChange={(checked) => setFormData({ ...formData, hasGoodFirstIssues: checked })}
          />
        </div>
      </div>

      {/* Good First Issue Count */}
      <div className="space-y-2">
        <Label htmlFor="goodFirstIssueCount">Good First Issue Count</Label>
        <Input
          id="goodFirstIssueCount"
          type="number"
          min="0"
          value={formData.goodFirstIssueCount}
          onChange={(e) => setFormData({ ...formData, goodFirstIssueCount: parseInt(e.target.value) || 0 })}
        />
      </div>

      {/* Health Grade */}
      <div className="space-y-2">
        <Label htmlFor="healthGrade">Health Grade</Label>
        <Select
          value={formData.healthGrade}
          onValueChange={(value) => setFormData({ ...formData, healthGrade: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select grade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="A+">A+ (Excellent)</SelectItem>
            <SelectItem value="A">A (Great)</SelectItem>
            <SelectItem value="B">B (Good)</SelectItem>
            <SelectItem value="C">C (Average)</SelectItem>
            <SelectItem value="D">D (Below Average)</SelectItem>
            <SelectItem value="F">F (Poor)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Sync Tier */}
      <div className="space-y-2">
        <Label htmlFor="syncTier">Sync Tier</Label>
        <Select
          value={formData.syncTier}
          onValueChange={(value) => setFormData({ ...formData, syncTier: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select tier" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="hot">Hot (6 hours)</SelectItem>
            <SelectItem value="warm">Warm (24 hours)</SelectItem>
            <SelectItem value="cold">Cold (7 days)</SelectItem>
            <SelectItem value="frozen">Frozen (manual only)</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">How often the project is synced from GitHub</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-200 p-3">
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Success Message */}
      {saved && (
        <div className="rounded-lg bg-green-500/10 border border-green-200 p-3">
          <p className="text-sm text-green-700 dark:text-green-400">Changes saved successfully!</p>
        </div>
      )}

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={saving}
        className="bg-violet-600 hover:bg-violet-700"
      >
        {saving ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}


