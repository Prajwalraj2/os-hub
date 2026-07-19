/**
 * Admin Users List Page
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
    role?: string;
  }>;
}

async function getUsers(params: Awaited<PageProps["searchParams"]>) {
  const page = parseInt(params.page || "1");
  const limit = 20;
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {};

  if (params.search) {
    where.OR = [
      { name: { contains: params.search, mode: "insensitive" } },
      { email: { contains: params.search, mode: "insensitive" } },
      { githubUsername: { contains: params.search, mode: "insensitive" } },
    ];
  }

  if (params.role) {
    where.role = params.role;
  }

  const [users, totalCount, adminCount] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        githubUsername: true,
        githubFollowers: true,
        totalPRsMerged: true,
        createdAt: true,
        lastGithubSync: true,
        _count: {
          select: { bookmarks: true },
        },
      },
    }),
    prisma.user.count({ where }),
    prisma.user.count({ where: { role: "admin" } }),
  ]);

  return {
    users: users.map((u) => ({
      ...u,
      bookmarksCount: u._count.bookmarks,
    })),
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
    adminCount,
  };
}

export default async function AdminUsersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const data = await getUsers(params);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Users</h1>
        <p className="text-muted-foreground">
          Manage users and roles ({data.totalCount} total, {data.adminCount} admins)
        </p>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>
            Click on a user to view details and manage their role
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50 border-b border">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    User
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Role
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Stats
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Joined
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {data.users.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/50 transition-colors">
                    {/* User Info */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          <img
                            src={user.image}
                            alt={user.name || "User"}
                            className="h-8 w-8 rounded-full"
                          />
                        ) : (
                          <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                            <span className="text-xs text-muted-foreground">
                              {user.name?.[0] || "?"}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-foreground">{user.name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground">
                            {user.githubUsername ? `@${user.githubUsername}` : user.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-4 py-3">
                      <Badge
                        variant={user.role === "admin" ? "default" : "secondary"}
                        className={user.role === "admin" ? "bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-200" : ""}
                      >
                        {user.role}
                      </Badge>
                    </td>

                    {/* Stats */}
                    <td className="px-4 py-3">
                      <div className="text-sm text-muted-foreground">
                        {user.githubFollowers !== null && (
                          <span className="mr-3">{user.githubFollowers} followers</span>
                        )}
                        {user.totalPRsMerged !== null && (
                          <span>{user.totalPRsMerged} PRs merged</span>
                        )}
                        {user.githubFollowers === null && user.totalPRsMerged === null && (
                          <span className="text-muted-foreground">Not synced</span>
                        )}
                      </div>
                    </td>

                    {/* Joined */}
                    <td className="px-4 py-3">
                      <span className="text-sm text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/users/${user.id}`}
                        className="text-sm text-violet-600 hover:text-violet-700 dark:text-violet-400"
                      >
                        View Details →
                      </Link>
                    </td>
                  </tr>
                ))}

                {data.users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data.totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Page {data.currentPage} of {data.totalPages}
              </p>
              <div className="flex gap-2">
                {data.currentPage > 1 && (
                  <Link
                    href={`/admin/users?page=${data.currentPage - 1}`}
                    className="px-3 py-1 text-sm border rounded hover:bg-muted/50"
                  >
                    Previous
                  </Link>
                )}
                {data.currentPage < data.totalPages && (
                  <Link
                    href={`/admin/users?page=${data.currentPage + 1}`}
                    className="px-3 py-1 text-sm border rounded hover:bg-muted/50"
                  >
                    Next
                  </Link>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


