"use client";

/**
 * App Providers
 *
 * Wraps the app with necessary context providers.
 * - SessionProvider: makes the auth session available to all components
 * - ThemeProvider (next-themes): light/dark theme via a `class` on <html>
 */

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        {children}
      </ThemeProvider>
    </SessionProvider>
  );
}
