/**
 * GitHub API Client
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * This file sets up the GitHub API client using Octokit.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * WHY OCTOKIT?
 * - Official GitHub API client (maintained by GitHub)
 * - TypeScript support out of the box
 * - Handles authentication automatically
 * - Has plugins for rate limiting and retries
 * 
 * RATE LIMITS:
 * - Unauthenticated: 60 requests/hour (useless)
 * - Authenticated: 5,000 requests/hour (what we use)
 * - That's ~83 requests/minute, or ~1.4 requests/second
 * 
 * WE USE BOTH REST AND GRAPHQL:
 * - REST: Simple operations (get one repo, search)
 * - GraphQL: Batch operations (get multiple repos with all their data in one request)
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Octokit } from "@octokit/rest";
import { throttling } from "@octokit/plugin-throttling";
import { retry } from "@octokit/plugin-retry";
import { graphql } from "@octokit/graphql";

// ═══════════════════════════════════════════════════════════════════════════
// Create Enhanced Octokit with Plugins
// ═══════════════════════════════════════════════════════════════════════════

/**
 * ThrottledOctokit combines the base Octokit with:
 * - throttling: Automatically waits when hitting rate limits
 * - retry: Automatically retries failed requests (network errors, 5xx)
 */
const ThrottledOctokit = Octokit.plugin(throttling, retry);

// ═══════════════════════════════════════════════════════════════════════════
// REST API Client
// ═══════════════════════════════════════════════════════════════════════════

/**
 * GitHub REST API Client
 * 
 * Use this for:
 * - Fetching a single repository
 * - Searching repositories
 * - Getting repository statistics
 * - Any simple GET/POST operations
 * 
 * Example usage:
 *   const repo = await github.repos.get({ owner: 'vercel', repo: 'next.js' });
 *   const issues = await github.issues.listForRepo({ owner, repo, labels: 'good first issue' });
 */
export const github = new ThrottledOctokit({
  // Authentication - uses your Personal Access Token
  auth: process.env.GITHUB_TOKEN,
  
  // Throttling configuration - handles rate limits gracefully
  throttle: {
    // Called when we hit the rate limit
    onRateLimit: (retryAfter, options, octokit, retryCount) => {
      // Log warning
      console.warn(
        `⚠️ Rate limit hit for ${options.method} ${options.url}. ` +
        `Waiting ${retryAfter} seconds...`
      );
      
      // Retry up to 2 times when rate limited
      if (retryCount < 2) {
        console.log(`🔄 Retrying after ${retryAfter} seconds...`);
        return true; // Return true to retry
      }
      return false; // Don't retry after 2 attempts
    },
    
    // Called when we hit secondary rate limits (abuse detection)
    onSecondaryRateLimit: (retryAfter, options, octokit, retryCount) => {
      console.warn(
        `⚠️ Secondary rate limit hit for ${options.method} ${options.url}. ` +
        `This usually means too many concurrent requests.`
      );
      
      // Retry once for secondary limits
      if (retryCount < 1) {
        return true;
      }
      return false;
    },
  },
  
  // Retry configuration - handles network errors
  retry: {
    doNotRetry: ["429"], // Don't retry rate limit errors (throttling handles those)
  },
});

// ═══════════════════════════════════════════════════════════════════════════
// GraphQL API Client
// ═══════════════════════════════════════════════════════════════════════════

/**
 * GitHub GraphQL API Client
 * 
 * WHY GRAPHQL?
 * - REST: 1 request per resource (10 repos = 10 requests)
 * - GraphQL: 1 request for ALL resources (10 repos = 1 request)
 * 
 * This is CRITICAL for staying within rate limits!
 * 
 * Example usage:
 *   const { repository } = await githubGraphQL(`
 *     query {
 *       repository(owner: "vercel", name: "next.js") {
 *         name
 *         stargazerCount
 *         issues(first: 10, labels: ["good first issue"]) {
 *           nodes { title }
 *         }
 *       }
 *     }
 *   `);
 */
export const githubGraphQL = graphql.defaults({
  headers: {
    authorization: `token ${process.env.GITHUB_TOKEN}`,
  },
});

