"use client";

import { Wallet, ArrowDownLeft, ArrowUpRight, Trophy, Gamepad2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSession } from "@/lib/auth-client";

type ProfileUser = {
  id: string;
  name?: string;
  email: string;
  avatarUrl?: string;
  ffScreenshotUrl?: string;
  ffUid?: string;
  ffIgn?: string;
  verificationStatus?: string;
  role?: string;
  walletBalance?: number;
  totalDeposit?: number;
  totalWithdraw?: number;
  totalWinMoney?: number;
  totalMatch?: number;
  createdAt?: string;
};

function formatNumber(value: number | undefined) {
  return (value ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function formatDate(value: string | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// ---------------------------------------------------------------------------
// Skeleton Loading
// ---------------------------------------------------------------------------

function ProfileSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading profile">
      {/* Page header */}
      <div className="space-y-2">
        <div className="h-8 w-32 rounded-md bg-muted animate-pulse" />
        <div className="h-4 w-48 rounded bg-muted animate-pulse" />
      </div>

      {/* Profile header card */}
      <div className="border border-border bg-card rounded-lg overflow-hidden">
        <div className="h-56 md:h-72 bg-muted animate-pulse" />
        <div className="px-6 pb-6">
          <div className="-mt-16 flex flex-col items-center gap-3">
            <div className="h-24 w-24 rounded-full bg-muted ring-4 ring-card animate-pulse" />
            <div className="flex flex-col items-center gap-2">
              <div className="h-5 w-40 rounded bg-muted animate-pulse" />
              <div className="h-4 w-56 rounded bg-muted animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      {/* Wallet stats grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="border border-border bg-card rounded-lg p-4 space-y-3"
          >
            <div className="h-3 w-20 rounded bg-muted animate-pulse" />
            <div className="h-6 w-24 rounded bg-muted animate-pulse" />
          </div>
        ))}
      </div>

      {/* Account details card */}
      <div className="border border-border bg-card rounded-lg p-6 space-y-4">
        <div className="h-5 w-36 rounded bg-muted animate-pulse" />
        <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 w-24 rounded bg-muted animate-pulse" />
              <div className="h-4 w-40 rounded bg-muted animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return <ProfileSkeleton />;
  }

  const user = session?.user as ProfileUser | undefined;
  const initials = user?.name
    ? user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  const stats = [
    {
      label: "Balance",
      value: `৳ ${formatNumber(user?.walletBalance)}`,
      icon: Wallet,
      accent: "text-emerald-500",
    },
    {
      label: "Total Deposit",
      value: `৳ ${formatNumber(user?.totalDeposit)}`,
      icon: ArrowDownLeft,
      accent: "text-sky-500",
    },
    {
      label: "Total Withdraw",
      value: `৳ ${formatNumber(user?.totalWithdraw)}`,
      icon: ArrowUpRight,
      accent: "text-amber-500",
    },
    {
      label: "Total Winnings",
      value: `৳ ${formatNumber(user?.totalWinMoney)}`,
      icon: Trophy,
      accent: "text-violet-500",
    },
    {
      label: "Total Matches",
      value: formatNumber(user?.totalMatch),
      icon: Gamepad2,
      accent: "text-rose-500",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Profile</h1>
        <p className="text-sm text-muted-foreground mt-1">Your account overview</p>
      </div>

      {/* Profile Header */}
      <div className="border border-border bg-card rounded-lg overflow-hidden">
        <div className="relative h-56 md:h-72 bg-gradient-to-r from-primary/20 to-primary/5">
          {user?.ffScreenshotUrl ? (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${user.ffScreenshotUrl})` }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/5" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
        </div>
        <div className="px-6 pb-6">
          <div className="-mt-16 flex flex-col items-center gap-3">
            <Avatar className="h-24 w-24 ring-4 ring-card">
              {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name ?? ""} />}
              <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col items-center gap-1.5 text-center">
              <div className="flex items-center gap-2 flex-wrap justify-center">
                <p className="text-lg font-semibold text-foreground">{user?.name}</p>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium capitalize text-primary">
                  {user?.role ?? "user"}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                    user?.verificationStatus === "approved"
                      ? "bg-emerald-500/10 text-emerald-500"
                      : user?.verificationStatus === "rejected"
                        ? "bg-rose-500/10 text-rose-500"
                        : "bg-amber-500/10 text-amber-500"
                  }`}
                >
                  {user?.verificationStatus ?? "pending"}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Wallet Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="border border-border bg-card rounded-lg p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{stat.label}</span>
                <Icon className={`h-4 w-4 ${stat.accent}`} />
              </div>
              <p className="text-lg font-semibold text-foreground">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Account Details */}
      <div className="border border-border bg-card rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Account Details</h2>

        <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Free Fire UID</p>
            <p className="text-sm font-medium text-foreground">{user?.ffUid || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Free Fire IGN</p>
            <p className="text-sm font-medium text-foreground">{user?.ffIgn || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Member Since</p>
            <p className="text-sm font-medium text-foreground">{formatDate(user?.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="text-sm font-medium text-foreground">{user?.email || "—"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
