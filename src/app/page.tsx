"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Gamepad2,
  Swords,
  Users,
  Wallet,
  CalendarClock,
  Timer,
  Trophy,
} from "lucide-react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { PrizeDistributionModal } from "@/components/matches/PrizeDistributionModal";
import {
  BookedPlayersModal,
  type BookedPlayer,
} from "@/components/admin/match/BookedPlayersModal";
import {
  JoinMatchModal,
  type UserInfo,
} from "@/components/matches/JoinMatchModal";
import { useQuery } from "@tanstack/react-query";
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
  bookedPlayer: BookedPlayer[];
  result: unknown[];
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

// ---------------------------------------------------------------------------
// Hero Motion Variants
// ---------------------------------------------------------------------------

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const heroContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.2,
    },
  },
};

const heroLine: Variants = {
  hidden: { y: 28, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.65, ease: EASE_OUT },
  },
};

const heroFade: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.6, ease: EASE_OUT },
  },
};

const heroScale: Variants = {
  hidden: { scale: 0.92, opacity: 0, filter: "blur(6px)" },
  visible: {
    scale: 1,
    opacity: 1,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE_OUT },
  },
};

// ---------------------------------------------------------------------------
// Gun SVG Components (decorative)
// ---------------------------------------------------------------------------

function GunSVGLeft({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Rifle silhouette */}
      <path
        d="M10 55 L60 50 L65 42 L90 40 L95 38 L120 36 L140 34 L160 32 L175 30 L180 28 L190 28 L190 32 L182 33 L178 35 L170 36 L155 38 L140 40 L130 42 L125 44 L120 48 L118 52 L115 55 L110 58 L105 62 L100 65 L95 68 L88 70 L80 70 L75 68 L72 65 L68 62 L65 58 L60 56 L55 55 L45 56 L30 58 L20 60 L15 58 Z"
        fill="currentColor"
        opacity="0.12"
      />
      {/* Scope */}
      <rect x="130" y="22" width="25" height="6" rx="3" fill="currentColor" opacity="0.08" />
      <rect x="138" y="18" width="8" height="10" rx="2" fill="currentColor" opacity="0.06" />
      {/* Magazine */}
      <path
        d="M55 56 L60 56 L58 80 L52 82 L50 78 Z"
        fill="currentColor"
        opacity="0.1"
      />
      {/* Barrel details */}
      <line x1="175" y1="31" x2="195" y2="30" stroke="currentColor" strokeWidth="1.5" opacity="0.08" />
    </svg>
  );
}

