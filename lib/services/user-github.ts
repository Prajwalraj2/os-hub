/**
 * User GitHub Service
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * This service fetches and processes a user's GitHub data.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * WHAT IT DOES:
 * 1. Fetches user profile from GitHub API
 * 2. Fetches contribution data (PRs, issues, reviews)
 * 3. Calculates aggregated statistics
 * 4. Caches data in our database
 * 
 * KEY CONCEPT:
 * We use the USER's access_token (from OAuth login) to fetch THEIR data.
 * This gives us access to their:
 * - Profile info
 * - Contribution history
 * - PR and issue activity
 * - (With public_repo scope) Their public repos and starred repos
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { prisma } from "../prisma";
import { createUserGitHubClient, createUserGraphQLClient } from "../github";

// ═══════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════

export interface UserProfile {
  githubId: number;
  githubUsername: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  company: string | null;
  website: string | null;
  twitter: string | null;
  followers: number;
  following: number;
  publicRepos: number;
  createdAt: Date;
  avatarUrl: string;
}

export interface UserStats {
  totalPRsCreated: number;
  totalPRsMerged: number;
  totalExternalPRs: number;
  totalIssuesCreated: number;
  totalCodeReviews: number;
  topLanguages: string[];
  topContributedRepos: string[];
}

export interface PRInfo {
  id: number;
  number: number;
  title: string;
  state: string;
  merged: boolean;
  repo: string;
  url: string;
  createdAt: Date;
  mergedAt: Date | null;
  additions: number;
  deletions: number;
}

// ═══════════════════════════════════════════════════════════════════════════
// Core Functions
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Fetch user's GitHub profile
 * 
 * Uses their OAuth token to get their authenticated profile.
 * This includes private info they've allowed us to see.
 */
export async function fetchUserProfile(userId: string): Promise<UserProfile> {
  const octokit = await createUserGitHubClient(userId);
  
  // Get authenticated user (uses their token, so returns their profile)
  const { data } = await octokit.users.getAuthenticated();
  
  return {
    githubId: data.id,
    githubUsername: data.login,
    name: data.name,
    bio: data.bio,
    location: data.location,
    company: data.company,
    website: data.blog,
    twitter: data.twitter_username,
    followers: data.followers,
    following: data.following,
    publicRepos: data.public_repos,
    createdAt: new Date(data.created_at),
    avatarUrl: data.avatar_url,
  };
}

/**
 * Fetch user's pull requests
 * 
 * Uses GitHub Search API to find all PRs created by the user.
 * Can filter by state (open/closed/merged) and whether it's to external repos.
 */
export async function fetchUserPRs(
  userId: string,
  options: {
    state?: "open" | "closed" | "merged" | "all";
    externalOnly?: boolean;
    page?: number;
    limit?: number;
  } = {}
): Promise<{ prs: PRInfo[]; totalCount: number }> {
  const { state = "all", externalOnly = false, page = 1, limit = 30 } = options;
  
  // First, get the user's GitHub username
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { githubUsername: true },
  });
  
  if (!user?.githubUsername) {
    // If we don't have username cached, fetch it first
    const profile = await fetchUserProfile(userId);
    await prisma.user.update({
      where: { id: userId },
      data: { githubUsername: profile.githubUsername },
    });
  }
  
  const username = user?.githubUsername || (await fetchUserProfile(userId)).githubUsername;
  
  const octokit = await createUserGitHubClient(userId);
  
  // Build search query
  // author:{username} = PRs created by user
  // type:pr = only pull requests (not issues)
  // -user:{username} = NOT to user's own repos (external contributions)
  let query = `author:${username} type:pr`;
  
  if (state === "merged") {
    query += " is:merged";
  } else if (state === "open") {
    query += " is:open";
  } else if (state === "closed") {
    query += " is:closed is:unmerged";
  }
  
  if (externalOnly) {
    query += ` -user:${username}`;
  }
  
  const { data } = await octokit.search.issuesAndPullRequests({
    q: query,
    sort: "created",
    order: "desc",
    per_page: limit,
    page,
  });
  
  // Transform results
  const prs: PRInfo[] = data.items.map((item) => {
    // Extract repo from repository_url
    // Format: "https://api.github.com/repos/owner/repo"
    const repoMatch = item.repository_url?.match(/repos\/(.+)/);
    const repo = repoMatch ? repoMatch[1] : "unknown";
    
    return {
      id: item.id,
      number: item.number,
      title: item.title,
      state: item.state,
      merged: item.pull_request?.merged_at !== null && item.pull_request?.merged_at !== undefined,
      repo,
      url: item.html_url,
      createdAt: new Date(item.created_at),
      mergedAt: item.pull_request?.merged_at ? new Date(item.pull_request.merged_at) : null,
      additions: 0, // Would need separate API call to get
      deletions: 0,
    };
  });
  
  return {
    prs,
    totalCount: data.total_count,
  };
}

