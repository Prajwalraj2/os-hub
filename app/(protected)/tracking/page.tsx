"use client";

/**
 * Program Deadline Tracker
 * 
 * ═══════════════════════════════════════════════════════════════════
 * Track applications to open source programs with status management
 * and deadline reminders.
 * ═══════════════════════════════════════════════════════════════════
 */

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  CalendarClock, 
  Plus, 
  Clock, 
  CheckCircle2, 
  XCircle,
  AlertTriangle,
  MoreVertical,
  Trash2,
  Edit3,
  ExternalLink,
  Target,
  Loader2,
  Bell,
  BellOff,
  FileText,
  Send
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Program {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  logo: string | null;
  primaryColor: string | null;
  website: string | null;
  applyUrl: string | null;
  category: string | null;
  status: string | null;
  applicationOpenDate: string | null;
  applicationCloseDate: string | null;
  programStartDate: string | null;
  programEndDate: string | null;
  isPaid: boolean;
  stipendMin: number | null;
  stipendMax: number | null;
  stipendCurrency: string | null;
  isActive: boolean;
}

interface TrackedProgram {
  id: string;
  userId: string;
  programId: string;
  status: string;
  notes: string | null;
  reminderDays: number[];
  remindersEnabled: boolean;
  applicationUrl: string | null;
  appliedAt: string | null;
  resultReceivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  program: Program;
  daysUntilDeadline: number | null;
}

// Status configurations
const statusConfig: Record<string, { 
  label: string; 
  icon: typeof Target; 
  color: string;
  bgColor: string;
}> = {
  interested: {
    label: "Interested",
    icon: Target,
    color: "text-blue-600",
    bgColor: "bg-blue-500/10 border-blue-200",
  },
  preparing: {
    label: "Preparing",
    icon: FileText,
    color: "text-amber-600",
    bgColor: "bg-amber-500/10 border-amber-200",
  },
  applied: {
    label: "Applied",
    icon: Send,
    color: "text-purple-600",
    bgColor: "bg-purple-500/10 border-purple-200",
  },
  accepted: {
    label: "Accepted",
    icon: CheckCircle2,
    color: "text-emerald-600",
    bgColor: "bg-emerald-500/10 border-emerald-200",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    color: "text-red-600",
    bgColor: "bg-red-500/10 border-red-200",
  },
  withdrawn: {
    label: "Withdrawn",
    icon: XCircle,
    color: "text-muted-foreground",
    bgColor: "bg-muted/50 border",
  },
};

