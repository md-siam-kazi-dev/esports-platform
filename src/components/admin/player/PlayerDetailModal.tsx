"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  User,
  Mail,
  Gamepad2,
  Shield,
  Wallet,
  TrendingUp,
  TrendingDown,
  Trophy,
  Clock,
  Ban,
} from "lucide-react";
import type { Player } from "./types";
import { getInitials, formatTaka } from "./types";
import { StatusBadge } from "./StatusBadge";
import { DetailRow } from "./DetailRow";

export function PlayerDetailModal({
  player,
  open,
  onOpenChange,
  onApprove,
  onReject,
  onBan,
  isApproving,
  isRejecting,
  isBanning,
}: {
  player: Player | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove: (player: Player) => void;
  onReject: (player: Player) => void;
  onBan?: (player: Player) => void;
  isApproving: boolean;
  isRejecting: boolean;
  isBanning?: boolean;
}) {
  if (!player) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border-2 border-border">
              <AvatarImage src={player.avatarUrl} alt={player.name} />
              <AvatarFallback>{getInitials(player.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-lg truncate">{player.name}</p>
              <p className="text-sm font-normal text-muted-foreground truncate">
                {player.email}
              </p>
            </div>
          </DialogTitle>
          <DialogDescription>
            Full player profile and account details.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1">
          {/* Identity */}
          <DetailRow
            icon={<User className="h-4 w-4" />}
            label="Display Name"
            value={player.name}
          />
          <DetailRow
            icon={<Mail className="h-4 w-4" />}
            label="Email"
            value={player.email}
          />
          <DetailRow
            icon={<Gamepad2 className="h-4 w-4" />}
            label="Free Fire UID"
            value={player.ffUid}
          />
          <DetailRow
            icon={<Gamepad2 className="h-4 w-4" />}
            label="Free Fire IGN"
            value={player.ffIgn}
          />

          {/* Status */}
          <DetailRow
            icon={<Shield className="h-4 w-4" />}
            label="Verification Status"
            value={<StatusBadge status={player.verificationStatus} />}
          />
          <DetailRow
            icon={<Shield className="h-4 w-4" />}
            label="Role"
            value={
              <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border bg-muted text-muted-foreground capitalize">
                {player.role}
              </span>
            }
          />
          <DetailRow
            icon={<Ban className="h-4 w-4" />}
            label="Banned"
            value={
              <span
                className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${
                  player.banned
                    ? "text-destructive bg-destructive/10 border-destructive/20"
                    : "text-success bg-success/10 border-success/20"
                }`}
              >
                {player.banned ? "Yes" : "No"}
              </span>
            }
          />

          {/* Financial */}
          <DetailRow
            icon={<Wallet className="h-4 w-4" />}
            label="Wallet Balance"
            value={
              <span className="font-semibold tabular-nums">
                {formatTaka(player.walletBalance)}
              </span>
            }
          />
          <DetailRow
            icon={<TrendingUp className="h-4 w-4 text-success" />}
            label="Total Deposit"
            value={
              <span className="font-semibold tabular-nums text-success">
                {formatTaka(player.totalDeposit)}
              </span>
            }
          />
          <DetailRow
            icon={<TrendingDown className="h-4 w-4 text-destructive" />}
            label="Total Withdraw"
            value={
              <span className="font-semibold tabular-nums text-destructive">
                {formatTaka(player.totalWithdraw)}
              </span>
            }
          />
          <DetailRow
            icon={<Trophy className="h-4 w-4 text-warning" />}
            label="Total Win Money"
            value={
              <span className="font-semibold tabular-nums text-warning">
                {formatTaka(player.totalWinMoney)}
              </span>
            }
          />

          {/* Stats */}
          <DetailRow
            icon={<Gamepad2 className="h-4 w-4" />}
            label="Total Matches Played"
            value={
              <span className="font-semibold tabular-nums">
                {player.totalMatch}
              </span>
            }
          />

          {/* Timestamps */}
          <DetailRow
            icon={<Clock className="h-4 w-4" />}
            label="Joined"
            value={
              <span className="tabular-nums">
                {new Date(player.createdAt).toLocaleDateString("en-BD", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            }
          />
        </div>

        {/* Screenshot */}
        {player.ffScreenshotUrl && (
          <div className="mt-2">
            <p className="text-xs text-muted-foreground mb-2">
              FF ID Screenshot
            </p>
            <div className="relative rounded-lg overflow-hidden border border-border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={player.ffScreenshotUrl}
                alt="FF ID Screenshot"
                className="w-full h-auto max-h-48 object-contain"
              />
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
          {player.verificationStatus === "pending" && (
            <>
              <Button
                variant="success"
                onClick={() => onApprove(player)}
                disabled={isApproving}
              >
                {isApproving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Approving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Approve Player
                  </>
                )}
              </Button>
              <Button
                variant="destructive"
                onClick={() => onReject(player)}
                disabled={isRejecting}
              >
                {isRejecting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" />
                    Reject Player
                  </>
                )}
              </Button>
            </>
          )}

          {/* Approved → show Ban button */}
          {player.verificationStatus === "approved" && onBan && (
            <Button
              variant="destructive"
              onClick={() => onBan(player)}
              disabled={isBanning}
            >
              {isBanning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Banning...
                </>
              ) : (
                <>
                  <Ban className="h-4 w-4" />
                  Ban Player
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}