// ═══════════════════════════════════════════════════════════════════════════
// Helper Functions
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Check remaining API rate limit
 * 
 * Useful to check before starting a big sync operation.
 * Returns: { limit: 5000, remaining: 4532, reset: Date }
 */
export async function getRateLimit() {
  const { data } = await github.rateLimit.get();
  
  return {
    // Core API limits (what we mostly use)
    core: {
      limit: data.resources.core.limit,           // Total allowed (5000)
      remaining: data.resources.core.remaining,   // How many left
      reset: new Date(data.resources.core.reset * 1000), // When it resets
    },
    // Search API limits (separate, 30/min)
    search: {
      limit: data.resources.search.limit,
      remaining: data.resources.search.remaining,
      reset: new Date(data.resources.search.reset * 1000),
    },
    // GraphQL limits (may not exist for all token types)
    graphql: {
      limit: data.resources.graphql?.limit ?? 5000,
      remaining: data.resources.graphql?.remaining ?? 5000,
      reset: new Date((data.resources.graphql?.reset ?? Date.now() / 1000) * 1000),
    },
  };
}

/**
 * Parse GitHub repository full name into owner and repo
 * Example: "vercel/next.js" → { owner: "vercel", repo: "next.js" }
 */
export function parseFullName(fullName: string): { owner: string; repo: string } {
  const [owner, repo] = fullName.split("/");
  return { owner, repo };
}

/**
 * Check if the GitHub token is valid
 * Useful for debugging authentication issues
 */
export async function verifyToken(): Promise<{
  valid: boolean;
  username?: string;
  scopes?: string[];
  error?: string;
}> {
  try {
    const { data, headers } = await github.users.getAuthenticated();
    
    return {
      valid: true,
      username: data.login,
      // GitHub returns scopes in response headers
      scopes: (headers["x-oauth-scopes"] as string)?.split(", ") || [],
    };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// User-Authenticated Client
// ═══════════════════════════════════════════════════════════════════════════

// Import prisma for database access
import { prisma } from "./prisma";

/**
 * Create an Octokit client authenticated as a specific user
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * This uses the user's OAuth access_token (stored when they logged in)
 * to make API calls on their behalf.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * WHY DO WE NEED THIS?
 * - The main `github` client uses our app's token (GITHUB_TOKEN)
 * - To fetch a USER's data (their PRs, private repos, etc.), we need THEIR token
 * - When they log in with GitHub OAuth, we store their access_token
 * - This function creates a client using that stored token
 * 
 * Example:
 *   const userOctokit = await createUserGitHubClient(userId);
 *   const { data } = await userOctokit.users.getAuthenticated();
 *   // Returns the logged-in user's profile
 * 
 * @param userId - Our database user ID (not GitHub's user ID)
 * @returns Octokit client authenticated as that user
 */
export async function createUserGitHubClient(userId: string) {
  // Find the user's GitHub account in our database
  const account = await prisma.account.findFirst({
    where: {
      userId: userId,
      provider: "github",
    },
    select: {
      access_token: true,
    },
  });

  // If no account found or no token, throw error
  if (!account?.access_token) {
    throw new Error("User has no GitHub access token. Please log in again.");
  }

  // Create and return Octokit client with user's token
  return new ThrottledOctokit({
    auth: account.access_token,
    
    // Same throttling config as main client
    throttle: {
      onRateLimit: (retryAfter, options, octokit, retryCount) => {
        console.warn(`⚠️ User rate limit hit. Waiting ${retryAfter}s...`);
        return retryCount < 2;
      },
      onSecondaryRateLimit: (retryAfter, options, octokit, retryCount) => {
        console.warn(`⚠️ User secondary rate limit hit.`);
        return retryCount < 1;
      },
    },
  });
}

/**
 * Create a GraphQL client authenticated as a specific user
 * Used for fetching contribution calendars and batch data
 */
export async function createUserGraphQLClient(userId: string) {
  const account = await prisma.account.findFirst({
    where: {
      userId: userId,
      provider: "github",
    },
    select: {
      access_token: true,
    },
  });

  if (!account?.access_token) {
    throw new Error("User has no GitHub access token. Please log in again.");
  }

  return graphql.defaults({
    headers: {
      authorization: `token ${account.access_token}`,
    },
  });
}



