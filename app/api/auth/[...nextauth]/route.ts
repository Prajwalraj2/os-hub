/**
 * Auth.js API Route
 * 
 * Handles all auth endpoints:
 * - /api/auth/signin
 * - /api/auth/signout
 * - /api/auth/callback/github
 * - /api/auth/session
 */

import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;

