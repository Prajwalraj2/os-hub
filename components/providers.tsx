"use client";

/**
 * App Providers
 * 
 * Wraps the app with necessary context providers.
 * - SessionProvider: Makes auth session available to all components
 */

import { SessionProvider } from "next-auth/react";

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}

