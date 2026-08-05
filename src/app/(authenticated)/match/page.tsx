"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  Trophy,
  DoorOpen,
  CalendarClock,
  Timer,
  Users,
  Wallet,
  Swords,
  Search,
  Filter,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSession } from "@/lib/auth-client";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import {
  MatchDetailModal,
  type BookedMatch,
} from "@/components/matches/MatchDetailModal";
import { RoomCredentialsModal } from "@/components/matches/RoomCredentialsModal";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatMatchDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatMatchTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-BD", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTaka(value: number) {
  return `৳${value.toLocaleString("en-BD")}`;
}

function useCountdown(targetIso: string) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const diff = new Date(targetIso).getTime() - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isLive: false,
  };
}

function Countdown({ targetIso }: { targetIso: string }) {
  const { days, hours, minutes, seconds, isLive } = useCountdown(targetIso);

  if (isLive) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
        <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
        LIVE NOW
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-muted-foreground">
      <Timer className="h-3.5 w-3.5" />
      {days > 0 && `${days}d `}
      {String(hours).padStart(2, "0")}h {String(minutes).padStart(2, "0")}m{" "}
      {String(seconds).padStart(2, "0")}s
    </span>
  );
}

// ---------------------------------------------------------------------------
// Skeletons
// ---------------------------------------------------------------------------

