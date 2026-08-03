"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  Eye,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  Loader2,
  Ban,
} from "lucide-react";
import type { Player } from "./types";
import { getInitials, formatTaka } from "./types";
import { StatusBadge } from "./StatusBadge";

export function PlayerCard({
  player,
  onViewDetails,
  onApprove,
  onReject,
  onBan,
  isApproving,
  isRejecting,
  isBanning,
}: {
  player: Player;
  onViewDetails: (player: Player) => void;
  onApprove: (player: Player) => void;
  onReject: (player: Player) => void;
  onBan?: (player: Player) => void;
  isApproving: boolean;
  isRejecting: boolean;
  isBanning?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-border rounded-lg bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <Avatar className="h-10 w-10 border border-border shrink-0">
          <AvatarImage src={player.avatarUrl} alt={player.name} />
          <AvatarFallback>{getInitials(player.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground truncate">
            {player.name}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {player.email}
          </p>
        </div>
        <StatusBadge status={player.verificationStatus} />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-px bg-border">
        <div className="bg-card p-3">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            Deposit
          </p>
          <p className="text-sm font-semibold tabular-nums text-success">
            {formatTaka(player.totalDeposit)}
          </p>
        </div>
        <div className="bg-card p-3">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            Balance
          </p>
          <p className="text-sm font-semibold tabular-nums">
            {formatTaka(player.walletBalance)}
          </p>
        </div>
        <div className="bg-card p-3">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            Win
          </p>
          <p className="text-sm font-semibold tabular-nums text-warning">
            {formatTaka(player.totalWinMoney)}
          </p>
        </div>
        <div className="bg-card p-3">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            Withdraw
          </p>
          <p className="text-sm font-semibold tabular-nums text-destructive">
            {formatTaka(player.totalWithdraw)}
          </p>
        </div>
      </div>

      {/* Expanded Info */}
      {expanded && (
        <div className="px-4 pb-3 pt-2 space-y-2 border-t border-border">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">FF UID</span>
            <span className="font-medium">{player.ffUid}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">FF IGN</span>
            <span className="font-medium">{player.ffIgn}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Matches</span>
            <span className="font-medium tabular-nums">
              {player.totalMatch}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Role</span>
            <span className="font-medium capitalize">{player.role}</span>
          </div>
        </div>
      )}

      {/* Actions — compact icon-only buttons for mobile */}
      <div className="flex flex-wrap items-center gap-1 p-3 pt-0">
        <Button
          variant="outline"
          size="sm"
          className="flex-[1_1_auto] min-w-0 h-9 px-2"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <ChevronUp className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" />
          )}
          <span className="sr-only">{expanded ? "Less" : "More"}</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-[1_1_auto] min-w-0 h-9 px-2"
          onClick={() => onViewDetails(player)}
        >
          <Eye className="h-4 w-4 shrink-0" />
          <span className="sr-only">Details</span>
        </Button>

        {/* Pending → Approve / Reject */}
        {player.verificationStatus === "pending" && (
          <>
            <Button
              variant="success"
              size="sm"
              className="flex-[1_1_auto] min-w-0 h-9 px-2"
              onClick={() => onApprove(player)}
              disabled={isApproving}
            >
              {isApproving ? (
                <Loader2 className="h-4 w-4 animate-spin shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              <span className="sr-only">Approve</span>
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="flex-[1_1_auto] min-w-0 h-9 px-2"
              onClick={() => onReject(player)}
              disabled={isRejecting}
            >
              {isRejecting ? (
                <Loader2 className="h-4 w-4 animate-spin shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0" />
              )}
              <span className="sr-only">Reject</span>
            </Button>
          </>
        )}

        {/* Approved → Ban */}
        {player.verificationStatus === "approved" && onBan && (
          <Button
            variant="destructive"
            size="sm"
            className="flex-[1_1_auto] min-w-0 h-9 px-2"
            onClick={() => onBan(player)}
            disabled={isBanning}
          >
            {isBanning ? (
              <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            ) : (
              <Ban className="h-4 w-4 shrink-0" />
            )}
            <span className="sr-only">Ban</span>
          </Button>
        )}
      </div>
    </div>
  );
}