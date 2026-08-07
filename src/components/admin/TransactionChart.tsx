"use client";

import { apiRequest } from "@/lib/api-client";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ChartPoint {
  date: string;
  deposit: number;
  withdraw: number;
}

// Resolve chart colors from the theme CSS variables so they stay correct in
// dark mode automatically (per DESIGN.md §6.8 — no hardcoded recharts colors).
const COLORS = {
  deposit: "hsl(var(--success))",
  withdraw: "hsl(var(--destructive))",
  grid: "hsl(var(--border))",
  axis: "hsl(var(--muted-foreground))",
};

function formatAmount(value: number): string {
  return `৳${value.toLocaleString("en-BD")}`;
}

function formatDateLabel(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  return d.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
  });
}

function ChartSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-4 w-40 bg-muted rounded" />
      <div className="h-72 bg-muted/40 rounded-lg" />
    </div>
  );
}

export function TransactionChart() {
  const {
    data: chartData,
    isLoading,
    isError,
  } = useQuery<ChartPoint[]>({
    queryKey: ["admin", "transectionchart"],
    queryFn: async () => {
      const res = await apiRequest<ChartPoint[]>(
        "/api/admin/transectionchart",
        { method: "GET" },
      );
      if (!res.success || !res.data) {
        throw new Error(res.error || "Failed to fetch transaction chart data");
      }
      return res.data;
    },
  });

  if (isLoading) {
    return <ChartSkeleton />;
  }

  if (isError) {
    return (
      <div className="border border-destructive/30 bg-destructive/5 rounded-lg p-6 text-center">
        <p className="text-sm text-destructive">
          Failed to load transaction chart data.
        </p>
      </div>
    );
  }

  const data = (chartData ?? []).map((point) => ({
    ...point,
    label: formatDateLabel(point.date),
  }));

  if (data.length === 0) {
    return (
      <div className="border border-border bg-card rounded-lg p-6 text-center">
        <p className="text-sm text-muted-foreground">
          No approved transactions yet.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-border bg-card rounded-lg p-6">
      <h2 className="text-lg font-semibold text-foreground mb-6">
        Deposit & Withdraw Overview
      </h2>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={COLORS.grid}
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: COLORS.axis, fontSize: 12 }}
              axisLine={{ stroke: COLORS.grid }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: COLORS.axis, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value: number) =>
                value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value)
              }
              width={48}
            />
            <Tooltip
              cursor={{ fill: "hsl(var(--muted) / 0.4)" }}
              formatter={(value, name) => [
                formatAmount(Number(value ?? 0)),
                name === "deposit" ? "Deposit" : "Withdraw",
              ]}
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "0.5rem",
                color: "hsl(var(--foreground))",
              }}
              labelStyle={{ color: "hsl(var(--muted-foreground))" }}
            />
            <Legend
              formatter={(value: string) => (
                <span style={{ color: "hsl(var(--muted-foreground))" }}>
                  {value === "deposit" ? "Deposit" : "Withdraw"}
                </span>
              )}
            />
            <Bar
              dataKey="deposit"
              fill={COLORS.deposit}
              radius={[4, 4, 0, 0]}
              maxBarSize={32}
            />
            <Bar
              dataKey="withdraw"
              fill={COLORS.withdraw}
              radius={[4, 4, 0, 0]}
              maxBarSize={32}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