function formatDate(dateString: string | null): string {
  if (!dateString) return "TBD";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getDeadlineStatus(days: number | null): { 
  text: string; 
  color: string; 
  urgent: boolean 
} {
  if (days === null) return { text: "No deadline", color: "text-muted-foreground", urgent: false };
  if (days < 0) return { text: "Closed", color: "text-muted-foreground", urgent: false };
  if (days === 0) return { text: "Today!", color: "text-red-600", urgent: true };
  if (days === 1) return { text: "Tomorrow", color: "text-red-600", urgent: true };
  if (days <= 3) return { text: `${days} days left`, color: "text-red-600", urgent: true };
  if (days <= 7) return { text: `${days} days left`, color: "text-amber-600", urgent: false };
  if (days <= 30) return { text: `${days} days left`, color: "text-blue-600", urgent: false };
  return { text: `${days} days left`, color: "text-muted-foreground", urgent: false };
}

export default function TrackingPage() {
  const [trackedPrograms, setTrackedPrograms] = useState<TrackedProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Fetch tracked programs
  const fetchTrackedPrograms = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      
      const response = await fetch(`/api/user/programs?${params}`);
      if (response.ok) {
        const data = await response.json();
        setTrackedPrograms(data.data || []);
        setStatusCounts(data.countsByStatus || {});
      }
    } catch (error) {
      console.error("Failed to fetch tracked programs:", error);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchTrackedPrograms();
  }, [fetchTrackedPrograms]);

  // Update tracking status
  const updateStatus = async (programId: string, newStatus: string) => {
    setUpdatingId(programId);
    try {
      const response = await fetch(`/api/user/programs/${programId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (response.ok) {
        await fetchTrackedPrograms();
      }
    } catch (error) {
      console.error("Failed to update status:", error);
    } finally {
      setUpdatingId(null);
      setEditingId(null);
    }
  };

  // Toggle reminders
  const toggleReminders = async (programId: string, enabled: boolean) => {
    setUpdatingId(programId);
    try {
      const response = await fetch(`/api/user/programs/${programId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ remindersEnabled: enabled }),
      });
      
      if (response.ok) {
        await fetchTrackedPrograms();
      }
    } catch (error) {
      console.error("Failed to toggle reminders:", error);
    } finally {
      setUpdatingId(null);
    }
  };

  // Remove tracking
  const removeTracking = async (programId: string) => {
    if (!confirm("Stop tracking this program?")) return;
    
    setUpdatingId(programId);
    try {
      const response = await fetch(`/api/user/programs/${programId}`, {
        method: "DELETE",
      });
      
      if (response.ok) {
        await fetchTrackedPrograms();
      }
    } catch (error) {
      console.error("Failed to remove tracking:", error);
    } finally {
      setUpdatingId(null);
    }
  };

  // Separate into urgent and other
  const urgentPrograms = trackedPrograms.filter(
    (tp) => tp.daysUntilDeadline !== null && tp.daysUntilDeadline >= 0 && tp.daysUntilDeadline <= 7
  );
  const otherPrograms = trackedPrograms.filter(
    (tp) => tp.daysUntilDeadline === null || tp.daysUntilDeadline < 0 || tp.daysUntilDeadline > 7
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Program Tracking
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your program applications and deadlines
          </p>
        </div>
        
        <Button asChild>
          <Link href="/programs">
            <Plus className="h-4 w-4 mr-2" />
            Browse Programs
          </Link>
        </Button>
      </div>

      {/* Status Filters */}
      <div className="bg-card rounded-xl border p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={statusFilter === null ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(null)}
          >
            All ({trackedPrograms.length})
          </Button>
          {Object.entries(statusConfig).map(([status, config]) => (
            <Button
              key={status}
              variant={statusFilter === status ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(status)}
              className="gap-1"
            >
              <config.icon className="h-3.5 w-3.5" />
              {config.label}
              {statusCounts[status] > 0 && (
                <span className="ml-1 opacity-70">({statusCounts[status]})</span>
              )}
            </Button>
          ))}
        </div>
      </div>

      {/* Urgent Deadlines Banner */}
      {urgentPrograms.length > 0 && (
        <div className="bg-red-500/10 border border-red-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <h2 className="font-semibold text-red-900">
              Urgent Deadlines ({urgentPrograms.length})
            </h2>
          </div>
          <div className="grid gap-3">
            {urgentPrograms.map((tracking) => (
              <div
                key={tracking.id}
                className="bg-card rounded-lg border border-red-200 p-3 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  {tracking.program.logo ? (
                    <Image
                      src={tracking.program.logo}
                      alt={tracking.program.name}
                      width={32}
                      height={32}
                      className="h-8 w-8 rounded"
                    />
                  ) : (
                    <div 
                      className="h-8 w-8 rounded flex items-center justify-center text-white font-bold text-sm"
                      style={{ backgroundColor: tracking.program.primaryColor || "#6b7280" }}
                    >
                      {tracking.program.shortName?.[0] || tracking.program.name[0]}
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-foreground">
                      {tracking.program.shortName || tracking.program.name}
                    </p>
                    <p className="text-sm text-red-600 font-medium">
                      {getDeadlineStatus(tracking.daysUntilDeadline).text}
                    </p>
                  </div>
                </div>
                {tracking.program.applyUrl && (
                  <Button size="sm" asChild>
                    <a 
                      href={tracking.program.applyUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      Apply Now
                      <ExternalLink className="h-3.5 w-3.5 ml-1" />
                    </a>
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Programs List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-card rounded-xl border p-4 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 bg-gray-200 rounded" />
                <div className="flex-1">
                  <div className="h-5 bg-gray-200 rounded w-1/3 mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : trackedPrograms.length === 0 ? (
        <div className="bg-card rounded-xl border p-12 text-center">
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <CalendarClock className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">No programs tracked</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Start tracking programs to manage deadlines and applications
          </p>
          <Button asChild>
            <Link href="/programs">Browse Programs</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {(statusFilter ? trackedPrograms : otherPrograms).map((tracking) => {
            const config = statusConfig[tracking.status] || statusConfig.interested;
            const Icon = config.icon;
            const deadlineStatus = getDeadlineStatus(tracking.daysUntilDeadline);
            
            return (
              <div
                key={tracking.id}
                className="bg-card rounded-xl border p-4 hover:border transition-all"
              >
                <div className="flex items-start gap-4">
                  {/* Program Logo */}
                  {tracking.program.logo ? (
                    <Image
                      src={tracking.program.logo}
                      alt={tracking.program.name}
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-lg"
                    />
                  ) : (
                    <div 
                      className="h-12 w-12 rounded-lg flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: tracking.program.primaryColor || "#6b7280" }}
                    >
                      {tracking.program.shortName?.[0] || tracking.program.name[0]}
                    </div>
                  )}
                  
                  {/* Program Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-foreground">
                          {tracking.program.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          {tracking.program.category && (
                            <Badge variant="outline" className="text-xs">
                              {tracking.program.category}
                            </Badge>
                          )}
                          {tracking.program.isPaid && (
                            <Badge variant="secondary" className="text-xs bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                              Paid
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      {/* Actions Menu */}
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleReminders(
                            tracking.programId, 
                            !tracking.remindersEnabled
                          )}
                          disabled={updatingId === tracking.programId}
                          className={cn(
                            "h-8 w-8 p-0",
                            tracking.remindersEnabled ? "text-blue-600" : "text-muted-foreground"
                          )}
                        >
                          {tracking.remindersEnabled ? (
                            <Bell className="h-4 w-4" />
                          ) : (
                            <BellOff className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTracking(tracking.programId)}
                          disabled={updatingId === tracking.programId}
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* Deadline and Status */}
                    <div className="flex flex-wrap items-center gap-4 mt-3">
                      {/* Status Badge with Dropdown */}
                      <div className="relative">
                        <button
                          onClick={() => setEditingId(
                            editingId === tracking.id ? null : tracking.id
                          )}
                          className={cn(
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors",
                            config.bgColor,
                            config.color
                          )}
                        >
                          {updatingId === tracking.programId ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Icon className="h-3.5 w-3.5" />
                          )}
                          {config.label}
                          <Edit3 className="h-3 w-3 opacity-50" />
                        </button>
                        
                        {/* Status Dropdown */}
                        {editingId === tracking.id && (
                          <div className="absolute top-full left-0 mt-1 bg-card rounded-lg border shadow-lg z-10 py-1 min-w-[160px]">
                            {Object.entries(statusConfig).map(([status, cfg]) => (
                              <button
                                key={status}
                                onClick={() => updateStatus(tracking.programId, status)}
                                className={cn(
                                  "w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted/50 transition-colors",
                                  tracking.status === status && "bg-muted/50"
                                )}
                              >
                                <cfg.icon className={cn("h-4 w-4", cfg.color)} />
                                {cfg.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      {/* Deadline */}
                      <div className="flex items-center gap-1.5 text-sm">
                        <Clock className={cn("h-4 w-4", deadlineStatus.color)} />
                        <span className={deadlineStatus.color}>
                          {deadlineStatus.text}
                        </span>
                        {tracking.program.applicationCloseDate && (
                          <span className="text-muted-foreground">
                            · {formatDate(tracking.program.applicationCloseDate)}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {/* Notes */}
                    {tracking.notes && (
                      <p className="text-sm text-muted-foreground mt-2 italic">
                        &quot;{tracking.notes}&quot;
                      </p>
                    )}
                    
                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-3">
                      {tracking.program.applyUrl && (
                        <Button variant="outline" size="sm" asChild>
                          <a 
                            href={tracking.program.applyUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                          >
                            Apply
                            <ExternalLink className="h-3.5 w-3.5 ml-1" />
                          </a>
                        </Button>
                      )}
                      {tracking.program.website && (
                        <Button variant="ghost" size="sm" asChild>
                          <a 
                            href={tracking.program.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                          >
                            Website
                            <ExternalLink className="h-3.5 w-3.5 ml-1" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

