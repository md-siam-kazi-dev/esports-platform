"use client";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Eye, CheckCircle2, XCircle, Loader2, Ban } from "lucide-react";
import type { Player } from "./types";
import { getInitials, formatTaka } from "./types";
import { StatusBadge } from "./StatusBadge";

export function PlayerTable({
  players,
  onViewDetails,
  onApprove,
  onReject,
  onBan,
  approvingId,
  rejectingId,
  banningId,
}: {
  players: Player[];
  onViewDetails: (player: Player) => void;
  onApprove: (player: Player) => void;
  onReject: (player: Player) => void;
  onBan?: (player: Player) => void;
  approvingId?: string;
  rejectingId?: string;
  banningId?: string;
}) {
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left p-4 text-sm font-medium text-muted-foreground min-w-[220px]">
                Player
              </th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground whitespace-nowrap">
                Deposit
              </th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground whitespace-nowrap">
                Balance
              </th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground whitespace-nowrap">
                Win
              </th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground whitespace-nowrap">
                Withdraw
              </th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground whitespace-nowrap">
                Status
              </th>
              <th className="text-right p-4 text-sm font-medium text-muted-foreground whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {players.map((player) => (
              <tr
                key={player._id}
                className="hover:bg-muted/30 transition-colors"
              >
                {/* Player (avatar + name + email) */}
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 border border-border shrink-0">
                      <AvatarImage src={player.avatarUrl} alt={player.name} />
                      <AvatarFallback>{getInitials(player.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {player.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {player.email}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Deposit */}
                <td className="p-4">
                  <span className="text-sm font-semibold tabular-nums text-success">
                    {formatTaka(player.totalDeposit)}
                  </span>
                </td>

                {/* Balance */}
                <td className="p-4">
                  <span className="text-sm font-semibold tabular-nums">
                    {formatTaka(player.walletBalance)}
                  </span>
                </td>

                {/* Win */}
                <td className="p-4">
                  <span className="text-sm font-semibold tabular-nums text-warning">
                    {formatTaka(player.totalWinMoney)}
                  </span>
                </td>

                {/* Withdraw */}
                <td className="p-4">
                  <span className="text-sm font-semibold tabular-nums text-destructive">
                    {formatTaka(player.totalWithdraw)}
                  </span>
                </td>

                {/* Status */}
                <td className="p-4">
                  <StatusBadge status={player.verificationStatus} />
                </td>

                {/* Actions */}
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-1 lg:gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="px-2 lg:px-3"
                      onClick={() => onViewDetails(player)}
                    >
                      <Eye className="h-3.5 w-3.5 shrink-0" />
                      <span className="hidden lg:inline">Details</span>
                    </Button>

                    {/* Pending → show Approve / Reject */}
                    {player.verificationStatus === "pending" && (
                      <>
                        <Button
                          variant="success"
                          size="sm"
                          className="px-2 lg:px-3"
                          onClick={() => onApprove(player)}
                          disabled={approvingId === player._id}
                        >
                          {approvingId === player._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span className="hidden lg:inline">Approve</span>
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="px-2 lg:px-3"
                          onClick={() => onReject(player)}
                          disabled={rejectingId === player._id}
                        >
                          {rejectingId === player._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span className="hidden lg:inline">Reject</span>
                        </Button>
                      </>
                    )}

                    {/* Approved → show Ban */}
                    {player.verificationStatus === "approved" && onBan && (
                      <Button
                        variant="destructive"
                        size="sm"
                        className="px-2 lg:px-3"
                        onClick={() => onBan(player)}
                        disabled={banningId === player._id}
                      >
                        {banningId === player._id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                        ) : (
                          <Ban className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span className="hidden lg:inline">Ban</span>
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}