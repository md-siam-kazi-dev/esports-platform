"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Swords, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface JoinMatchPayload {
  matchId: string;
  player: {
    ffIgn: string;
    avatarUrl?: string;
    name: string;
    email: string;
    _id: string;
  };
}

export interface UserInfo {
  _id: string;
  name: string;
  email: string;
  ffIgn?: string;
  avatarUrl?: string;
  walletBalance: number;
  totalMatch?: number;
}

export interface JoinMatchModalMatch {
  _id: string;
  title: string;
  mode: string;
  gameMode: string;
  entryFee: number;
  matchTime: string;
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
// Join Match Modal
// ---------------------------------------------------------------------------

export function JoinMatchModal({
  match,
  open,
  onOpenChange,
  userInfo,
  queryKey = ["publicUpcomingMatches"],
}: {
  match: JoinMatchModalMatch | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userInfo: UserInfo | null;
  queryKey?: string[];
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
      queryClient.invalidateQueries({ queryKey });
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