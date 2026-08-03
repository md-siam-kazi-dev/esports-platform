"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Trophy } from "lucide-react";
import { PrizeDistributionModal } from "@/components/matches/PrizeDistributionModal";

export default function MatchesPage() {
  const [prizeOpen, setPrizeOpen] = useState(false);

  const matches = [
    { id: 1, title: "Match #1", mode: "SOLO", gameMode: "Battle Royale", entryFee: 1000, prizePool: 5000, slots: "0/48", status: "UPCOMING" },
    { id: 2, title: "Match #2", mode: "DUO", gameMode: "Battle Royale", entryFee: 2000, prizePool: 8000, slots: "24/48", status: "UPCOMING" },
    { id: 3, title: "Match #3", mode: "SQUAD", gameMode: "Clash Squad", entryFee: 5000, prizePool: 20000, slots: "48/48", status: "FULL" },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          Matches
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Browse and join upcoming Free Fire matches
        </p>
      </div>

      <div className="relative max-w-md mx-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search matches..." className="pl-9 w-full" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {matches.map((match) => (
          <div
            key={match.id}
            className="border border-border bg-card rounded-lg p-4 md:p-6"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                {match.mode}
              </span>
              <span className="text-xs text-muted-foreground">
                {match.gameMode}
              </span>
            </div>
            <h3 className="text-base md:text-lg font-semibold text-foreground">
              {match.title}
            </h3>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Entry Fee</span>
                <span className="tabular-nums font-medium text-foreground">
                  ৳{match.entryFee.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Prize Pool</span>
                <span className="tabular-nums font-medium text-success">
                  ৳{match.prizePool.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Slots</span>
                <span className="tabular-nums text-foreground">
                  {match.slots}
                </span>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <Button
                variant="outline"
                className="w-full"
                size="sm"
                onClick={() => setPrizeOpen(true)}
              >
                <Trophy className="h-4 w-4 text-success" />
                Prize Distribution
              </Button>
              <Link href={`/matches/${match.id}`} className="block">
                <Button variant="success" className="w-full" size="sm" disabled={match.status === "FULL"}>
                  {match.status === "FULL" ? "Match Full" : "Join Match"}
                </Button>
              </Link>
            </div>
          </div>
        ))}
      </div>

      <PrizeDistributionModal open={prizeOpen} onOpenChange={setPrizeOpen} />
    </div>
  );
}
