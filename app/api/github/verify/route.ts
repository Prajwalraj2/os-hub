/**
 * API Route: Verify GitHub Token
 * 
 * GET /api/github/verify
 * 
 * Tests if the GitHub token is valid and shows:
 * - Username associated with token
 * - Token scopes (permissions)
 * - Rate limit status
 * 
 * Useful for debugging authentication issues.
 */

import { NextResponse } from "next/server";
import { verifyToken, getRateLimit } from "@/lib/github";

export async function GET() {
  try {
    // Verify the token
    const tokenStatus = await verifyToken();
    
    if (!tokenStatus.valid) {
      return NextResponse.json(
        {
          success: false,
          error: "GitHub token is invalid or missing",
          details: tokenStatus.error,
        },
        { status: 401 }
      );
    }
    
    // Get rate limit info
    const rateLimit = await getRateLimit();
    
    return NextResponse.json({
      success: true,
      message: "GitHub token is valid! 🎉",
      
      // Token info
      token: {
        username: tokenStatus.username,
        scopes: tokenStatus.scopes,
      },
      
      // Rate limit status
      rateLimit: {
        core: {
          remaining: rateLimit.core.remaining,
          limit: rateLimit.core.limit,
          resetsAt: rateLimit.core.reset.toISOString(),
        },
        search: {
          remaining: rateLimit.search.remaining,
          limit: rateLimit.search.limit,
          resetsAt: rateLimit.search.reset.toISOString(),
        },
        graphql: {
          remaining: rateLimit.graphql.remaining,
          limit: rateLimit.graphql.limit,
          resetsAt: rateLimit.graphql.reset.toISOString(),
        },
      },
    });
    
  } catch (error) {
    console.error("Token verification error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to verify token",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}



