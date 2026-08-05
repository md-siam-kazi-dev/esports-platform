"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Trophy,
  CalendarClock,
  Timer,
  Users,
  Swords,
} from "lucide-react";
import { PrizeDistributionModal } from "@/components/matches/PrizeDistributionModal";
import {
  JoinMatchModal,
  type UserInfo,
} from "@/components/matches/JoinMatchModal";
import {
  BookedPlayersModal,
  type BookedPlayer,
} from "@/components/admin/match/BookedPlayersModal";
import { useSession } from "@/lib/auth-client";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Match {
  _id: string;
  title: string;
  mode: string;
  gameMode: string;
  slotCount: number;
  entryFee: number;
  prizeMoney: number;
  matchTime: string;
  bookedPlayer: BookedPlayer[];
}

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
    <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-foreground">
      <Timer className="h-3.5 w-3.5 text-muted-foreground" />
      {days > 0 && `${days}d `}
      {String(hours).padStart(2, "0")}:{String(minutes).padStart(2, "0")}:
      {String(seconds).padStart(2, "0")}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Match Card
// ---------------------------------------------------------------------------

function MatchCard({
  match,
  onJoin,
  onPrize,
}: {
  match: Match;
  onJoin: (match: Match) => void;
  onPrize: () => void;
}) {
  const booked = match.bookedPlayer?.length ?? 0;
  const total = match.slotCount;
  const progress = total > 0 ? Math.min((booked / total) * 100, 100) : 0;
  const isFull = booked >= total;
  const [bookedOpen, setBookedOpen] = useState(false);

  return (
    <div className="border border-border bg-card rounded-lg overflow-hidden flex flex-col">
      {/* Image */}
      <div className="relative h-40 w-full bg-muted">
        <Image
          src="/br.webp"
          alt={match.gameMode}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <span className="absolute top-2 left-2 text-xs font-medium text-background bg-foreground/70 backdrop-blur-sm px-2 py-1 rounded">
          {match.mode}
        </span>
        <span className="absolute top-2 right-2 text-xs font-medium text-background bg-success/80 backdrop-blur-sm px-2 py-1 rounded">
          {match.gameMode}
        </span>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-base font-semibold text-foreground">{match.title}</h3>

        {/* Date & Time */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2">
          <CalendarClock className="h-3.5 w-3.5" />
          <span>{formatMatchDate(match.matchTime)} • {formatMatchTime(match.matchTime)}</span>
        </div>

        {/* Countdown */}
        <div className="mt-1.5">
          <Countdown targetIso={match.matchTime} />
        </div>

        {/* Stats */}
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Entry Fee</span>
            <span className="tabular-nums font-medium text-foreground">
              {formatTaka(match.entryFee)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Prize Money</span>
            <span className="tabular-nums font-medium text-success">
              {formatTaka(match.prizeMoney)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Players</span>
            <span className="tabular-nums font-medium text-foreground">
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {booked}/{total}
              </span>
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-success transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            {Math.round(progress)}% booked
          </p>
        </div>

        <div className="mt-4 space-y-2">
          <Button
            variant="outline"
            className="w-full"
            size="sm"
            onClick={() => setBookedOpen(true)}
          >
            <Users className="h-4 w-4" />
            Booked Player
          </Button>
          <Button
            variant="outline"
            className="w-full"
            size="sm"
            onClick={onPrize}
          >
            <Trophy className="h-4 w-4 text-success" />
            Prize Distribution
          </Button>
          <Button
            variant={isFull ? "outline" : "success"}
            className="w-full"
            size="sm"
            disabled={isFull}
            onClick={() => onJoin(match)}
          >
            {isFull ? "Match Full" : "Join Match"}
          </Button>
        </div>
      </div>

      <BookedPlayersModal
        open={bookedOpen}
        onOpenChange={setBookedOpen}
        matchTitle={match.title}
        players={match.bookedPlayer ?? []}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

export default function MatchesPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [prizeOpen, setPrizeOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [joinOpen, setJoinOpen] = useState(false);

  const sessionUser = session?.user as
    | {
        id: string;
        name?: string;
        email: string;
        image?: string;
        ffIgn?: string;
      }
    | undefined;

  // Fetch updated user info from backend (fresh walletBalance, etc.)
  const {
    data: userInfo,
  } = useQuery<UserInfo>({
    queryKey: ["userInfo", sessionUser?.id],
    queryFn: async () => {
      const res = await apiRequest<UserInfo>(`/api/user/getuserinfo/${sessionUser?.id}`, {
        method: "GET",
      });
      if (!res.success || !res.data) {
        throw new Error(res.error || "Failed to fetch user info");
      }
      return res.data;
    },
    enabled: !!sessionUser?.id,
  });

  const {
    data: matchesResponse,
    isLoading,
    isError,
    refetch,
  } = useQuery<Match[]>({
    queryKey: ["allMatches"],
    queryFn: async () => {
      const res = await apiRequest<Match[]>("/api/user/getmatch", {
        method: "GET",
      });
      if (!res.success || !res.data) {
        throw new Error(res.error || "Failed to fetch matches");
      }
      return res.data;
    },
  });

  const matches: Match[] = matchesResponse ?? [];

  // Show only future matches, sorted by soonest first
  const upcomingMatches = matches
    .filter((m) => new Date(m.matchTime).getTime() > Date.now())
    .sort(
      (a, b) => new Date(a.matchTime).getTime() - new Date(b.matchTime).getTime()
    );

  const filteredMatches = upcomingMatches.filter((m) =>
    m.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  function handleJoin(match: Match) {
    if (isPending) {
      toast.error("Please wait a moment...");
      return;
    }
    if (!session?.user) {
      // No session → redirect to login page
      toast.error("Please login to join a match");
      router.push("/signin");
      return;
    }
    setSelectedMatch(match);
    setJoinOpen(true);
  }

  return (
    <div className="container mx-auto px-4 py-6 md:py-8 space-y-6">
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
        <Input
          placeholder="Search matches..."
          className="pl-9 w-full"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-border bg-card rounded-lg overflow-hidden animate-pulse">
              <div className="h-40 w-full bg-muted" />
              <div className="p-4 space-y-3">
                <div className="h-4 w-32 bg-muted rounded" />
                <div className="h-3 w-40 bg-muted rounded" />
                <div className="h-3 w-28 bg-muted rounded" />
                <div className="h-2 w-full bg-muted rounded-full" />
                <div className="h-9 w-full bg-muted rounded-md" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {isError && !isLoading && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Swords className="h-10 w-10 text-destructive" />
          <p className="text-sm text-destructive font-medium">Failed to load matches</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Try Again
          </Button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && filteredMatches.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Swords className="h-10 w-10 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground font-medium">
            {searchQuery ? "No matches match your search" : "No matches available right now"}
          </p>
          {searchQuery && (
            <Button variant="ghost" size="sm" onClick={() => setSearchQuery("")}>
              Clear search
            </Button>
          )}
        </div>
      )}

      {/* Match cards grid */}
      {!isLoading && !isError && filteredMatches.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {filteredMatches.map((match) => (
            <MatchCard
              key={match._id}
              match={match}
              onJoin={handleJoin}
              onPrize={() => setPrizeOpen(true)}
            />
          ))}
        </div>
      )}

      <PrizeDistributionModal open={prizeOpen} onOpenChange={setPrizeOpen} />

      <JoinMatchModal
        match={selectedMatch}
        open={joinOpen}
        onOpenChange={setJoinOpen}
        userInfo={userInfo ?? null}
        queryKey={["allMatches"]}
      />
    </div>
  );
}
