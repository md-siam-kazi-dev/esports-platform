"use client";

import { TransactionChart } from "@/components/admin/TransactionChart";
import { Activity, DollarSign, TrendingUp, Users } from "lucide-react";

export default function AdminAnalyticsPage() {
  const stats = [
    {
      label: "Total Revenue",
      value: "৳12,500.00",
      icon: DollarSign,
      change: "+15%",
      changeType: "positive",
    },
    {
      label: "Total Payouts",
      value: "৳8,200.00",
      icon: Activity,
      change: "+8%",
      changeType: "positive",
    },
    {
      label: "Net Profit",
      value: "৳4,300.00",
      icon: TrendingUp,
      change: "+22%",
      changeType: "positive",
    },
    {
      label: "Active Users",
      value: "156",
      icon: Users,
      change: "+12%",
      changeType: "positive",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          Analytics
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Platform performance and financial insights
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="border border-border bg-card rounded-lg p-4 md:p-6"
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                  {stat.label}
                </p>
              </div>
              <p className="text-2xl md:text-3xl font-bold tabular-nums text-foreground">
                {stat.value}
              </p>
              <p
                className={`text-xs mt-1 ${
                  stat.changeType === "positive"
                    ? "text-success"
                    : "text-destructive"
                }`}
              >
                {stat.change} vs last month
              </p>
            </div>
          );
        })}
      </div>

      {/* Deposit & Withdraw Chart */}
      <TransactionChart />

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border border-border bg-card rounded-lg p-4">
          <h3 className="text-sm font-medium text-foreground mb-2">
            Avg. Entry Fee
          </h3>
          <p className="text-2xl font-bold tabular-nums text-foreground">
            ৳25.00
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Across all matches
          </p>
        </div>
        <div className="border border-border bg-card rounded-lg p-4">
          <h3 className="text-sm font-medium text-foreground mb-2">
            Avg. Payout
          </h3>
          <p className="text-2xl font-bold tabular-nums text-foreground">
            ৳85.00
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Per winning player
          </p>
        </div>
        <div className="border border-border bg-card rounded-lg p-4">
          <h3 className="text-sm font-medium text-foreground mb-2">
            Match Completion
          </h3>
          <p className="text-2xl font-bold tabular-nums text-foreground">94%</p>
          <p className="text-xs text-muted-foreground mt-1">
            Of all created matches
          </p>
        </div>
      </div>
    </div>
  );
}
