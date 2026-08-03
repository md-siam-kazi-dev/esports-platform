"use client";

import { useTheme } from "next-themes";
import { Toaster as SonnerToaster } from "sonner";

export function ThemeToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <SonnerToaster
      position="top-center"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      closeButton={true}
    />
  );
}