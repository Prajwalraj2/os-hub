/**
 * User Details Page
 */

import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserRoleManager } from "@/components/admin/users/user-role-manager";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getUser(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      image: true,
      role: true,
      createdAt: true,
      updatedAt: true,
      githubId: true,
      githubUsername: true,
      githubBio: true,
      githubLocation: true,
      githubCompany: true,
      githubWebsite: true,
      githubFollowers: true,
      githubFollowing: true,
      githubPublicRepos: true,
      githubCreatedAt: true,
      totalPRsCreated: true,
      totalPRsMerged: true,
      totalExternalPRs: true,
      totalIssuesCreated: true,
      topLanguages: true,
      lastGithubSync: true,
      _count: {
        select: { bookmarks: true },
      },
    },
  });
}

export default async function UserDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const user = await getUser(id);

  if (!user) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/admin/users" className="hover:text-foreground">
          Users
        </Link>
        <span>/</span>
        <span className="text-foreground">{user.name || user.email}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start gap-4">
        {user.image ? (
          <img
            src={user.image}
            alt={user.name || "User"}
            className="h-20 w-20 rounded-xl"
          />
        ) : (
          <div className="h-20 w-20 rounded-xl bg-muted flex items-center justify-center">
            <span className="text-2xl text-muted-foreground">{user.name?.[0] || "?"}</span>
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold text-foreground">{user.name || "Unknown User"}</h1>
          <div className="flex items-center gap-2 mt-1">
            {user.githubUsername && (
              <a
                href={`https://github.com/${user.githubUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                @{user.githubUsername}
              </a>
            )}
            <Badge
              variant={user.role === "admin" ? "default" : "secondary"}
              className={user.role === "admin" ? "bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-200" : ""}
            >
              {user.role}
            </Badge>
          </div>
          {user.githubBio && (
            <p className="text-sm text-muted-foreground mt-2">{user.githubBio}</p>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-5">
        <StatCard label="Followers" value={user.githubFollowers} />
        <StatCard label="Following" value={user.githubFollowing} />
        <StatCard label="Public Repos" value={user.githubPublicRepos} />
        <StatCard label="PRs Merged" value={user.totalPRsMerged} />
        <StatCard label="Bookmarks" value={user._count.bookmarks} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Role Management */}
        <Card>
          <CardHeader>
            <CardTitle>Role Management</CardTitle>
            <CardDescription>
              Change user&apos;s access level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <UserRoleManager userId={user.id} currentRole={user.role} userName={user.name} />
          </CardContent>
        </Card>

        {/* Profile Info */}
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>
              User&apos;s account details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3">
              <InfoRow label="Email" value={user.email || "Not set"} />
              <InfoRow label="Email Verified" value={user.emailVerified ? "Yes" : "No"} />
              <InfoRow label="Location" value={user.githubLocation || "Not set"} />
              <InfoRow label="Company" value={user.githubCompany || "Not set"} />
              <InfoRow label="Website" value={user.githubWebsite || "Not set"} isLink />
              <InfoRow
                label="Member Since"
                value={new Date(user.createdAt).toLocaleDateString()}
              />
              <InfoRow
                label="Last Synced"
                value={user.lastGithubSync ? new Date(user.lastGithubSync).toLocaleString() : "Never"}
              />
            </dl>
          </CardContent>
        </Card>
      </div>

      {/* Contribution Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Contribution Stats</CardTitle>
          <CardDescription>
            GitHub activity metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <StatCard label="Total PRs Created" value={user.totalPRsCreated} />
            <StatCard label="PRs Merged" value={user.totalPRsMerged} />
            <StatCard label="External PRs" value={user.totalExternalPRs} />
            <StatCard label="Issues Created" value={user.totalIssuesCreated} />
          </div>

          {user.topLanguages && user.topLanguages.length > 0 && (
            <div className="mt-4 pt-4 border-t border">
              <p className="text-sm font-medium text-foreground mb-2">Top Languages</p>
              <div className="flex flex-wrap gap-2">
                {user.topLanguages.map((lang) => (
                  <Badge key={lang} variant="secondary">{lang}</Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold text-foreground">
        {value !== null ? value.toLocaleString() : "—"}
      </p>
    </div>
  );
}

function InfoRow({ label, value, isLink }: { label: string; value: string; isLink?: boolean }) {
  return (
    <div className="flex justify-between">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium text-foreground">
        {isLink && value !== "Not set" ? (
          <a
            href={value.startsWith("http") ? value : `https://${value}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-600 hover:underline"
          >
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}


