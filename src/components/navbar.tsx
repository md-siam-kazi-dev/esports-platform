"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
// import { authClient } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Sun,
  Moon,
  LogOut,
  Gamepad2,
  LayoutDashboard,
  User,
  Home,
  Trophy,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

export function Navbar() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { data: session, isPending } = authClient.useSession();
  const [mounted, setMounted] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  

  useEffect(() => {
    setMounted(true);
  }, []);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await authClient.signOut();
      toast.success("Logged out");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to log out");
    } finally {
      setIsLoggingOut(false);
    }
  }

  const user = session?.user;
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-14 items-center justify-between">
        {/* Left: Brand */}
        <Link href="/" className="flex items-center gap-2">
          <Gamepad2 className="size-5 text-foreground shrink-0" />
          <span className="text-base font-semibold text-foreground hidden sm:inline">
            Esports Platform
          </span>
        </Link>

        {/* Right: theme toggle + user area */}
        <div className="flex items-center gap-3">
          {mounted && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </Button>
          )}

          {isPending ? (
            /* Skeleton while session loads */
            <div className="size-9 rounded-full bg-muted animate-pulse" />
          ) : user ? (
            /* Authenticated: avatar → dropdown */
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  aria-label="User menu"
                >
                  <Avatar>
                    {user.image && <AvatarImage src={user.image} alt={user.name ?? ""} />}
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8}>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-0.5">
                    <p className="text-sm font-medium">{user.name ?? "Player"}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-[160px]">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/match")}>
                  <Trophy className="size-4" />
                  Matches
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/wallet")}>
                  <Wallet className="size-4" />
                  Wallet
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/profile")}>
                  <User className="size-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="size-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            /* Not authenticated: login button */
            <Link href="/login">
              <Button variant="default" size="sm">
                Sign in
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/match", label: "Match", icon: Trophy },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/profile", label: "Profile", icon: User },
] as const;

/**
 * Floating "island" bottom navigation for mobile (md and below).
 * Sliding active-item highlight pill using Framer Motion layoutId.
 * Only renders when screen is < md breakpoint.
 */
function BottomNav() {
  const pathname = usePathname();

  const activeHref =
    [...NAV_ITEMS]
      .sort((a, b) => b.href.length - a.href.length)
      .find(
        (item) =>
          pathname === item.href || pathname.startsWith(`${item.href}/`)
      )
      ?.href ?? "/";

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 "
    >
      <div
        className={cn(
          "flex items-center gap-1 rounded-full border border-border bg-card/95",
          "px-2 py-2 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-card/80"
        )}
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = href === activeHref;

          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center gap-0.5 rounded-full px-4 py-1.5",
                "text-[11px] font-medium transition-colors duration-150",
                isActive
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-active-pill"
                  className="absolute inset-0 rounded-full bg-primary"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                />
              )}
              <Icon
                className="relative z-10 size-5"
                strokeWidth={isActive ? 2.25 : 1.75}
              />
              <span className="relative z-10">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export { BottomNav };
