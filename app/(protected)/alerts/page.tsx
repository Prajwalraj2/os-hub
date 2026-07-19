"use client";

/**
 * Notifications/Alerts Page
 * 
 * ═══════════════════════════════════════════════════════════════════
 * Full notifications page with filtering and preferences management.
 * ═══════════════════════════════════════════════════════════════════
 */

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { 
  Bell, 
  Check, 
  CheckCheck, 
  Trash2,
  Calendar,
  GitPullRequest,
  Flame,
  Megaphone,
  Bug,
  Settings2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  url: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// Notification type configs
const typeConfig: Record<string, { 
  icon: typeof Bell; 
  label: string;
  color: string;
  bgColor: string;
}> = {
  new_issue: {
    icon: Bug,
    label: "New Issue",
    color: "text-emerald-600",
    bgColor: "bg-emerald-500/10",
  },
  deadline_reminder: {
    icon: Calendar,
    label: "Deadline",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
  },
  pr_merged: {
    icon: GitPullRequest,
    label: "PR Merged",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
  },
  streak_milestone: {
    icon: Flame,
    label: "Streak",
    color: "text-orange-600",
    bgColor: "bg-orange-500/10",
  },
  system: {
    icon: Megaphone,
    label: "System",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
  },
};

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  }
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function AlertsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  
  // Filters
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [readFilter, setReadFilter] = useState<"all" | "unread" | "read">("all");

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      });
      
      if (typeFilter) params.set("type", typeFilter);
      if (readFilter === "unread") params.set("isRead", "false");
      if (readFilter === "read") params.set("isRead", "true");
      
      const response = await fetch(`/api/user/notifications?${params}`);
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.data || []);
        setPagination(data.pagination || null);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, readFilter]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Mark as read
  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/user/notifications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      });
      
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      await fetch("/api/user/notifications/read-all", {
        method: "POST",
      });
      
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  // Delete notification
  const deleteNotification = async (id: string) => {
    try {
      await fetch(`/api/user/notifications/${id}`, {
        method: "DELETE",
      });
      
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Notifications
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {unreadCount > 0 
              ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}` 
              : "You're all caught up!"}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              <CheckCheck className="h-4 w-4 mr-2" />
              Mark all read
            </Button>
          )}
          <Button variant="outline" size="sm" asChild>
            <Link href="/settings">
              <Settings2 className="h-4 w-4 mr-2" />
              Preferences
            </Link>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-xl border p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Filter:</span>
          </div>
          
          {/* Read Status Filter */}
          <div className="flex gap-2">
            <Button
              variant={readFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => { setReadFilter("all"); setPage(1); }}
            >
              All
            </Button>
            <Button
              variant={readFilter === "unread" ? "default" : "outline"}
              size="sm"
              onClick={() => { setReadFilter("unread"); setPage(1); }}
            >
              Unread
            </Button>
            <Button
              variant={readFilter === "read" ? "default" : "outline"}
              size="sm"
              onClick={() => { setReadFilter("read"); setPage(1); }}
            >
              Read
            </Button>
          </div>
          
          <div className="h-6 w-px bg-gray-200" />
          
          {/* Type Filter */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={typeFilter === null ? "default" : "outline"}
              size="sm"
              onClick={() => { setTypeFilter(null); setPage(1); }}
            >
              All Types
            </Button>
            {Object.entries(typeConfig).map(([type, config]) => (
              <Button
                key={type}
                variant={typeFilter === type ? "default" : "outline"}
                size="sm"
                onClick={() => { setTypeFilter(type); setPage(1); }}
                className="gap-1"
              >
                <config.icon className="h-3.5 w-3.5" />
                {config.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-card rounded-xl border p-4 animate-pulse">
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 bg-gray-200 rounded-full" />
                <div className="flex-1">
                  <div className="h-5 bg-gray-200 rounded w-2/3 mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-card rounded-xl border p-12 text-center">
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <Bell className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">No notifications</h3>
          <p className="text-sm text-muted-foreground">
            {readFilter === "unread" 
              ? "You have no unread notifications"
              : "You'll see notifications here when there's activity"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => {
            const config = typeConfig[notification.type] || {
              icon: Bell,
              label: "Notification",
              color: "text-muted-foreground",
              bgColor: "bg-muted",
            };
            const Icon = config.icon;
            
            return (
              <div
                key={notification.id}
                className={cn(
                  "bg-card rounded-xl border p-4 hover:border transition-all",
                  !notification.isRead && "border-l-4 border-l-blue-500"
                )}
              >
                <div className="flex items-start gap-4">
                  {/* Type Icon */}
                  <div className={cn(
                    "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0",
                    config.bgColor,
                    config.color
                  )}>
                    <Icon className="h-5 w-5" />
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className={cn(
                          "text-sm",
                          !notification.isRead ? "font-semibold text-foreground" : "font-medium text-foreground"
                        )}>
                          {notification.title}
                        </p>
                        <Badge variant="outline" className="mt-1 text-xs">
                          {config.label}
                        </Badge>
                      </div>
                      
                      <span className="text-xs text-muted-foreground flex-shrink-0">
                        {formatDate(notification.createdAt)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mt-2">
                      {notification.message}
                    </p>
                    
                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-3">
                      {notification.url && (
                        <Button variant="outline" size="sm" asChild>
                          <a 
                            href={notification.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            onClick={() => {
                              if (!notification.isRead) {
                                markAsRead(notification.id);
                              }
                            }}
                          >
                            View
                          </a>
                        </Button>
                      )}
                      
                      {!notification.isRead && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markAsRead(notification.id)}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Mark read
                        </Button>
                      )}
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteNotification(notification.id)}
                        className="text-muted-foreground hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page - 1)}
            disabled={!pagination.hasPrevPage}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          
          <span className="text-sm text-muted-foreground">
            Page {page} of {pagination.totalPages}
          </span>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page + 1)}
            disabled={!pagination.hasNextPage}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}
