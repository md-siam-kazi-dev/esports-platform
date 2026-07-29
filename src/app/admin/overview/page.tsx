"use client";

import { Users, Trophy, Wallet, TrendingUp } from "lucide-react";

export default function AdminOverviewPage() {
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="border border-border bg-card rounded-lg p-4 md:p-6">
          <div className="flex items-center gap-2 mb-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
              Total Users
            </p>
          </div>
          <p className="text-2xl md:text-3xl font-bold tabular-nums text-foreground">
            0
          </p>
        </div>

        <div className="border border-border bg-card rounded-lg p-4 md:p-6">
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
              Total Matches
            </p>
          </div>
          <p className="text-2xl md:text-3xl font-bold tabular-nums text-foreground">
            0
          </p>
        </div>

        <div className="border border-border bg-card rounded-lg p-4 md:p-6">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
              Platform Balance
            </p>
          </div>
          <p className="text-2xl md:text-3xl font-bold tabular-nums text-success">
            ৳0.00
          </p>
        </div>

        <div className="border border-border bg-card rounded-lg p-4 md:p-6">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
              Net Profit
            </p>
          </div>
          <p className="text-2xl md:text-3xl font-bold tabular-nums text-foreground">
            ৳0.00
          </p>
        </div>
      </div>
    </div>
  );
}