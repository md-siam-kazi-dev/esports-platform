"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  DoorOpen,
  Trophy,
  CalendarClock,
  Timer,
  Users,
  Wallet,
  Swords,
  KeyRound,
  Copy,
  CheckCircle2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface BookedMatch {
  _id: string;
  ffIgn?: string;
  avatarUrl?: string;
  name?: string;
  email?: string;
  matchId: string;
  matchTitle: string;
  matchTime: string;
  userId: string;
  user?: string;
  matchInfo?: MatchInfo | null;
}

export interface MatchInfo {
  _id: string;
  title: string;
  mode: string;
  gameMode: string;
  slotCount: number;
  entryFee: number;
  prizeMoney: number;
  matchTime: string;
  roomId?: string;
  roomPassword?: string;
  bookedPlayer: BookedPlayerEntry[];
  result?: MatchResultEntry[];
}

export interface BookedPlayerEntry {
  _id?: string;
  userId?: string;
  name?: string;
  user?: string;
  email?: string;
  matchId?: string;
  matchTitle?: string;
  matchTime?: string;
}

export interface MatchResultEntry {
  player?: {
    _id?: string;
    name?: string;
    email?: string;
    ffIgn?: string;
  };
  placement?: number;
  killPosition?: number;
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
// Match Detail Modal (Result + Room view)
// ---------------------------------------------------------------------------

export function MatchDetailModal({
  match,
  activeTab = "result",
  onOpenChange,
}: {
  match: BookedMatch | null;
  activeTab?: "result" | "room";
  onOpenChange: (open: boolean) => void;
}) {
  const [copied, setCopied] = useState<"roomId" | "roomPassword" | null>(null);

  if (!match) return null;

  const info = match.matchInfo ?? null;

  const title = info?.title ?? match.matchTitle;
  const matchTime = info?.matchTime ?? match.matchTime;
  const roomId = info?.roomId;
  const roomPassword = info?.roomPassword;
  const result: MatchResultEntry[] = info?.result ?? [];
  const hasResult = result.length > 0;
  const hasRoom = !!roomId && !!roomPassword;
  const playerName = match.name ?? match.user ?? "";
  const playerEmail = match.email ?? "";

  function handleCopyRoomId() {
    if (!roomId) return;
    navigator.clipboard.writeText(roomId);
    setCopied("roomId");
    toast.success("Room ID copied to clipboard");
    setTimeout(() => setCopied(null), 2000);
  }

  function handleCopyPassword() {
    if (!roomPassword) return;
    navigator.clipboard.writeText(roomPassword);
    setCopied("roomPassword");
    toast.success("Room password copied to clipboard");
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <Dialog open={!!match} onOpenChange={(open) => onOpenChange(open)}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {activeTab === "result" ? (
              <Trophy className="h-5 w-5 text-success" />
            ) : (
              <DoorOpen className="h-5 w-5 text-success" />
            )}
            {title}
          </DialogTitle>
          <DialogDescription className="flex items-center gap-2">
            <CalendarClock className="h-3.5 w-3.5" />
            {formatMatchDate(matchTime)} • {formatMatchTime(matchTime)}
          </DialogDescription>
        </DialogHeader>

        {/* Match summary */}
        <div className="border border-border rounded-lg p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Mode</span>
            <span className="font-medium text-foreground">
              {info ? `${info.mode} • ${info.gameMode}` : "—"}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Entry Fee</span>
            <span className="font-medium text-foreground tabular-nums">
              {info ? formatTaka(info.entryFee) : "—"}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Prize Money</span>
            <span className="font-medium text-success tabular-nums">
              {info ? formatTaka(info.prizeMoney) : "—"}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Players</span>
            <span className="font-medium text-foreground tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {info ? `${info.bookedPlayer?.length ?? 0}/${info.slotCount}` : "—"}
              </span>
            </span>
          </div>
        </div>

        {/* Result section */}
        {activeTab === "result" && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-success" />
              Match Result
            </h4>
            {!hasResult ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2 border border-dashed border-border rounded-lg">
                <Swords className="h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                  Result has not been published yet.
                </p>
                <p className="text-xs text-muted-foreground/70">
                  Check back after the match is completed.
                </p>
              </div>
            ) : (
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left p-3 text-xs font-medium text-muted-foreground">Position</th>
                      <th className="text-left p-3 text-xs font-medium text-muted-foreground">Player</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {result
                      .filter((r) => r.placement !== undefined)
                      .sort((a, b) => (a.placement ?? 0) - (b.placement ?? 0))
                      .map((r, i) => (
                        <tr key={i}>
                          <td className="p-3">
                            <span
                              className={`inline-flex items-center justify-center h-6 w-6 rounded-full text-xs font-bold ${
                                r.placement === 1
                                  ? "bg-yellow-500/20 text-yellow-600"
                                  : r.placement === 2
                                  ? "bg-gray-400/20 text-gray-500"
                                  : r.placement === 3
                                  ? "bg-orange-500/20 text-orange-600"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {r.placement}
                            </span>
                          </td>
                          <td className="p-3 text-sm text-foreground">
                            {r.player?.name ?? "—"}
                            {r.player?.ffIgn && (
                              <span className="text-muted-foreground"> ({r.player.ffIgn})</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    {result
                      .filter((r) => r.killPosition !== undefined)
                      .map((r, i) => (
                        <tr key={`kill-${i}`}>
                          <td className="p-3">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-destructive">
                              <Timer className="h-3 w-3" />
                              Kill #{r.killPosition}
                            </span>
                          </td>
                          <td className="p-3 text-sm text-foreground">
                            {r.player?.name ?? "—"}
                            {r.player?.ffIgn && (
                              <span className="text-muted-foreground"> ({r.player.ffIgn})</span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Room section */}
        {activeTab === "room" && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <DoorOpen className="h-4 w-4 text-success" />
              Room Credentials
            </h4>
            {!hasRoom ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2 border border-dashed border-border rounded-lg">
                <DoorOpen className="h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                  Room credentials will be available before the match starts.
                </p>
                <p className="text-xs text-muted-foreground/70">
                  Please check back closer to match time.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between border border-border rounded-lg p-4">
                  <div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <KeyRound className="h-3.5 w-3.5" />
                      Room ID
                    </p>
                    <p className="text-lg font-bold tabular-nums text-foreground mt-1">
                      {roomId}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleCopyRoomId}>
                    {copied === "roomId" ? (
                      <CheckCircle2 className="h-4 w-4 text-success" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copied === "roomId" ? "Copied" : "Copy"}
                  </Button>
                </div>
                <div className="flex items-center justify-between border border-border rounded-lg p-4">
                  <div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <KeyRound className="h-3.5 w-3.5" />
                      Room Password
                    </p>
                    <p className="text-lg font-bold tabular-nums text-foreground mt-1">
                      {roomPassword}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleCopyPassword}>
                    {copied === "roomPassword" ? (
                      <CheckCircle2 className="h-4 w-4 text-success" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copied === "roomPassword" ? "Copied" : "Copy"}
                  </Button>
                </div>
                <div className="flex items-center justify-between border border-border rounded-lg p-4">
                  <div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Wallet className="h-3.5 w-3.5" />
                      Player
                    </p>
                    <p className="text-sm font-medium text-foreground mt-1">
                      {playerName || "—"}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{playerEmail}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}