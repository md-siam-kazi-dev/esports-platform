"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Search, Filter, Trophy } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSession } from "@/lib/auth-client";

export default function ResultPage() {
  const { data: session, isPending } = useSession();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isPending) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const results = [
    { id: 1, match: "Match #1", mode: "SOLO", placement: 1, kills: 12, prize: 5000, date: "2024-01-15" },
    { id: 2, match: "Match #2", mode: "DUO", placement: 3, kills: 8, prize: 2000, date: "2024-01-14" },
    { id: 3, match: "Match #3", mode: "SQUAD", placement: 5, kills: 5, prize: 0, date: "2024-01-13" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Match Results
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            View completed match results and payouts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search results..." className="pl-9 w-48" />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Match</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Mode</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Placement</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Kills</th>
              <th className="text-right p-4 text-sm font-medium text-muted-foreground">Prize</th>
              <th className="text-right p-4 text-sm font-medium text-muted-foreground">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {results.map((result) => (
              <tr key={result.id} className="hover:bg-muted/50 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-warning" />
                    <span className="text-sm font-medium text-foreground">{result.match}</span>
                  </div>
                </td>
                <td className="p-4">
                  <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                    {result.mode}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`text-sm font-medium tabular-nums ${
                    result.placement === 1 ? "text-warning" :
                    result.placement === 2 ? "text-muted-foreground" :
                    result.placement === 3 ? "text-orange-500" :
                    "text-foreground"
                  }`}>
                    #{result.placement}
                  </span>
                </td>
                <td className="p-4 text-sm tabular-nums text-foreground">{result.kills}</td>
                <td className={`p-4 text-sm font-medium tabular-nums text-right ${
                  result.prize > 0 ? "text-success" : "text-muted-foreground"
                }`}>
                  {result.prize > 0 ? `৳${(result.prize / 100).toFixed(2)}` : "—"}
                </td>
                <td className="p-4 text-sm text-muted-foreground text-right">{result.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}