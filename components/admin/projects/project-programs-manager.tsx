"use client";

/**
 * Project Programs Manager
 * 
 * Manage program links for a project.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Program {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  primaryColor?: string | null;
}

interface LinkedProgram {
  id: string;
  year: number | null;
  projectUrl: string | null;
  program: Program;
}

interface ProjectProgramsManagerProps {
  projectId: string;
  linkedPrograms: LinkedProgram[];
  availablePrograms: Program[];
}

export function ProjectProgramsManager({
  projectId,
  linkedPrograms,
  availablePrograms,
}: ProjectProgramsManagerProps) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form state for adding new link
  const [selectedProgram, setSelectedProgram] = useState("");
  const [year, setYear] = useState(new Date().getFullYear().toString());

  // Programs not yet linked
  const unlinkedPrograms = availablePrograms.filter(
    (p) => !linkedPrograms.some((lp) => lp.program.id === p.id)
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProgram) return;

    setAdding(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/projects/${projectId}/programs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programId: selectedProgram,
          year: year ? parseInt(year) : null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to link program");
      }

      setSelectedProgram("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (linkId: string) => {
    if (!confirm("Remove this program link?")) return;

    setRemoving(linkId);
    setError(null);

    try {
      const res = await fetch(`/api/admin/projects/${projectId}/programs?linkId=${linkId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to remove link");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Current Links */}
      {linkedPrograms.length > 0 ? (
        <div className="space-y-2">
          {linkedPrograms.map((link) => (
            <div
              key={link.id}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div className="flex items-center gap-3">
                <div
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: link.program.primaryColor || "#6366f1" }}
                >
                  {link.program.shortName?.[0] || link.program.name[0]}
                </div>
                <div>
                  <p className="font-medium text-foreground">
                    {link.program.shortName || link.program.name}
                  </p>
                  {link.year && (
                    <p className="text-xs text-muted-foreground">{link.year}</p>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleRemove(link.id)}
                disabled={removing === link.id}
                className="text-muted-foreground hover:text-red-600"
              >
                {removing === link.id ? (
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border p-4 text-center">
          <p className="text-sm text-muted-foreground">
            No programs linked yet
          </p>
        </div>
      )}

      {/* Add New Link */}
      {unlinkedPrograms.length > 0 && (
        <form onSubmit={handleAdd} className="space-y-3 pt-4 border-t border">
          <p className="text-sm font-medium text-foreground">Link to a program</p>
          <div className="flex gap-2">
            <Select value={selectedProgram} onValueChange={setSelectedProgram}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Select a program..." />
              </SelectTrigger>
              <SelectContent>
                {unlinkedPrograms.map((program) => (
                  <SelectItem key={program.id} value={program.id}>
                    {program.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="number"
              placeholder="Year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-24"
            />
            <Button
              type="submit"
              disabled={adding || !selectedProgram}
              variant="outline"
            >
              {adding ? "Adding..." : "Add"}
            </Button>
          </div>
        </form>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-200 p-3">
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* No more programs */}
      {unlinkedPrograms.length === 0 && linkedPrograms.length > 0 && (
        <p className="text-xs text-muted-foreground text-center pt-4 border-t border">
          All available programs are linked
        </p>
      )}
    </div>
  );
}


