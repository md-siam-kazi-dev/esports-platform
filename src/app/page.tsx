"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Gamepad2,
  Swords,
  Users,
  Wallet,
  CalendarClock,
  Timer,
  Loader2,
  CheckCircle2,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrizeDistributionModal } from "@/components/matches/PrizeDistributionModal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/lib/auth-client";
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
  bookedPlayer: unknown[];
  result: unknown[];
}

interface JoinMatchPayload {
  matchId: string;
  player: {
    ffIgn: string;
    avatarUrl?: string;
    name: string;
    email: string;
    _id: string;
  };
}

interface UserInfo {
  _id: string;
  name: string;
  email: string;
  ffIgn?: string;
  avatarUrl?: string;
  walletBalance: number;
  totalMatch?: number;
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
}: {
  match: Match;
  onJoin: (match: Match) => void;
}) {
  const booked = match.bookedPlayer?.length ?? 0;
  const total = match.slotCount;
  const progress = total > 0 ? Math.min((booked / total) * 100, 100) : 0;
  const isFull = booked >= total;
  const [prizeOpen, setPrizeOpen] = useState(false);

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
            onClick={() => setPrizeOpen(true)}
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

      <PrizeDistributionModal open={prizeOpen} onOpenChange={setPrizeOpen} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Join Match Modal
// ---------------------------------------------------------------------------

function JoinMatchModal({
  match,
  open,
  onOpenChange,
  userInfo,
}: {
  match: Match | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userInfo: UserInfo | null;
}) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const user = session?.user as
    | {
        id: string;
        name?: string;
        email: string;
        image?: string;
        ffIgn?: string;
      }
    | undefined;

  const playerName = userInfo?.name ?? user?.name ?? "";
  const playerEmail = userInfo?.email ?? user?.email ?? "";
  const playerFfIgn = userInfo?.ffIgn ?? user?.ffIgn ?? "";
  const playerAvatar = userInfo?.avatarUrl ?? user?.image;
  const balance = userInfo?.walletBalance ?? 0;

  const joinMutation = useMutation({
    mutationKey: ["joinMatch", match?._id],
    mutationFn: async (payload: JoinMatchPayload) => {
      const res = await apiRequest<{ msg: string }>("/api/user/joinmatch", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.success) throw new Error(res.error || "Failed to join match");
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data?.msg || "Match joined successfully");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["publicUpcomingMatches"] });
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  function handleConfirm() {
    if (!match || !user) return;

    joinMutation.mutate({
      matchId: match._id,
      player: {
        ffIgn: playerFfIgn,
        avatarUrl: playerAvatar,
        name: playerName,
        email: playerEmail,
        _id: user.id,
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Swords className="h-5 w-5 text-success" />
            Confirm Match Entry
          </DialogTitle>
          <DialogDescription>
            You are about to join this match. Please confirm the entry details below.
          </DialogDescription>
        </DialogHeader>

        {match && (
          <div className="space-y-4 mt-2">
            <div className="border border-border rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Match</span>
                <span className="font-medium text-foreground">{match.title}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Mode</span>
                <span className="font-medium text-foreground">{match.mode} • {match.gameMode}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Entry Fee</span>
                <span className="font-medium text-foreground tabular-nums">
                  {formatTaka(match.entryFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Date</span>
                <span className="font-medium text-foreground">{formatMatchDate(match.matchTime)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Time</span>
                <span className="font-medium text-foreground">{formatMatchTime(match.matchTime)}</span>
              </div>
            </div>

            {user && (
              <div className="border border-border rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Player Name</span>
                  <span className="font-medium text-foreground">{playerName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">FF IGN</span>
                  <span className="font-medium text-foreground">{playerFfIgn}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium text-foreground truncate max-w-[180px]">{playerEmail}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Wallet Balance</span>
                  <span className={`font-medium tabular-nums ${balance < (match?.entryFee ?? 0) ? "text-destructive" : "text-success"}`}>
                    {formatTaka(balance)}
                  </span>
                </div>
                {balance < (match?.entryFee ?? 0) && (
                  <p className="text-xs text-destructive">
                    Insufficient balance. Please deposit first.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={joinMutation.isPending}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleConfirm} disabled={joinMutation.isPending || !user || !match}>
            {joinMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Joining...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Confirm & Pay Entry Fee
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Upcoming Matches Section
// ---------------------------------------------------------------------------

function UpcomingMatches() {
  const { data: session, isPending: isSessionLoading } = useSession();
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
    isPending: isUserInfoLoading,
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
    data: matches,
    isLoading,
    isError,
  } = useQuery<Match[]>({
    queryKey: ["publicUpcomingMatches"],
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

  // Filter only future matches and take the first 3
  const upcoming = (matches ?? [])
    .filter((m) => new Date(m.matchTime).getTime() > Date.now())
    .slice(0, 3);

  function handleJoin(match: Match) {
    // If session is still loading, wait
    if (isSessionLoading || isUserInfoLoading) return;

    if (!session?.user) {
      toast.error("Please login to join a match");
      return;
    }

    // Check if user has enough balance
    if (userInfo && userInfo.walletBalance < match.entryFee) {
      toast.error("Insufficient balance. Please deposit first.");
      return;
    }

    setSelectedMatch(match);
    setJoinOpen(true);
  }

  if (isLoading) {
    return (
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
    );
  }

  if (isError) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-destructive">Failed to load upcoming matches</p>
      </div>
    );
  }

  if (upcoming.length === 0) {
    return (
      <div className="text-center py-8">
        <Swords className="h-10 w-10 text-muted-foreground/50 mx-auto" />
        <p className="text-sm text-muted-foreground mt-3">
          No upcoming matches right now. Check back soon!
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {upcoming.map((match) => (
          <MatchCard key={match._id} match={match} onJoin={handleJoin} />
        ))}
      </div>

      <div className="text-center mt-8">
        <Link href="/matches">
          <Button variant="outline" size="lg">
            View All Matches
          </Button>
        </Link>
      </div>

      <JoinMatchModal
        match={selectedMatch}
        open={joinOpen}
        onOpenChange={setJoinOpen}
        userInfo={userInfo ?? null}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function HomePage() {
  return (
    <div className="flex-1">
      {/* Hero Section */}
      <section className="py-20 md:py-32">
        <div className="container text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground max-w-3xl mx-auto leading-tight">
            Compete in Free Fire
            <br />
            <span className="text-muted-foreground">Win Real Prizes</span>
          </h1>
          <p className="text-lg text-muted-foreground mt-4 max-w-xl mx-auto">
            Join custom matches, pay entry fees, and get automatically paid out
            based on your performance. The ultimate esports platform for Free
            Fire players.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
            <Link href="/auth/register">
              <Button size="lg" variant="success" className="w-full sm:w-auto">
                Join Free Fire Match Today
              </Button>
            </Link>
            <Link href="/matches">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Browse Matches
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 border-t border-border">
        <div className="container">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-success text-success-foreground rounded-full flex items-center justify-center mx-auto">
                <Wallet className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mt-4 text-foreground">
                1. Deposit Funds
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                Add money to your wallet via bKash, Nagad, or Rocket. Your
                balance is secured and ready for entry fees.
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-success text-success-foreground rounded-full flex items-center justify-center mx-auto">
                <Swords className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mt-4 text-foreground">
                2. Join a Match
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                Browse upcoming matches, pay the entry fee, and secure your
                slot. Get room credentials instantly.
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-success text-success-foreground rounded-full flex items-center justify-center mx-auto">
                <Gamepad2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mt-4 text-foreground">
                3. Win & Get Paid
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                Compete in matches. Top performers get automatically paid out
                based on placement and kills.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Match Cards Preview */}
      <section className="py-16 border-t border-border">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">
              Upcoming Matches
            </h2>
            <Link href="/matches" className="hidden sm:block">
              <Button variant="outline">View all</Button>
            </Link>
          </div>

          <UpcomingMatches />
        </div>
      </section>
    </div>
  );
}