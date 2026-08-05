"use client";

import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trophy, Target, Loader2, CheckCircle2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { toast } from "sonner";
import type { BookedPlayer } from "./BookedPlayersModal";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PositionResult {
  player: {
    _id: string;
    name: string;
    email: string;
    ffIgn?: string;
    avatarUrl?: string;
  };
  placement?: number;
  killPosition?: number;
}

// Helper to get a stable player id (userId preferred, fallback to _id)
function getPlayerId(player: BookedPlayer): string {
  return player.userId ?? player._id ?? "";
}

export interface ResultPayload {
  matchId: string;
  result: PositionResult[];
}

interface PositionSlot {
  position: number;
  player: BookedPlayer | null;
}

// ---------------------------------------------------------------------------
// Player Select Component
// ---------------------------------------------------------------------------

function PlayerSelect({
  bookedPlayers,
  assignedPlayerIds,
  value,
  onChange,
}: {
  bookedPlayers: BookedPlayer[];
  assignedPlayerIds: Set<string>;
  value: BookedPlayer | null;
  onChange: (player: BookedPlayer | null) => void;
}) {
  return (
    <select
      className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      value={value ? getPlayerId(value) : ""}
      onChange={(e) => {
        const playerId = e.target.value;
        const player = bookedPlayers.find((p) => getPlayerId(p) === playerId) ?? null;
        onChange(player);
      }}
    >
      <option value="">— Select Player —</option>
      {bookedPlayers.map((player) => {
        const pid = getPlayerId(player);
        const isAssignedElsewhere = assignedPlayerIds.has(pid);
        return (
          <option key={pid} value={pid} disabled={isAssignedElsewhere}>
            {player.name} {player.ffIgn ? `(${player.ffIgn})` : ""}
          </option>
        );
      })}
    </select>
  );
}

// ---------------------------------------------------------------------------
// Set Result Modal
// ---------------------------------------------------------------------------