/**
 * Fetch user's issues
 */
export async function fetchUserIssues(
  userId: string,
  options: {
    state?: "open" | "closed" | "all";
    page?: number;
    limit?: number;
  } = {}
): Promise<{ issues: any[]; totalCount: number }> {
  const { state = "all", page = 1, limit = 30 } = options;
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { githubUsername: true },
  });
  
  const username = user?.githubUsername || (await fetchUserProfile(userId)).githubUsername;
  const octokit = await createUserGitHubClient(userId);
  
  let query = `author:${username} type:issue`;
  
  if (state === "open") {
    query += " is:open";
  } else if (state === "closed") {
    query += " is:closed";
  }
  
  const { data } = await octokit.search.issuesAndPullRequests({
    q: query,
    sort: "created",
    order: "desc",
    per_page: limit,
    page,
  });
  
  return {
    issues: data.items.map((item) => ({
      id: item.id,
      number: item.number,
      title: item.title,
      state: item.state,
      repo: item.repository_url?.match(/repos\/(.+)/)?.[1] || "unknown",
      url: item.html_url,
      createdAt: new Date(item.created_at),
      comments: item.comments,
    })),
    totalCount: data.total_count,
  };
}

/**
 * Fetch user's repositories
 */
export async function fetchUserRepos(
  userId: string,
  options: {
    sort?: "stars" | "updated" | "pushed";
    limit?: number;
  } = {}
): Promise<any[]> {
  const { sort = "updated", limit = 30 } = options;
  
  const octokit = await createUserGitHubClient(userId);
  
  const { data } = await octokit.repos.listForAuthenticatedUser({
    sort: sort === "stars" ? "pushed" : sort, // API doesn't support stars sort directly
    direction: "desc",
    per_page: limit,
    type: "owner", // Only repos they own
  });
  
  // Sort by stars if requested
  let repos = data;
  if (sort === "stars") {
    repos = data.sort((a, b) => b.stargazers_count - a.stargazers_count);
  }
  
  return repos.slice(0, limit).map((repo) => ({
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name,
    description: repo.description,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    language: repo.language,
    url: repo.html_url,
    isPrivate: repo.private,
    isFork: repo.fork,
    updatedAt: new Date(repo.updated_at!),
  }));
}

/**
 * Fetch user's recent activity (events)
 */
export async function fetchUserActivity(
  userId: string,
  limit: number = 30
): Promise<any[]> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { githubUsername: true },
  });
  
  const username = user?.githubUsername || (await fetchUserProfile(userId)).githubUsername;
  const octokit = await createUserGitHubClient(userId);
  
  const { data } = await octokit.activity.listPublicEventsForUser({
    username,
    per_page: limit,
  });
  
  // Transform events into readable format
  return data.map((event) => ({
    id: event.id,
    type: event.type,
    repo: event.repo.name,
    createdAt: new Date(event.created_at!),
    // Add specific details based on event type
    details: getEventDetails(event),
  }));
}

/**
 * Extract relevant details from GitHub event
 */
function getEventDetails(event: any): any {
  switch (event.type) {
    case "PushEvent":
      return {
        commits: event.payload.commits?.length || 0,
        branch: event.payload.ref?.replace("refs/heads/", ""),
      };
    case "PullRequestEvent":
      return {
        action: event.payload.action,
        number: event.payload.number,
        title: event.payload.pull_request?.title,
      };
    case "IssuesEvent":
      return {
        action: event.payload.action,
        number: event.payload.issue?.number,
        title: event.payload.issue?.title,
      };
    case "IssueCommentEvent":
      return {
        issueNumber: event.payload.issue?.number,
      };
    case "WatchEvent":
      return { action: "starred" };
    case "ForkEvent":
      return { forkee: event.payload.forkee?.full_name };
    default:
      return {};
  }
}

