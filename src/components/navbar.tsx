"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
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
   ClipboardList,
   Users,
   ArrowUpCircle,
   ArrowDownCircle,
   LineChart,
   LogIn,
   UserPlus,
   Menu,
   X
  } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { authClient, useSession } from "@/lib/auth-client";
import { auth } from "@/lib/auth";
// import { User } from "better-auth/types";

// --- Navigation Configurations ---

const PUBLIC_NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/result", label: "Result", icon: ClipboardList },
  { href: "/signin", label: "Sign In", icon: LogIn },
  { href: "/signup", label: "Sign Up", icon: UserPlus },
] as const;

const USER_NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/match", label: "Match", icon: Trophy },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/result", label: "Result", icon: ClipboardList },
  { href: "/profile", label: "Profile", icon: User },
] as const;

const ADMIN_NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/admin/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/match", label: "Match", icon: Trophy },
  { href: "/admin/player", label: "Player", icon: Users },
  { href: "/admin/withdraw", label: "Withdraw", icon: ArrowUpCircle },
  { href: "/admin/deposit", label: "Deposit", icon: ArrowDownCircle },
  { href: "/admin/analytics", label: "Analytics", icon: LineChart },
] as const;

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { data: session, isPending } = authClient.useSession();
  const [mounted, setMounted] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    
  }, []);

  // Close mobile admin menu on Escape key or window resize to desktop
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileMenuOpen]);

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

  const user:any = session?.user;
  const isAdmin = user?.role === "admin";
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
      <div className="container flex h-14 items-center justify-between gap-4">
        {/* Left: Brand */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <Gamepad2 className="size-5 text-foreground" />
          <span className="text-base font-semibold text-foreground hidden sm:inline">
            Esports Platform
          </span>
        </Link>

        {/* Center: Admin Top Navigation (Only visible for admins) */}
        {!isPending && isAdmin && (
          <nav className="hidden xl:flex flex-1 items-center justify-center gap-1 overflow-x-auto">
            {ADMIN_NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap",
                    isActive
                      ? "bg-secondary text-secondary-foreground"
                      : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right: theme toggle + user area */}
        <div className="flex items-center gap-3 shrink-0 ml-auto md:ml-0">
          {/* Hamburger menu for admin navigation on small devices */}
          {isAdmin && (
            <Button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              size="icon"
              variant="ghost"
              className="xl:hidden"
              aria-label="Toggle admin menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="size-4" />
              ) : (
                <Menu className="size-4" />
              )}
            </Button>
          )}
          {mounted && (
            <Button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              size="icon"
              variant="ghost"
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
            <div className="size-9 rounded-full bg-muted animate-pulse" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  aria-label="User menu"
                >
                  <Avatar>
                    {user.image && (
                      <AvatarImage src={user.image} alt={user.name ?? ""} />
                    )}
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8}>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-0.5">
                    <p className="text-sm font-medium">
                      {user.name ?? "Player"}
                      {isAdmin && (
                        <span className="ml-2 text-[10px] uppercase bg-primary text-primary-foreground px-1.5 py-0.5 rounded-sm">
                          Admin
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground truncate max-w-[160px]">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                
                {/* Standard User Dropdown Links */}
                {!isAdmin && (
                  <>
                    <DropdownMenuItem onClick={() => router.push("/match")}>
                      <Trophy className="mr-2 size-4" />
                      Matches
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push("/wallet")}>
                      <Wallet className="mr-2 size-4" />
                      Wallet
                    </DropdownMenuItem>
                  </>
                )}
                
                <DropdownMenuItem onClick={() => router.push("/profile")}>
                  <User className="mr-2 size-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  disabled={isLoggingOut}
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 size-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/signin">
              <Button size="sm" variant="success">
                Sign in
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile admin navigation dropdown */}
      {isAdmin && (
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-x-0 top-14 bottom-0 z-40 bg-black/30"
                onClick={() => setMobileMenuOpen(false)}
              />
              <motion.nav
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="absolute top-full left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
              >
                <div className="container flex flex-col gap-1 py-2">
                  {ADMIN_NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                          isActive
                            ? "bg-secondary text-secondary-foreground"
                            : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                        )}
                      >
                        <Icon className="size-4" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </motion.nav>
            </>
          )}
        </AnimatePresence>
      )}
    </header>
  );
}

/**
 * Floating "island" bottom navigation.
 * Removed md:hidden so it shows on all devices.
 * Shows Public routes if no session, User routes if logged in (except Admin).
 */
export function BottomNav() {
  const { data: session , isPending } = useSession();
  const pathname = usePathname();
   const user :any= session?.user;
  // 1. Hide completely while loading
  if (isPending) return null;

  const role = user?.role;

  // 2. Hide completely if user is an admin
  if (role === "admin") return ;

  // 3. Determine which nav items to show based on session presence
  const navItems = session ? USER_NAV_ITEMS : PUBLIC_NAV_ITEMS;

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4"
    >
      <div
        className={cn(
          "flex items-center gap-1 rounded-full border border-border bg-card/95",
          "px-2 py-2 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-card/80"
        )}
      >
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center w-14 h-12 rounded-full text-xs font-medium transition-colors hover:text-foreground",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-active"
                  className="absolute inset-0 bg-primary/10 rounded-full"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <Icon className="size-5 relative z-10 mb-1" />
              <span className="relative z-10 text-[10px] leading-none">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}