export function SetResultModal({
  open,
  onOpenChange,
  matchId,
  matchTitle,
  players,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  matchId: string;
  matchTitle: string;
  players: BookedPlayer[];
}) {
  const queryClient = useQueryClient();

  // Position slot state
  const [placementSlots, setPlacementSlots] = useState<PositionSlot[]>([
    { position: 1, player: null },
    { position: 2, player: null },
    { position: 3, player: null },
    { position: 4, player: null },
    { position: 5, player: null },
  ]);
  const [killSlots, setKillSlots] = useState<PositionSlot[]>([
    { position: 1, player: null },
    { position: 2, player: null },
    { position: 3, player: null },
  ]);

  // Track which player IDs are already assigned to placement slots (excluding current slot for toggle-off)
  const placementAssignedIds = useMemo(() => {
    const ids = new Set<string>();
    placementSlots.forEach((slot) => {
      if (slot.player) ids.add(getPlayerId(slot.player));
    });
    return ids;
  }, [placementSlots]);

  // Track which player IDs are already assigned to kill slots (excluding current slot for toggle-off)
  const killAssignedIds = useMemo(() => {
    const ids = new Set<string>();
    killSlots.forEach((slot) => {
      if (slot.player) ids.add(getPlayerId(slot.player));
    });
    return ids;
  }, [killSlots]);

  const filledCount = placementAssignedIds.size + killAssignedIds.size;

  const addResultMutation = useMutation({
    mutationKey: ["addResult", matchId],
    mutationFn: async (payload: ResultPayload) => {
      const res = await apiRequest<{ msg: string }>("/api/admin/addresult", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.success) throw new Error(res.error || "Failed to add result");
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data?.msg || "Result added successfully");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["adminMatches"] });
      // Reset form
      setPlacementSlots((prev) => prev.map((s) => ({ ...s, player: null })));
      setKillSlots((prev) => prev.map((s) => ({ ...s, player: null })));
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  function handlePlacementChange(position: number, player: BookedPlayer | null) {
    setPlacementSlots((prev) =>
      prev.map((s) => (s.position === position ? { ...s, player } : s))
    );
  }

  function handleKillChange(position: number, player: BookedPlayer | null) {
    setKillSlots((prev) =>
      prev.map((s) => (s.position === position ? { ...s, player } : s))
    );
  }

  function handleSubmit() {
    const selectedPlacements = placementSlots.filter((s) => s.player);
    const selectedKills = killSlots.filter((s) => s.player);

    if (selectedPlacements.length === 0 && selectedKills.length === 0) {
      toast.error("Please assign at least one player to a position");
      return;
    }

    // Build result array: [{ player, placement }, { player, killPosition }]
    const result: PositionResult[] = [
      ...selectedPlacements.map((slot) => ({
        player: {
          _id: getPlayerId(slot.player!),
          name: slot.player!.name,
          email: slot.player!.email,
          ffIgn: slot.player!.ffIgn,
          avatarUrl: slot.player!.avatarUrl,
        },
        placement: slot.position,
      })),
      ...selectedKills.map((slot) => ({
        player: {
          _id: getPlayerId(slot.player!),
          name: slot.player!.name,
          email: slot.player!.email,
          ffIgn: slot.player!.ffIgn,
          avatarUrl: slot.player!.avatarUrl,
        },
        killPosition: slot.position,
      })),
    ];

    addResultMutation.mutate({ matchId, result });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-success" />
            Set Match Results
          </DialogTitle>
          <DialogDescription>
            {matchTitle} — Assign players to placement and kill positions.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-2">
          {/* Placement Positions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-success" />
                Placement Winners
              </h4>
              <span className="text-xs text-muted-foreground">
                {placementSlots.filter((s) => s.player).length}/5
              </span>
            </div>
            <div className="border border-border rounded-lg overflow-hidden">
              {placementSlots.map((slot, index) => (
                <div
                  key={slot.position}
                  className={`flex items-center gap-3 px-3 py-2.5 ${
                    index % 2 === 0 ? "bg-muted/30" : "bg-card"
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center h-7 w-7 rounded-full text-xs font-bold shrink-0 ${
                      slot.position === 1
                        ? "bg-yellow-500/20 text-yellow-600"
                        : slot.position === 2
                        ? "bg-gray-400/20 text-gray-500"
                        : slot.position === 3
                        ? "bg-orange-500/20 text-orange-600"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {slot.position}
                  </span>
                  <span className="text-sm text-muted-foreground w-16 shrink-0">
                    {slot.position === 1 ? "1st" : slot.position === 2 ? "2nd" : slot.position === 3 ? "3rd" : slot.position === 4 ? "4th" : "5th"}
                  </span>
                  <div className="flex-1">
                    <PlayerSelect
                      bookedPlayers={players}
                      assignedPlayerIds={
                        slot.player
                          ? new Set([...placementAssignedIds].filter((id) => id !== getPlayerId(slot.player!)))
                          : placementAssignedIds
                      }
                      value={slot.player}
                      onChange={(player) => handlePlacementChange(slot.position, player)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Kill Positions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Target className="h-4 w-4 text-destructive" />
                Kill Winners
              </h4>
              <span className="text-xs text-muted-foreground">
                {killSlots.filter((s) => s.player).length}/3
              </span>
            </div>
            <div className="border border-border rounded-lg overflow-hidden">
              {killSlots.map((slot, index) => (
                <div
                  key={slot.position}
                  className={`flex items-center gap-3 px-3 py-2.5 ${
                    index % 2 === 0 ? "bg-muted/30" : "bg-card"
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center h-7 w-7 rounded-full text-xs font-bold shrink-0 ${
                      slot.position === 1
                        ? "bg-yellow-500/20 text-yellow-600"
                        : slot.position === 2
                        ? "bg-gray-400/20 text-gray-500"
                        : "bg-orange-500/20 text-orange-600"
                    }`}
                  >
                    {slot.position}
                  </span>
                  <span className="text-sm text-muted-foreground w-16 shrink-0">
                    {slot.position === 1 ? "1st" : slot.position === 2 ? "2nd" : "3rd"}
                  </span>
                  <div className="flex-1">
                    <PlayerSelect
                      bookedPlayers={players}
                      assignedPlayerIds={
                        slot.player
                          ? new Set([...killAssignedIds].filter((id) => id !== getPlayerId(slot.player!)))
                          : killAssignedIds
                      }
                      value={slot.player}
                      onChange={(player) => handleKillChange(slot.position, player)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          {filledCount > 0 && (
            <div className="border border-border rounded-lg p-3 bg-muted/30">
              <p className="text-xs font-medium text-foreground mb-2">
                Result Summary
              </p>
              <div className="space-y-1">
                {placementSlots
                  .filter((s) => s.player)
                  .map((s) => (
                    <div key={`p-${s.position}`} className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        #{s.position} Placement
                      </span>
                      <span className="font-medium text-foreground">
                        {s.player!.name} ({s.player!.ffIgn || "—"})
                      </span>
                    </div>
                  ))}
                {killSlots
                  .filter((s) => s.player)
                  .map((s) => (
                    <div key={`k-${s.position}`} className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        #{s.position} Kill
                      </span>
                      <span className="font-medium text-foreground">
                        {s.player!.name} ({s.player!.ffIgn || "—"})
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={addResultMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            variant="success"
            onClick={handleSubmit}
            disabled={addResultMutation.isPending || filledCount === 0}
          >
            {addResultMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Save {filledCount > 0 ? `${filledCount} Result${filledCount > 1 ? "s" : ""}` : "Result"}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}