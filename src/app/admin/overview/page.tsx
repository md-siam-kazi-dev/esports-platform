"use client";

import { Users, Trophy, Wallet, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";

interface OverviewData {
  totalUsers: number;
  totalMatches: number;
  platformBalance: number;
  totalDeposit: number;
  totalWithdraw: number;
}

function formatCurrency(value: number | undefined) {
  return `৳${Number(value || 0).toFixed(2)}`;
}

function StatCard({
  icon: Icon,
  label,
  value,
  valueClassName,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="border border-border bg-card rounded-lg p-4 md:p-6">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
          {label}
        </p>
      </div>
      <p
        className={`text-2xl md:text-3xl font-bold tabular-nums text-foreground ${valueClassName ?? ""}`}
      >
        {value}
      </p>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="border border-border bg-card rounded-lg p-4 md:p-6 animate-pulse">
      <div className="h-4 w-24 bg-muted rounded mb-3" />
      <div className="h-8 w-20 bg-muted rounded" />
    </div>
  );
}

export default function AdminOverviewPage() {
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery<OverviewData>({
    queryKey: ["admin", "overview"],
    queryFn: async () => {
      const res = await apiRequest<OverviewData>("/api/admin/getoverview", {
        method: "GET",
      });
      if (!res.success || !res.data) {
        throw new Error(res.error || "Failed to fetch overview");
      }
      return res.data;
    },
  });

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          Admin Overview
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Platform statistics and management
        </p>
      </div>

      {isError ? (
        <div className="border border-border bg-card rounded-lg p-8 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Failed to load overview data
          </p>
          <button
            onClick={() => refetch()}
            className="text-sm font-medium text-primary underline underline-offset-4"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {isLoading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : (
            <>
              <StatCard
                icon={Users}
                label="Total Users"
                value={String(data?.totalUsers ?? 0)}
              />
              <StatCard
                icon={Trophy}
                label="Total Matches"
                value={String(data?.totalMatches ?? 0)}
              />
              <StatCard
                icon={Wallet}
                label="Platform Balance"
                value={formatCurrency(data?.platformBalance)}
                valueClassName="text-success"
              />
              <StatCard
                icon={ArrowDownCircle}
                label="Total Deposit"
                value={formatCurrency(data?.totalDeposit)}
                valueClassName="text-success"
              />
              <StatCard
                icon={ArrowUpCircle}
                label="Total Withdraw"
                value={formatCurrency(data?.totalWithdraw)}
                valueClassName="text-destructive"
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
