"use client";

import { useEffect, useState } from "react";
// import { authClient } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Loader2, Trophy, Search, Filter } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { useSession } from "@/lib/auth-client";
import { PrizeDistributionModal } from "@/components/matches/PrizeDistributionModal";

export default function MatchPage() {
  const { data: session, isPending } = useSession();
  const [mounted, setMounted] = useState(false);
  const [prizeOpen, setPrizeOpen] = useState(false);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Matches
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Browse and join upcoming Free Fire matches
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search matches..." className="pl-9 w-48" />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Match Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="border border-border bg-card rounded-lg p-4 md:p-6"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                SOLO
              </span>
              <span className="text-xs text-muted-foreground">
                Battle Royale
              </span>
            </div>
            <h3 className="text-base md:text-lg font-semibold text-foreground">
              Match #{i}
            </h3>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Entry Fee</span>
                <span className="tabular-nums font-medium text-foreground">
                  ৳10.00
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Prize Pool</span>
                <span className="tabular-nums font-medium text-success">
                  ৳50.00
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Slots</span>
                <span className="tabular-nums text-foreground">
                  0/48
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
              <Link href={`/match/${i}`} className="block">
                <Button variant="success" className="w-full" size="sm">
                  Join Match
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
