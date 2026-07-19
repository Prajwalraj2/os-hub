"use client";

/**
 * Admin Events Column Settings Page
 * 
 * Configure which columns appear in the public events table and their order.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DEFAULT_EVENT_TABLE_CONFIG, EventTableColumn } from "@/lib/types/events";

export default function EventColumnSettingsPage() {
  const [columns, setColumns] = useState<EventTableColumn[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    async function fetchConfig() {
      try {
        const response = await fetch("/api/admin/events/settings");
        if (response.ok) {
          const data = await response.json();
          setColumns(data.data.columns);
        } else {
          setColumns(DEFAULT_EVENT_TABLE_CONFIG.columns);
        }
      } catch (error) {
        console.error("Failed to fetch config:", error);
        setColumns(DEFAULT_EVENT_TABLE_CONFIG.columns);
      } finally {
        setIsLoading(false);
      }
    }

    fetchConfig();
  }, []);

  const toggleVisibility = (field: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.field === field ? { ...col, visible: !col.visible } : col
      )
    );
  };

  const moveColumn = (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= columns.length) return;

    const newColumns = [...columns];
    [newColumns[index], newColumns[newIndex]] = [newColumns[newIndex], newColumns[index]];
    setColumns(newColumns);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);

    try {
      const response = await fetch("/api/admin/events/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ columns }),
      });

      if (response.ok) {
        setMessage({ type: "success", text: "Settings saved successfully!" });
      } else {
        const data = await response.json();
        throw new Error(data.error || "Failed to save settings");
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "An error occurred",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setColumns(DEFAULT_EVENT_TABLE_CONFIG.columns);
    setMessage(null);
  };

  const visibleColumns = columns.filter((col) => col.visible);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/admin/events"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Back to Events
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Table Column Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure which columns appear in the public events table and their order
        </p>
      </div>

      {message && (
        <div
          className={`rounded-lg border p-4 text-sm ${
            message.type === "success"
              ? "bg-green-500/10 border-green-200 text-green-700 dark:text-green-400"
              : "bg-red-500/10 border-red-200 text-red-700 dark:text-red-400"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Column Configuration */}
        <div className="rounded-xl border bg-card">
          <div className="border-b border px-6 py-4">
            <h2 className="text-lg font-semibold text-foreground">Available Columns</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Toggle visibility and use arrows to reorder
            </p>
          </div>
          <div className="divide-y divide-border">
            {isLoading ? (
              <div className="px-6 py-8 text-center text-sm text-muted-foreground">
                Loading...
              </div>
            ) : (
              columns.map((column, index) => (
                <div
                  key={column.field}
                  className="flex items-center justify-between px-6 py-3 hover:bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <Checkbox
                      id={column.field}
                      checked={column.visible}
                      onCheckedChange={() => toggleVisibility(column.field)}
                    />
                    <label
                      htmlFor={column.field}
                      className={`text-sm font-medium cursor-pointer ${
                        column.visible ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {column.label}
                    </label>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => moveColumn(index, "up")}
                      disabled={index === 0}
                      className="p-1 text-muted-foreground hover:text-muted-foreground disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move up"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
                      </svg>
                    </button>
                    <button
                      onClick={() => moveColumn(index, "down")}
                      disabled={index === columns.length - 1}
                      className="p-1 text-muted-foreground hover:text-muted-foreground disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move down"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Preview */}
        <div className="rounded-xl border bg-card">
          <div className="border-b border px-6 py-4">
            <h2 className="text-lg font-semibold text-foreground">Preview</h2>
            <p className="text-sm text-muted-foreground mt-1">
              How the table will appear on the public page
            </p>
          </div>
          <div className="p-6 overflow-x-auto">
            {visibleColumns.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No columns selected. Enable at least one column.
              </p>
            ) : (
              <table className="w-full border rounded-lg overflow-hidden">
                <thead className="bg-muted/50">
                  <tr>
                    {visibleColumns.map((col) => (
                      <th
                        key={col.field}
                        className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border"
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {visibleColumns.map((col) => (
                      <td
                        key={col.field}
                        className="px-3 py-2 text-sm text-muted-foreground border-b border"
                      >
                        {getSampleValue(col.field)}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-muted/50/50">
                    {visibleColumns.map((col) => (
                      <td
                        key={col.field}
                        className="px-3 py-2 text-sm text-muted-foreground"
                      >
                        {getSampleValue(col.field, 2)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={handleReset} disabled={isSaving}>
          Reset to Default
        </Button>
        <Button
          onClick={handleSave}
          disabled={isSaving || visibleColumns.length === 0}
          className="bg-amber-600 hover:bg-amber-700"
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}

function getSampleValue(field: string, row: number = 1): string {
  const samples: Record<string, string[]> = {
    name: ["KubeCon NA 2024", "FOSDEM 2025"],
    description: ["The flagship cloud native...", "Free and open source..."],
    country: ["USA", "Belgium"],
    websiteUrl: ["🔗 Visit", "🔗 Visit"],
    city: ["Salt Lake City", "Brussels"],
    startDate: ["Nov 12, 2024", "Feb 1, 2025"],
    endDate: ["Nov 15, 2024", "Feb 2, 2025"],
    eventType: ["Conference", "Conference"],
    format: ["In-Person", "In-Person"],
    pricingType: ["Paid", "Free"],
    priceRange: ["$999-$2199", "Free"],
    organizerName: ["CNCF", "FOSDEM"],
    continent: ["North America", "Europe"],
    topics: ["kubernetes, devops", "open-source, linux"],
    audienceLevel: ["All Levels", "All Levels"],
    venue: ["Salt Palace", "ULB Campus"],
    cfpDeadline: ["Jun 9, 2024", "Dec 1, 2024"],
    registrationDeadline: ["Nov 11, 2024", "Jan 31, 2025"],
  };

  return samples[field]?.[row - 1] || "—";
}
