/**
 * Auth.js Configuration
 * 
 * This file configures GitHub OAuth authentication.
 */

import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "./prisma";

export const { handlers, signIn, signOut, auth } = NextAuth({
  // Use Prisma to store users/sessions in database
  adapter: PrismaAdapter(prisma),
  
  // Required for local development
  trustHost: true,
  
  // Custom pages - use our beautiful login page instead of default
  pages: {
    signIn: "/login",  // Redirect to /login instead of /api/auth/signin
  },
  
  // Authentication providers
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
      // Request additional permissions:
      // - read:user → Read user profile (default)
      // - user:email → Read user's email (default)
      // - public_repo → Access public repos, read contributions, star repos
      authorization: {
        params: {
          scope: "read:user user:email public_repo",
        },
      },
    }),
  ],
  
  // Callbacks to customize behavior
  callbacks: {
    // Add user ID to session
    session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
      }
      return session;
    },
  },
});