function TableSkeleton() {
  return (
    <div className="hidden xl:block border border-border rounded-lg overflow-hidden">
      <div className="border-b border-border bg-muted/50 px-4 py-3">
        <div className="h-3 w-40 bg-muted rounded animate-pulse" />
      </div>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-4 border-b border-border last:border-0 animate-pulse">
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-40 bg-muted rounded" />
            <div className="h-3 w-24 bg-muted rounded" />
          </div>
          <div className="h-3 w-16 bg-muted rounded" />
          <div className="h-3 w-20 bg-muted rounded" />
          <div className="h-3 w-16 bg-muted rounded" />
          <div className="h-3 w-24 bg-muted rounded" />
          <div className="h-8 w-28 bg-muted rounded-md" />
        </div>
      ))}
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="xl:hidden space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="border border-border rounded-lg p-4 space-y-3 animate-pulse">
          <div className="h-4 w-40 bg-muted rounded" />
          <div className="h-3 w-28 bg-muted rounded" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-3 w-20 bg-muted rounded" />
            <div className="h-3 w-20 bg-muted rounded" />
            <div className="h-3 w-20 bg-muted rounded" />
            <div className="h-3 w-20 bg-muted rounded" />
          </div>
          <div className="flex gap-2">
            <div className="h-8 flex-1 bg-muted rounded-md" />
            <div className="h-8 flex-1 bg-muted rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function MatchPage() {
  const { data: session, isPending: isSessionLoading } = useSession();
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [detailMatch, setDetailMatch] = useState<BookedMatch | null>(null);
  const [detailTab, setDetailTab] = useState<"result" | "room">("result");
  const [detailOpen, setDetailOpen] = useState(false);
  const [roomMatch, setRoomMatch] = useState<BookedMatch | null>(null);
  const [roomOpen, setRoomOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const sessionUser = session?.user as
    | {
        id: string;
        name?: string;
        email: string;
        image?: string;
        ffIgn?: string;
      }
    | undefined;

  // Fetch user's booked matches
  const {
    data: bookedMatches,
    isLoading,
    isError,
    refetch,
  } = useQuery<BookedMatch[]>({
    queryKey: ["bookedMatches", sessionUser?.id],
    queryFn: async () => {
      const res = await apiRequest<BookedMatch[]>(
        `/api/user/bookedmatch/${sessionUser?.id}`,
        { method: "GET" }
      );
      if (!res.success || !res.data) {
        throw new Error(res.error || "Failed to fetch booked matches");
      }
      return res.data;
    },
    enabled: !!sessionUser?.id && mounted,
  });

  const matches: BookedMatch[] = bookedMatches ?? [];

  const filteredMatches = matches.filter((m) =>
    (m.matchTitle ?? m.matchInfo?.title ?? "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  function openDetail(match: BookedMatch, tab: "result" | "room") {
    setDetailMatch(match);
    setDetailTab(tab);
    setDetailOpen(true);
  }

  function openRoom(match: BookedMatch) {
    setRoomMatch(match);
    setRoomOpen(true);
  }

  if (!mounted || isSessionLoading) {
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
            My Matches
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Matches you have joined
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search matches..."
              className="pl-9 w-48"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Loading skeletons */}
      {isLoading && (
        <>
          <TableSkeleton />
          <CardSkeleton />
        </>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Swords className="h-10 w-10 text-destructive" />
          <p className="text-sm text-destructive font-medium">
            Failed to load booked matches
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Try Again
          </Button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && filteredMatches.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Swords className="h-10 w-10 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground font-medium">
            {searchQuery
              ? "No matches match your search"
              : "You haven't joined any matches yet"}
          </p>
          {searchQuery && (
            <Button variant="ghost" size="sm" onClick={() => setSearchQuery("")}>
              Clear search
            </Button>
          )}
        </div>
      )}

      {/* Desktop: Table (xl and up) */}
      {!isLoading && !isError && filteredMatches.length > 0 && (
        <div className="hidden xl:block border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Match</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Mode</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Slots</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Entry Fee</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Time</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Countdown</th>
                <th className="text-right p-4 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredMatches.map((match) => (
                <tr key={match._id} className="hover:bg-muted/50 transition-colors">
                  <td className="p-4">
                    <p className="text-sm font-medium text-foreground">{match.matchTitle ?? match.matchInfo?.title ?? "—"}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{match.matchInfo?.gameMode ?? "—"}</p>
                  </td>
                  <td className="p-4">
                    <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                      {match.matchInfo?.mode ?? "—"}
                    </span>
                  </td>
                  <td className="p-4 text-sm tabular-nums text-foreground">
                    {match.matchInfo?.bookedPlayer?.length ?? 0}/{match.matchInfo?.slotCount ?? 0}
                  </td>
                  <td className="p-4 text-sm tabular-nums text-foreground">
                    {match.matchInfo ? formatTaka(match.matchInfo.entryFee) : "—"}
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">
                    {formatMatchDate(match.matchTime)}
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">
                    {formatMatchTime(match.matchTime)}
                  </td>
                  <td className="p-4">
                    <Countdown targetIso={match.matchTime} />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openDetail(match, "result")}
                      >
                        <Trophy className="h-3.5 w-3.5" />
                        See Result
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openRoom(match)}
                      >
                        <DoorOpen className="h-3.5 w-3.5" />
                        Room
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Cards (below xl) */}
      {!isLoading && !isError && filteredMatches.length > 0 && (
        <div className="xl:hidden space-y-3">
          {filteredMatches.map((match) => (
            <div key={match._id} className="border border-border rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-foreground">{match.matchTitle ?? match.matchInfo?.title ?? "—"}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{match.matchInfo?.gameMode ?? "—"}</p>
                </div>
                <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded shrink-0">
                  {match.matchInfo?.mode ?? "—"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{match.matchInfo?.bookedPlayer?.length ?? 0}/{match.matchInfo?.slotCount ?? 0} slots</span>
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Wallet className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{match.matchInfo ? formatTaka(match.matchInfo.entryFee) : "—"}</span>
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <CalendarClock className="h-3.5 w-3.5" />
                  <span>{formatMatchDate(match.matchTime)}</span>
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Timer className="h-3.5 w-3.5" />
                  <span>{formatMatchTime(match.matchTime)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Countdown targetIso={match.matchTime} />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => openDetail(match, "result")}
                >
                  <Trophy className="h-3.5 w-3.5" />
                  See Result
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => openRoom(match)}
                >
                  <DoorOpen className="h-3.5 w-3.5" />
                  Room
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <MatchDetailModal
        match={detailMatch}
        activeTab={detailTab}
        onOpenChange={(open) => {
          setDetailOpen(open);
          if (!open) setDetailMatch(null);
        }}
      />

      <RoomCredentialsModal
        match={roomMatch}
        onOpenChange={(open) => {
          setRoomOpen(open);
          if (!open) setRoomMatch(null);
        }}
      />
    </div>
  );
}