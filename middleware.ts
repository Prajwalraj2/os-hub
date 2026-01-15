/**
 * Middleware
 * 
 * ═══════════════════════════════════════════════════════════════════
 * IMPORTANT: WHY WE DON'T CHECK AUTH HERE
 * ═══════════════════════════════════════════════════════════════════
 * 
 * 1. Middleware runs on EDGE RUNTIME (lightweight, fast, global)
 * 2. We use Auth.js + Prisma = sessions stored in DATABASE
 * 3. Prisma requires NODE.JS RUNTIME (not Edge)
 * 4. So we CAN'T access the database from middleware!
 * 
 * Solution: Auth checking is done in the Protected Layout instead,
 * which runs in Node.js and CAN access Prisma/database.
 * 
 * ═══════════════════════════════════════════════════════════════════
 * WHAT MIDDLEWARE CAN BE USED FOR (Future use cases):
 * ═══════════════════════════════════════════════════════════════════
 * 
 * - Rate limiting (using Upstash Redis - works on Edge)
 * - Redirects (e.g., /old-page → /new-page)
 * - A/B testing (route to different pages)
 * - Geo-based routing (show different content per country)
 * - Adding/modifying headers
 * - Bot detection
 * 
 * ═══════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Middleware function - runs on EVERY matched request
 * 
 * @param request - The incoming HTTP request
 * @returns NextResponse - Either modified response or pass-through
 */
export function middleware(request: NextRequest) {
  // Currently, we just pass through all requests
  // Auth protection is handled by app/(protected)/layout.tsx
  // 
  // Why? Because:
  // - layout.tsx runs in Node.js (can use Prisma)
  // - middleware runs in Edge (cannot use Prisma)
  
  return NextResponse.next(); // Pass request to the next handler
}

/**
 * Matcher Configuration
 * 
 * Defines WHICH routes the middleware runs on.
 * Routes NOT matching this pattern will skip middleware entirely.
 * 
 * Current pattern explanation:
 * /((?!_next/static|_next/image|favicon.ico).*)
 * 
 * This means: Run on ALL routes EXCEPT:
 * - /_next/static/* (Next.js static files like JS, CSS)
 * - /_next/image/* (Next.js optimized images)
 * - /favicon.ico (browser icon)
 * 
 * These are excluded because they're static assets that don't need
 * any middleware processing.
 */
export const config = {
  matcher: [
    // Skip Next.js internal routes and static files
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
