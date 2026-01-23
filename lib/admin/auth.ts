/**
 * Admin Authentication Helper
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Provides admin-specific authentication functions for API routes.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Usage in API routes:
 * 
 *   import { requireAdmin } from "@/lib/admin/auth";
 *   
 *   export async function GET() {
 *     const admin = await requireAdmin();
 *     if (admin.error) return admin.error;
 *     
 *     // admin.user is the authenticated admin user
 *     const userId = admin.user.id;
 *   }
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Admin user type returned after authentication
export interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: string;
  githubUsername: string | null;
}

// Result type for requireAdmin function
type AdminCheckResult = 
  | { success: true; user: AdminUser; error?: never }
  | { success: false; error: NextResponse; user?: never };

/**
 * Check if user is authenticated and is an admin
 * 
 * Returns either:
 * - { success: true, user: AdminUser } - User is an admin
 * - { success: false, error: NextResponse } - Not authenticated or not admin
 * 
 * @example
 * const admin = await requireAdmin();
 * if (!admin.success) return admin.error;
 * console.log(admin.user.id);
 */
export async function requireAdmin(): Promise<AdminCheckResult> {
  try {
    // Get session from Auth.js
    const session = await auth();
    
    // Check if logged in
    if (!session?.user?.id) {
      return {
        success: false,
        error: NextResponse.json(
          { 
            success: false, 
            error: "Unauthorized", 
            message: "You must be logged in to access this resource" 
          },
          { status: 401 }
        ),
      };
    }
    
    // Get user with role from database
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        role: true,
        githubUsername: true,
      },
    });
    
    // User not found in database
    if (!user) {
      return {
        success: false,
        error: NextResponse.json(
          { 
            success: false, 
            error: "Unauthorized", 
            message: "User not found" 
          },
          { status: 401 }
        ),
      };
    }
    
    // Check if admin
    if (user.role !== "admin") {
      return {
        success: false,
        error: NextResponse.json(
          { 
            success: false, 
            error: "Forbidden", 
            message: "You do not have admin privileges" 
          },
          { status: 403 }
        ),
      };
    }
    
    // Success! User is an admin
    return {
      success: true,
      user: {
        id: user.id,
        email: user.email || "",
        name: user.name,
        image: user.image,
        role: user.role,
        githubUsername: user.githubUsername,
      },
    };
    
  } catch (error) {
    console.error("Admin auth check failed:", error);
    
    return {
      success: false,
      error: NextResponse.json(
        { 
          success: false, 
          error: "Internal Server Error", 
          message: "Authentication check failed" 
        },
        { status: 500 }
      ),
    };
  }
}

/**
 * Simple boolean check if current user is admin
 * Useful for non-API contexts
 */
export async function isAdmin(): Promise<boolean> {
  try {
    const session = await auth();
    if (!session?.user?.id) return false;
    
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });
    
    return user?.role === "admin";
  } catch {
    return false;
  }
}

/**
 * Get current admin user or null
 * Useful when you want the user data without throwing errors
 */
export async function getAdminUser(): Promise<AdminUser | null> {
  const result = await requireAdmin();
  return result.success ? result.user : null;
}


