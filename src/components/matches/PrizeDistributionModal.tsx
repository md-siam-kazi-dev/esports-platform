"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Trophy, Target } from "lucide-react";

// ---------------------------------------------------------------------------
// Prize Distribution Data
// ---------------------------------------------------------------------------

const PLACEMENT_PRIZES = [
  { position: 1, amount: 250, label: "1st Position" },
  { position: 2, amount: 150, label: "2nd Position" },
  { position: 3, amount: 100, label: "3rd Position" },
  { position: 4, amount: 70, label: "4th Position" },
  { position: 5, amount: 50, label: "5th Position" },
];

const KILL_PRIZES = [
  { position: 1, amount: 100, label: "1st Position" },
  { position: 2, amount: 50, label: "2nd Position" },
  { position: 3, amount: 30, label: "3rd Position" },
];

function formatTaka(value: number) {
  return `৳${value.toLocaleString("en-BD")}`;
}

// ---------------------------------------------------------------------------
// Prize Distribution Modal
// ---------------------------------------------------------------------------

export function PrizeDistributionModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-success" />
            Prize Distribution
          </DialogTitle>
          <DialogDescription>
            Prize money breakdown for this match. Placement and kill bonuses are
            paid out separately.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          {/* Placement Prizes */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-success" />
              Placement Prizes
            </h4>
            <div className="border border-border rounded-lg overflow-hidden">
              {PLACEMENT_PRIZES.map((prize, index) => (
                <div
                  key={prize.position}
                  className={`flex items-center justify-between px-4 py-2.5 text-sm ${
                    index % 2 === 0 ? "bg-muted/50" : "bg-card"
                  }`}
                >
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span
                      className={`inline-flex items-center justify-center h-5 w-5 rounded-full text-[10px] font-bold ${
                        prize.position === 1
                          ? "bg-yellow-500/20 text-yellow-600"
                          : prize.position === 2
                          ? "bg-gray-400/20 text-gray-500"
                          : prize.position === 3
                          ? "bg-orange-500/20 text-orange-600"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {prize.position}
                    </span>
                    {prize.label}
                  </span>
                  <span className="tabular-nums font-semibold text-success">
                    {formatTaka(prize.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Kill Prizes */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5">
              <Target className="h-4 w-4 text-destructive" />
              Kill Bonuses
            </h4>
            <div className="border border-border rounded-lg overflow-hidden">
              {KILL_PRIZES.map((prize, index) => (
                <div
                  key={prize.position}
                  className={`flex items-center justify-between px-4 py-2.5 text-sm ${
                    index % 2 === 0 ? "bg-muted/50" : "bg-card"
                  }`}
                >
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span
                      className={`inline-flex items-center justify-center h-5 w-5 rounded-full text-[10px] font-bold ${
                        prize.position === 1
                          ? "bg-yellow-500/20 text-yellow-600"
                          : prize.position === 2
                          ? "bg-gray-400/20 text-gray-500"
                          : "bg-orange-500/20 text-orange-600"
                      }`}
                    >
                      {prize.position}
                    </span>
                    {prize.label}
                  </span>
                  <span className="tabular-nums font-semibold text-destructive">
                    {formatTaka(prize.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}