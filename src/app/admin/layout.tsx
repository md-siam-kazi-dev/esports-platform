"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth";
import { Navbar } from "@/components/navbar";
import { cn } from "@/lib/utils";
import { Loader2, LayoutDashboard, Users, Trophy } from "lucide-react";
import { useEffect, useState } from "react";

const ADMIN_NAV = [
  { href: "/admin/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/player", label: "Players", icon: Users },
  { href: "/admin/match", label: "Matches", icon: Trophy },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Server-side style admin validation via getSession
  const user = session?.user as { role?: string } | undefined;
  const isAdmin = user?.role === "ADMIN";

  // Show loading while checking
  if (!mounted || isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Redirect non-admins
  if (!isAdmin) {
    router.push("/");
    return null;
  }

  return (
    <>
      
      <div className="flex-1">
        {/* Admin sub-navigation */}
        <div className="border-b border-border bg-background">
          <div className="container flex items-center gap-1 px-4">
            {ADMIN_NAV.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                    isActive
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
        <main className="container py-6">{children}</main>
      </div>
    </>
  );
}