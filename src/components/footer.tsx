"use client";

import Link from "next/link";
import { Gamepad2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background mt-auto">
      <div className="container mx-auto px-4 py-6 md:py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Gamepad2 className="size-4 text-foreground" />
            <span className="text-sm font-semibold text-foreground">
              Esports Platform
            </span>
          </Link>

          {/* Links */}
          <nav className="flex items-center gap-4 text-xs text-muted-foreground">
            <Link href="/matches" className="hover:text-foreground transition-colors">
              Matches
            </Link>
            <Link href="/result" className="hover:text-foreground transition-colors">
              Results
            </Link>
            <Link href="/signin" className="hover:text-foreground transition-colors">
              Sign In
            </Link>
          </nav>

          {/* Copyright */}
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Esports Platform. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}