"use client";

import { useState, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { Loader2, XCircle, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner"; // or whatever toast lib you use
import type { Player, FilterTab } from "@/components/admin/player";
import {
  PlayerFilters,
  PlayerTable,
  PlayerCard,
  PlayerDetailModal,
} from "@/components/admin/player";

type VerifyAction = "approved" | "rejected" | "banned";

interface VerifyPayload {
  id: string;
  email?: string;
  action: VerifyAction;
}

export default function AdminPlayerPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const queryClient = useQueryClient();

  // Fetch players from backend
  const {
    data: playersResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["adminPlayer"],
    queryFn: async () => {
      const res = await apiRequest<{ users: Player[] }>("/api/admin/users", {
        method: "GET",
      });
      return res;
    },
  });

  const players: Player[] = (playersResponse?.data ?? []) as Player[];

  // ---- Verify mutation (approve / reject) ----
  const verifyMutation = useMutation({
    mutationFn: async ({ id, email, action }: VerifyPayload) => {
      return apiRequest("/api/admin/userverify", {
        method: "POST",
        body: JSON.stringify({ id, action }),
      });
    },
    onSuccess: (_data, variables) => {
      // Refresh the player list so the new verificationStatus (and Banned button) shows up
      queryClient.invalidateQueries({ queryKey: ["adminPlayer"] });

      const messages: Record<string, string> = {
        approved: "Player approved successfully",
        rejected: "Player rejected",
        banned: "Player banned successfully",
      };
      toast.success(messages[variables.action] ?? "Action completed");

      setDetailModalOpen(false);
    },
    onError: (err) => {
      console.error("Verify error:", err);
      toast.error("Failed to update verification status");
    },
  });

  // Filter by tab + search
  const filteredPlayers = useMemo(() => {
    return players.filter((player) => {
      if (activeTab === "approved" && player.verificationStatus !== "approved")
        return false;
      if (activeTab === "pending" && player.verificationStatus !== "pending")
        return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          player.name.toLowerCase().includes(q) ||
          player.email.toLowerCase().includes(q) ||
          player.ffUid.toLowerCase().includes(q) ||
          player.ffIgn.toLowerCase().includes(q)
        );
      }

      return true;
    });
  }, [players, activeTab, searchQuery]);

  const tabCounts = useMemo(() => {
    return {
      all: players.length,
      approved: players.filter((p) => p.verificationStatus === "approved").length,
      pending: players.filter((p) => p.verificationStatus === "pending").length,
    };
  }, [players]);

  const handleViewDetails = (player: Player) => {
    setSelectedPlayer(player);
    setDetailModalOpen(true);
  };

  // ---- Simple wrappers that call the mutation ----
  const handleApprove = (player: Player) => {
    verifyMutation.mutate({ id: player._id, email: player.email, action: "approved" });
  };

  const handleReject = (player: Player) => {
    verifyMutation.mutate({ id: player._id, email: player.email, action: "rejected" });
  };

  const handleBan = (player: Player) => {
    verifyMutation.mutate({ id: player._id, action: "banned" });
  };

  // Track which specific row is loading (mutation only stores the last variables)
  const isMutatingId =
    verifyMutation.isPending ? verifyMutation.variables?.id : undefined;
  const isMutatingAction = verifyMutation.variables?.action;

  return (
    <div className="space-y-6">
      <PlayerFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        tabCounts={tabCounts}
      />

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading players...</p>
        </div>
      )}

      {isError && !isLoading && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <XCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive font-medium">Failed to load players</p>
          <p className="text-xs text-muted-foreground">
            {error instanceof Error ? error.message : "An unexpected error occurred"}
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Try Again
          </Button>
        </div>
      )}

      {!isLoading && !isError && filteredPlayers.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <User className="h-10 w-10 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground font-medium">
            {searchQuery
              ? "No players match your search"
              : activeTab !== "all"
              ? `No ${activeTab} players found`
              : "No players registered yet"}
          </p>
          {searchQuery && (
            <Button variant="ghost" size="sm" onClick={() => setSearchQuery("")}>
              Clear search
            </Button>
          )}
        </div>
      )}

      {!isLoading && !isError && filteredPlayers.length > 0 && (
        <>
          <div className="hidden md:block">
            <PlayerTable
              players={filteredPlayers}
              onViewDetails={handleViewDetails}
              onApprove={handleApprove}
              onReject={handleReject}
              onBan={handleBan}
              approvingId={isMutatingAction === "approved" ? isMutatingId : undefined}
              rejectingId={isMutatingAction === "rejected" ? isMutatingId : undefined}
              banningId={isMutatingAction === "banned" ? isMutatingId : undefined}
            />
          </div>

          <div className="md:hidden space-y-3">
            {filteredPlayers.map((player) => (
              <PlayerCard
                key={player._id}
                player={player}
                onViewDetails={handleViewDetails}
                onApprove={handleApprove}
                onReject={handleReject}
                onBan={handleBan}
                isApproving={isMutatingAction === "approved" && isMutatingId === player._id}
                isRejecting={isMutatingAction === "rejected" && isMutatingId === player._id}
                isBanning={isMutatingAction === "banned" && isMutatingId === player._id}
              />
            ))}
          </div>
        </>
      )}

      <PlayerDetailModal
        player={selectedPlayer}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        onApprove={handleApprove}
        onReject={handleReject}
        onBan={handleBan}
        isApproving={isMutatingAction === "approved" && isMutatingId === selectedPlayer?._id}
        isRejecting={isMutatingAction === "rejected" && isMutatingId === selectedPlayer?._id}
        isBanning={isMutatingAction === "banned" && isMutatingId === selectedPlayer?._id}
      />
    </div>
  );
}