"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Users, User } from "lucide-react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface BookedPlayer {
  _id?: string;
  userId?: string;
  name: string;
  email: string;
  ffIgn?: string;
  avatarUrl?: string;
}

// ---------------------------------------------------------------------------
// Player avatar with graceful fallback
// ---------------------------------------------------------------------------

function PlayerAvatar({ player }: { player: BookedPlayer }) {
  const [failed, setFailed] = useState(false);

  if (!player.avatarUrl || failed) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <User className="h-4 w-4 text-muted-foreground" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={player.avatarUrl}
      alt={player.name}
      className="h-full w-full object-cover"
      onError={() => setFailed(true)}
    />
  );
}

// ---------------------------------------------------------------------------
// Booked Players Modal
// ---------------------------------------------------------------------------

export function BookedPlayersModal({
  open,
  onOpenChange,
  matchTitle,
  players,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  matchTitle: string;
  players: BookedPlayer[];
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-success" />
            Booked Players
          </DialogTitle>
          <DialogDescription>
            {matchTitle} — {players.length} player{players.length !== 1 ? "s" : ""} joined
          </DialogDescription>
        </DialogHeader>

        {players.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2">
            <Users className="h-10 w-10 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              No players have joined this match yet.
            </p>
          </div>
        ) : (
          <div className="mt-2 border border-border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground">#</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground">Player</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground">FF IGN</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {players.map((player, index) => (
                  <tr key={player.userId ?? player._id ?? index} className="hover:bg-muted/50 transition-colors">
                    <td className="p-3 text-sm tabular-nums text-muted-foreground">
                      {index + 1}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <div className="relative h-8 w-8 rounded-full overflow-hidden bg-muted shrink-0">
                          <PlayerAvatar player={player} />
                        </div>
                        <span className="text-sm font-medium text-foreground">
                          {player.name}
                        </span>
                      </div>
                    </td>
                    <td className="p-3 text-sm text-foreground">
                      {player.ffIgn || "—"}
                    </td>
                    <td className="p-3 text-sm text-muted-foreground truncate max-w-[160px]">
                      {player.email}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}