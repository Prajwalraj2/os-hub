"use client";

/**
 * Header Component
 * 
 * Shows navigation and login/logout buttons.
 * Displays user avatar when logged in.
 */

import Link from "next/link";

import { useSession, signOut } from "next-auth/react";

export function Header() {
  const { data: session, status } = useSession();

  const isLoading = status === "loading";

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🚀</span>
            <span className="text-xl font-bold text-gray-900">
              OS Hub
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link 
              href="/explore" 
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Explore
            </Link>
            <Link 
              href="/programs" 
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Programs
            </Link>
            <Link 
              href="/alternatives" 
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Alternatives
            </Link>
            <Link 
              href="/events" 
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Events
            </Link>
            <Link 
              href="/company-portals" 
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Companies
            </Link>
            <Link 
              href="/communities" 
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Communities
            </Link>
            <Link 
              href="/blogs" 
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Blogs
            </Link>
          </nav>

          {/* Auth Section */}
          <div className="flex items-center gap-4">
            {isLoading ? (
              // Loading state
              <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse" />
            ) : session?.user ? (
              // Logged in
              <div className="flex items-center gap-4">
                <Link
                  href="/dashboard"
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Dashboard
                </Link>
                {session.user.image && (
                  <Link href="/dashboard">
                    <img
                      src={session.user.image}
                      alt={session.user.name || "User"}
                      width={32}
                      height={32}
                      className="rounded-full hover:ring-2 hover:ring-gray-300 transition-all"
                    />
                  </Link>
                )}
                <button
                  onClick={() => signOut()}
                  className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              // Not logged in - Link to our custom login page
              <Link
                href="/login"
                className="flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 transition-colors"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

