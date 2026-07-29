"use client";

import {
  TrendingUp,
  Users,
  Wallet,
  DollarSign,
  Activity,
} from "lucide-react";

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

  const monthlyData = [
    { month: "Jan", revenue: 1200, payouts: 800, profit: 400 },
    { month: "Feb", revenue: 1500, payouts: 900, profit: 600 },
    { month: "Mar", revenue: 1800, payouts: 1100, profit: 700 },
    { month: "Apr", revenue: 1600, payouts: 1000, profit: 600 },
    { month: "May", revenue: 2100, payouts: 1300, profit: 800 },
    { month: "Jun", revenue: 2500, payouts: 1500, profit: 1000 },
  ];

  const maxValue = Math.max(...monthlyData.map((d) => d.revenue));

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

      {/* Monthly Chart */}
      <div className="border border-border bg-card rounded-lg p-6">
        <h2 className="text-lg font-semibold text-foreground mb-6">
          Monthly Financial Overview
        </h2>
        <div className="space-y-4">
          {monthlyData.map((data) => (
            <div key={data.month} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground font-medium w-10">
                  {data.month}
                </span>
                <div className="flex-1 mx-4 space-y-1">
                  {/* Revenue bar */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground w-12">
                      Revenue
                    </span>
                    <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{
                          width: `${(data.revenue / maxValue) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs tabular-nums text-foreground w-16 text-right">
                      ৳{data.revenue}
                    </span>
                  </div>
                  {/* Payouts bar */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground w-12">
                      Payouts
                    </span>
                    <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-warning rounded-full transition-all"
                        style={{
                          width: `${(data.payouts / maxValue) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs tabular-nums text-foreground w-16 text-right">
                      ৳{data.payouts}
                    </span>
                  </div>
                  {/* Profit bar */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground w-12">
                      Profit
                    </span>
                    <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-success rounded-full transition-all"
                        style={{
                          width: `${(data.profit / maxValue) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs tabular-nums text-foreground w-16 text-right">
                      ৳{data.profit}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-6 mt-6 pt-4 border-t border-border">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-primary" />
            <span className="text-xs text-muted-foreground">Revenue</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-warning" />
            <span className="text-xs text-muted-foreground">Payouts</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-success" />
            <span className="text-xs text-muted-foreground">Profit</span>
          </div>
        </div>
      </div>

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
          <p className="text-2xl font-bold tabular-nums text-foreground">
            94%
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Of all created matches
          </p>
        </div>
      </div>
    </div>
  );
}