function GunSVGRight({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* SMG silhouette */}
      <path
        d="M10 40 L20 38 L40 36 L60 34 L80 33 L100 32 L115 33 L130 34 L150 36 L155 38 L158 40 L160 44 L160 48 L155 50 L140 52 L130 54 L125 56 L122 60 L120 64 L118 68 L115 72 L110 75 L100 78 L90 78 L85 76 L82 72 L80 68 L78 64 L75 60 L70 56 L60 52 L50 50 L40 50 L30 52 L20 55 L15 52 L12 48 Z"
        fill="currentColor"
        opacity="0.12"
      />
      {/* Stock */}
      <path
        d="M10 40 L5 35 L3 30 L8 28 L12 32 L15 38 Z"
        fill="currentColor"
        opacity="0.1"
      />
      {/* Magazine */}
      <path
        d="M45 50 L52 50 L50 78 L44 80 L42 76 Z"
        fill="currentColor"
        opacity="0.1"
      />
      {/* Iron sight */}
      <rect x="150" y="30" width="4" height="6" rx="1" fill="currentColor" opacity="0.08" />
      <rect x="155" y="28" width="3" height="4" rx="1" fill="currentColor" opacity="0.06" />
      {/* Grip texture */}
      <line x1="42" y1="55" x2="48" y2="55" stroke="currentColor" strokeWidth="0.8" opacity="0.06" />
      <line x1="43" y1="58" x2="47" y2="58" stroke="currentColor" strokeWidth="0.8" opacity="0.06" />
      <line x1="43" y1="61" x2="47" y2="61" stroke="currentColor" strokeWidth="0.8" opacity="0.06" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------

function Hero() {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <section className="py-20 md:py-32">
        <div className="container text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground max-w-3xl mx-auto leading-tight">
            Compete in Free Fire
            <br />
            <span className="text-success">Win Real Prizes</span>
          </h1>
          <p className="text-lg text-muted-foreground mt-4 max-w-xl mx-auto">
            Join custom matches, pay entry fees, and get automatically paid out
            based on your performance. The ultimate esports platform for Free
            Fire players.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
            <Link href="/matches">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Browse Matches
              </Button>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden py-20 md:py-32">
      {/* Ambient animated background */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease: EASE_OUT }}
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <motion.div
          className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-success/10 blur-3xl"
          animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl"
          animate={{ scale: [1.15, 1, 1.15], opacity: [1, 0.6, 1] }}
          transition={{
            duration: 11,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </motion.div>

      {/* Floating gun SVGs */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 hidden lg:block"
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.6 }}
      >
        <motion.div
          animate={{ y: [-8, 8, -8] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <GunSVGLeft className="w-[280px] h-auto text-foreground" />
        </motion.div>
      </motion.div>

      <motion.div
        aria-hidden
        className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 hidden lg:block"
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.8 }}
      >
        <motion.div
          animate={{ y: [8, -8, 8] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        >
          <GunSVGRight className="w-[280px] h-auto text-foreground" />
        </motion.div>
      </motion.div>

      <motion.div
        variants={heroContainer}
        initial="hidden"
        animate="visible"
        className="container text-center"
      >
        {/* Badge */}
        <motion.div variants={heroScale} className="flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
            Live tournaments every day
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={heroLine}
          className="text-4xl md:text-6xl font-bold text-foreground max-w-3xl mx-auto leading-tight"
        >
          Compete in Free Fire
          <br />
          <span className="text-success">Win Real Prizes</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          variants={heroFade}
          className="text-lg text-muted-foreground mt-4 max-w-xl mx-auto"
        >
          Join custom matches, pay entry fees, and get automatically paid out
          based on your performance. The ultimate esports platform for Free
          Fire players.
        </motion.p>

        {/* CTA */}
        <motion.div
          variants={heroFade}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8"
        >
          <Link href="/matches">
            <Button
              variant="success"
              size="lg"
              className="w-full sm:w-auto shadow-lg shadow-success/10"
            >
              Browse Matches
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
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

      <BookedPlayersModal
        open={bookedOpen}
        onOpenChange={setBookedOpen}
        matchTitle={match.title}
        players={match.bookedPlayer ?? []}
      />

      <PrizeDistributionModal open={prizeOpen} onOpenChange={setPrizeOpen} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Upcoming Matches Section
// ---------------------------------------------------------------------------

function UpcomingMatches() {
  const { data: session, isPending: isSessionLoading } = useSession();
  const router = useRouter();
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

  // Filter only future matches, sort by soonest first, and take the first 3
  const upcoming = (matches ?? [])
    .filter((m) => new Date(m.matchTime).getTime() > Date.now())
    .sort(
      (a, b) => new Date(a.matchTime).getTime() - new Date(b.matchTime).getTime()
    )
    .slice(0, 3);

  function handleJoin(match: Match) {
    // If session is still loading, wait
    if (isSessionLoading || isUserInfoLoading) return;

    if (!session?.user) {
      toast.error("Please login to join a match");
      router.push("/signin");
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
          <div
            key={i}
            className="group border border-border bg-card rounded-lg overflow-hidden"
          >
            {/* Image area skeleton */}
            <div className="relative h-40 w-full overflow-hidden">
              <div className="absolute inset-0 bg-muted" />
              {/* Status badge skeleton */}
              <div className="absolute top-2.5 left-3">
                <div className="h-5 w-20 rounded-full bg-muted-foreground/20 animate-pulse" />
              </div>
              {/* Mode badge skeleton */}
              <div className="absolute bottom-2.5 left-3">
                <div className="h-5 w-16 rounded-full bg-muted-foreground/20 animate-pulse" />
              </div>
            </div>

            {/* Card body skeleton */}
            <div className="p-4">
              {/* Title row */}
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-muted animate-pulse" />
                <div className="h-5 w-28 bg-muted rounded animate-pulse" />
              </div>

              {/* Status row */}
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-1.5">
                  <div className="h-3.5 w-3.5 rounded bg-muted animate-pulse" />
                  <div className="h-3 w-20 bg-muted rounded animate-pulse" />
                </div>
                <div className="flex items-center gap-1">
                  <div className="h-4 w-4 rounded bg-muted animate-pulse" />
                  <div className="h-5 w-14 rounded-md bg-muted animate-pulse" />
                </div>
              </div>

              {/* Stats section */}
              <div className="mt-4 space-y-2">
                <div className="flex justify-between">
                  <div className="h-3 w-16 bg-muted rounded animate-pulse" />
                  <div className="h-3 w-12 bg-muted rounded animate-pulse" />
                </div>
                <div className="flex justify-between">
                  <div className="h-3 w-20 bg-muted rounded animate-pulse" />
                  <div className="h-3 w-14 bg-muted rounded animate-pulse" />
                </div>
                <div className="flex justify-between">
                  <div className="h-3 w-14 bg-muted rounded animate-pulse" />
                  <div className="h-3 w-10 bg-muted rounded animate-pulse" />
                </div>
              </div>

              {/* Progress bar skeleton */}
              <div className="mt-3">
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-muted-foreground/20 animate-pulse"
                    style={{ width: `${30 + i * 15}%` }}
                  />
                </div>
              </div>

              {/* Buttons skeleton */}
              <div className="mt-4 space-y-2">
                <div className="h-8 w-full rounded-md bg-muted animate-pulse" />
                <div className="h-8 w-full rounded-md bg-muted animate-pulse" />
                <div className="h-8 w-full rounded-md bg-muted animate-pulse" />
              </div>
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
      <Hero />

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