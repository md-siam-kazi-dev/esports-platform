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
  KeyRound,
  Copy,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import type { BookedMatch } from "./MatchDetailModal";

// ---------------------------------------------------------------------------
// Room Credentials Modal (secure fetch via /api/user/getroom)
// ---------------------------------------------------------------------------

interface RoomResponse {
  msg: string;
  roomId?: string;
  roomPassword?: string;
}

export function RoomCredentialsModal({
  match,
  onOpenChange,
}: {
  match: BookedMatch | null;
  onOpenChange: (open: boolean) => void;
}) {
  const [copied, setCopied] = useState<"roomId" | "roomPassword" | null>(null);
  const [loading, setLoading] = useState(false);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [roomPassword, setRoomPassword] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!match) return;

    // Reset state when a new match is opened
    setRoomId(null);
    setRoomPassword(null);
    setError(null);
    setCopied(null);

    const m = match;

    async function fetchRoom() {
      if (!m.userId || !m.matchId) return;
      setLoading(true);
      try {
        const res = await apiRequest<RoomResponse>("/api/user/getroom", {
          method: "POST",
          body: JSON.stringify({
            matchId: m.matchId,
            userId: m.userId,
          }),
        });

        if (!res.success || !res.data) {
          setError(res.error || "Failed to fetch room credentials");
          return;
        }

        const data = res.data;
        if (!data.roomId || !data.roomPassword) {
          setError(data.msg || "Room credentials are not available yet");
          return;
        }

        setRoomId(data.roomId);
        setRoomPassword(data.roomPassword);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch room credentials");
      } finally {
        setLoading(false);
      }
    }

    fetchRoom();
  }, [match]);

  if (!match) return null;

  const playerName = match.name ?? match.user ?? "";
  const playerEmail = match.email ?? "";
  const title = match.matchInfo?.title ?? match.matchTitle ?? "";
  const matchTime = match.matchInfo?.matchTime ?? match.matchTime ?? "";

  function formatMatchDate(iso: string) {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function formatMatchTime(iso: string) {
    if (!iso) return "";
    return new Date(iso).toLocaleTimeString("en-BD", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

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
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DoorOpen className="h-5 w-5 text-success" />
            Room Credentials
          </DialogTitle>
          <DialogDescription className="flex items-center gap-2">
            {title}
            {matchTime && (
              <span className="text-muted-foreground">
                • {formatMatchDate(matchTime)} {formatMatchTime(matchTime)}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-10 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Fetching room credentials...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-10 gap-3 border border-dashed border-destructive/40 rounded-lg">
            <ShieldAlert className="h-8 w-8 text-destructive" />
            <p className="text-sm text-destructive font-medium text-center px-4">
              {error}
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
      </DialogContent>
    </Dialog>
  );
}