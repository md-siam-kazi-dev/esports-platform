"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Plus,
  Search,
  Loader2,
  DoorOpen,
  Trophy,
  Users,
  CalendarClock,
  Timer,
  Wallet,
  Swords,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { toast } from "sonner";
import {
  BookedPlayersModal,
  type BookedPlayer,
} from "@/components/admin/match/BookedPlayersModal";
import { SetResultModal } from "@/components/admin/match/SetResultModal";
import { AddRoomModal } from "@/components/admin/match/AddRoomModal";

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

interface AddMatchPayload {
  title: string;
  mode: string;
  gameMode: string;
  slotCount: number;
  entryFee: number;
  prizeMoney: number;
  matchTime: string; // ISO Date string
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

function formatEntryFee(fee: number) {
  return `৳${(fee)}`;//i do it manual .don't change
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
      {Array.from({ length: 4 }).map((_, i) => (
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
      {Array.from({ length: 4 }).map((_, i) => (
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

export default function AdminMatchPage() {
  const [addOpen, setAddOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [bookedMatch, setBookedMatch] = useState<Match | null>(null);
  const [bookedOpen, setBookedOpen] = useState(false);
  const [resultMatch, setResultMatch] = useState<Match | null>(null);
  const [resultOpen, setResultOpen] = useState(false);
  const [roomMatch, setRoomMatch] = useState<Match | null>(null);
  const [roomOpen, setRoomOpen] = useState(false);
  const queryClient = useQueryClient();

  // Fetch matches from backend
  const {
    data: matchesResponse,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["adminMatches"],
    queryFn: async () => {
      const res = await apiRequest<Match[]>("/api/admin/getmatch", {
        method: "GET",
      });
      if (!res.success || !res.data) {
        throw new Error(res.error || "Failed to fetch matches");
      }
      return res.data;
    },
  });

  const matches: Match[] = matchesResponse ?? [];

  // Mutation to create a new match
  const addMatchMutation = useMutation({
    mutationKey: ["addMatch"],
    mutationFn: async (data: AddMatchPayload) => {
      const res = await apiRequest<{ msg: string }>("/api/admin/addmatch", {
        method: "POST",
        body: JSON.stringify(data),
      });
      if (!res.success) throw new Error(res.error || "Failed to add match");
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data?.msg || "Match Added Successfully");
      setAddOpen(false);
      queryClient.invalidateQueries({ queryKey: ["adminMatches"] });
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  function handleAddMatchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);
    const title = form.get("title") as string;
    const mode = form.get("mode") as string;
    const gameMode = form.get("gameMode") as string;
    const slotCount = Number(form.get("slotCount"));
    const entryFee = Number(form.get("entryFee"));
    const prizeMoney = Number(form.get("prizeMoney"));
    const matchTimeRaw = form.get("matchTime") as string;

    if (!matchTimeRaw) {
      toast.error("Please select a date and time");
      return;
    }

    // Convert to Date() format (ISO string)
    const matchTime = new Date(matchTimeRaw).toISOString();

    addMatchMutation.mutate({
      title,
      mode,
      gameMode,
      slotCount,
      entryFee,
      prizeMoney,
      matchTime,
    });
  }

  const isSubmitting = addMatchMutation.isPending;

  const filteredMatches = matches.filter((m) =>
    m.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Matches
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create and manage matches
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
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button variant="success">
                <Plus className="h-4 w-4" />
                Add Match
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Match</DialogTitle>
              </DialogHeader>
              <form className="space-y-4 mt-4" onSubmit={handleAddMatchSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" placeholder="Match title" required disabled={isSubmitting} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mode">Mode</Label>
                  <select id="mode" name="mode" className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" required disabled={isSubmitting}>
                    <option value="SOLO">Solo</option>
                    <option value="DUO">Duo</option>
                    <option value="SQUAD">Squad</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gameMode">Game Mode</Label>
                  <select id="gameMode" name="gameMode" className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" required disabled={isSubmitting}>
                    <option value="Battle Royale">Battle Royale</option>
                    <option value="Clash Squad">Clash Squad</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="slotCount">Slots</Label>
                    <Input id="slotCount" name="slotCount" type="number" placeholder="48" required disabled={isSubmitting} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="entryFee">Entry Fee (poisha)</Label>
                    <Input id="entryFee" name="entryFee" type="number" placeholder="1000" required disabled={isSubmitting} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prizeMoney">Prize Money</Label>
                    <Input id="prizeMoney" name="prizeMoney" type="number" placeholder="5000" required disabled={isSubmitting} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="matchTime">Date & Time</Label>
                  <Input id="matchTime" name="matchTime" type="datetime-local" required disabled={isSubmitting} />
                </div>
                <Button type="submit" variant="success" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Creating...</>
                  ) : (
                    "Create Match"
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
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
          <p className="text-sm text-destructive font-medium">Failed to load matches</p>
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
            {searchQuery ? "No matches match your search" : "No matches created yet"}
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
                    <p className="text-sm font-medium text-foreground">{match.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{match.gameMode}</p>
                  </td>
                  <td className="p-4">
                    <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                      {match.mode}
                    </span>
                  </td>
                  <td className="p-4 text-sm tabular-nums text-foreground">
                    {match.bookedPlayer.length}/{match.slotCount}
                  </td>
                  <td className="p-4 text-sm tabular-nums text-foreground">
                    {formatEntryFee(match.entryFee)}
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
                        onClick={() => {
                          setRoomMatch(match);
                          setRoomOpen(true);
                        }}
                      >
                        <DoorOpen className="h-3.5 w-3.5" />
                        Add Room
                      </Button>
                      {(match.result?.length ?? 0) === 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setResultMatch(match);
                            setResultOpen(true);
                          }}
                        >
                          <Trophy className="h-3.5 w-3.5" />
                          Set Result
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setBookedMatch(match);
                          setBookedOpen(true);
                        }}
                      >
                        <Users className="h-3.5 w-3.5" />
                        Booked Player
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
                  <p className="text-sm font-semibold text-foreground">{match.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{match.gameMode}</p>
                </div>
                <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded shrink-0">
                  {match.mode}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{match.bookedPlayer.length}/{match.slotCount} slots</span>
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Wallet className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{formatEntryFee(match.entryFee)}</span>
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
                  onClick={() => {
                    setRoomMatch(match);
                    setRoomOpen(true);
                  }}
                >
                  <DoorOpen className="h-3.5 w-3.5" />
                  Add Room
                </Button>
                {(match.result?.length ?? 0) === 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setResultMatch(match);
                      setResultOpen(true);
                    }}
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    Result
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setBookedMatch(match);
                    setBookedOpen(true);
                  }}
                >
                  <Users className="h-3.5 w-3.5" />
                  Players
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <BookedPlayersModal
        open={bookedOpen}
        onOpenChange={setBookedOpen}
        matchTitle={bookedMatch?.title ?? ""}
        players={bookedMatch?.bookedPlayer ?? []}
      />

      <SetResultModal
        open={resultOpen}
        onOpenChange={setResultOpen}
        matchId={resultMatch?._id ?? ""}
        matchTitle={resultMatch?.title ?? ""}
        players={resultMatch?.bookedPlayer ?? []}
      />

      <AddRoomModal
        open={roomOpen}
        onOpenChange={setRoomOpen}
        matchId={roomMatch?._id ?? ""}
        matchTitle={roomMatch?.title ?? ""}
      />
    </div>
  );
}
