"use client";

import { useEffect } from "react";
import { ThemeProvider } from "next-themes";

// Theme applies to the signed-in app only: leaving it (e.g. to /login) drops the dark class.
export const AppThemeProvider = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => () => document.documentElement.classList.remove("dark"), []);
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="esol-theme" disableTransitionOnChange>
      {children}
    </ThemeProvider>
  );
};