/**
 * Calculate contribution statistics for a user
 */
export async function calculateUserStats(userId: string): Promise<UserStats> {
  // Fetch all data in parallel
  const [allPRs, mergedPRs, externalPRs, allIssues, repos] = await Promise.all([
    fetchUserPRs(userId, { state: "all", limit: 1 }), // Just for count
    fetchUserPRs(userId, { state: "merged", limit: 1 }),
    fetchUserPRs(userId, { state: "merged", externalOnly: true, limit: 100 }),
    fetchUserIssues(userId, { state: "all", limit: 1 }),
    fetchUserRepos(userId, { limit: 100 }),
  ]);
  
  // Calculate top languages from repos
  const languageCounts: Record<string, number> = {};
  repos.forEach((repo: any) => {
    if (repo.language) {
      languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
    }
  });
  
  const topLanguages = Object.entries(languageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([lang]) => lang);
  
  // Calculate top contributed repos
  const repoCounts: Record<string, number> = {};
  externalPRs.prs.forEach((pr) => {
    repoCounts[pr.repo] = (repoCounts[pr.repo] || 0) + 1;
  });
  
  const topContributedRepos = Object.entries(repoCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([repo]) => repo);
  
  return {
    totalPRsCreated: allPRs.totalCount,
    totalPRsMerged: mergedPRs.totalCount,
    totalExternalPRs: externalPRs.totalCount,
    totalIssuesCreated: allIssues.totalCount,
    totalCodeReviews: 0, // Would need separate API call
    topLanguages,
    topContributedRepos,
  };
}

/**
 * MASTER SYNC FUNCTION
 * 
 * Fetches all user data from GitHub and saves to database.
 * Call this:
 * - On first login
 * - When user clicks "Refresh"
 * - Periodically (every 24 hours)
 */
export async function syncUserGitHubData(userId: string): Promise<void> {
  console.log(`\n🔄 Syncing GitHub data for user ${userId}...\n`);
  
  try {
    // Fetch profile and stats in parallel
    const [profile, stats] = await Promise.all([
      fetchUserProfile(userId),
      calculateUserStats(userId),
    ]);
    
    // Update user in database with all the data
    await prisma.user.update({
      where: { id: userId },
      data: {
        // Profile
        githubId: profile.githubId,
        githubUsername: profile.githubUsername,
        githubBio: profile.bio,
        githubLocation: profile.location,
        githubCompany: profile.company,
        githubWebsite: profile.website,
        githubTwitter: profile.twitter,
        githubFollowers: profile.followers,
        githubFollowing: profile.following,
        githubPublicRepos: profile.publicRepos,
        githubCreatedAt: profile.createdAt,
        
        // Stats
        totalPRsCreated: stats.totalPRsCreated,
        totalPRsMerged: stats.totalPRsMerged,
        totalExternalPRs: stats.totalExternalPRs,
        totalIssuesCreated: stats.totalIssuesCreated,
        totalCodeReviews: stats.totalCodeReviews,
        topLanguages: stats.topLanguages,
        topContributedRepos: stats.topContributedRepos,
        
        // Sync metadata
        lastGithubSync: new Date(),
      },
    });
    
    console.log(`✅ Synced GitHub data for ${profile.githubUsername}`);
    console.log(`   PRs: ${stats.totalPRsCreated} created, ${stats.totalPRsMerged} merged`);
    console.log(`   External contributions: ${stats.totalExternalPRs}`);
    console.log(`   Top languages: ${stats.topLanguages.join(", ")}\n`);
    
  } catch (error) {
    console.error(`❌ Failed to sync GitHub data for user ${userId}:`, error);
    throw error;
  }
}

/**
 * Check if user's GitHub data is stale and needs refresh
 * Data is considered stale if not synced in the last hour
 */
export async function isUserDataStale(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { lastGithubSync: true },
  });
  
  if (!user?.lastGithubSync) {
    return true; // Never synced
  }
  
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  return user.lastGithubSync < oneHourAgo;
}

