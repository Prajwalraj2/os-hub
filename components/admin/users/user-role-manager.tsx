"use client";

/**
 * User Role Manager
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UserRoleManagerProps {
  userId: string;
  currentRole: string;
  userName: string | null;
}

export function UserRoleManager({ userId, currentRole, userName }: UserRoleManagerProps) {
  const router = useRouter();
  const [role, setRole] = useState(currentRole);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (role === currentRole) return;

    const action = role === "admin" ? "promote" : "demote";
    if (!confirm(`Are you sure you want to ${action} ${userName || "this user"} to ${role}?`)) {
      return;
    }

    setSaving(true);
    setError(null);
    setSaved(false);

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update role");
      }

      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setRole(currentRole); // Reset to original on error
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="user">User (Regular)</SelectItem>
            <SelectItem value="admin">Admin (Full Access)</SelectItem>
          </SelectContent>
        </Select>

        <Button
          onClick={handleSave}
          disabled={saving || role === currentRole}
          className="bg-violet-600 hover:bg-violet-700"
        >
          {saving ? "Saving..." : "Update Role"}
        </Button>
      </div>

      {/* Warning for admin promotion */}
      {role === "admin" && currentRole !== "admin" && (
        <div className="rounded-lg bg-amber-500/10 border border-amber-200 p-3">
          <p className="text-sm text-amber-700 dark:text-amber-400">
            ⚠️ Promoting to admin gives full access to all admin features including user management.
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-200 p-3">
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Success */}
      {saved && (
        <div className="rounded-lg bg-green-500/10 border border-green-200 p-3">
          <p className="text-sm text-green-700 dark:text-green-400">Role updated successfully!</p>
        </div>
      )}

      {/* Role descriptions */}
      <div className="rounded-lg bg-muted/50 p-4 space-y-2">
        <p className="text-sm font-medium text-foreground">Role Permissions:</p>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li><strong>User:</strong> Can browse projects, bookmark, and view their dashboard</li>
          <li><strong>Admin:</strong> Full access to admin portal, can manage projects, programs, and users</li>
        </ul>
      </div>
    </div>
  );
}


