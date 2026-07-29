"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { Loader2, XCircle, User, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Player, FilterTab } from "@/components/admin/player";
import {
  PlayerFilters,
  PlayerTable,
  PlayerCard,
  PlayerDetailModal,
} from "@/components/admin/player";

export default function AdminPlayerPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);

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

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
  const players: Player[] = (playersResponse?.data ?? []) as Player[];

  // Filter by tab + search
  const filteredPlayers = useMemo(() => {
    return players.filter((player) => {
      // Tab filter
      if (activeTab === "approved" && player.verificationStatus !== "approved")
        return false;
      if (activeTab === "pending" && player.verificationStatus !== "pending")
        return false;

      // Search filter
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

  // Tab counts
  const tabCounts = useMemo(() => {
    return {
      all: players.length,
      approved: players.filter((p) => p.verificationStatus === "approved")
        .length,
      pending: players.filter((p) => p.verificationStatus === "pending")
        .length,
    };
  }, [players]);

  // Handlers
  const handleViewDetails = (player: Player) => {
    setSelectedPlayer(player);
    setDetailModalOpen(true);
  };

  const handleApprove = async (playerId: string) => {
    setApprovingId(playerId);
    try {
      // TODO: Implement actual API call
      // const res = await apiRequest(`/api/admin/users/${playerId}/verification`, {
      //   method: "PATCH",
      //   body: { verificationStatus: "approved" },
      // });
      // if (res.success) {
      //   toast.success("Player approved successfully");
      //   refetch();
      //   setDetailModalOpen(false);
      // } else {
      //   toast.error(res.error || "Failed to approve player");
      // }

      // Simulate API call — remove when implementing
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log("Approve player:", playerId);
    } catch (err) {
      console.error("Approve error:", err);
    } finally {
      setApprovingId(null);
    }
  };

  const handleReject = async (playerId: string) => {
    setRejectingId(playerId);
    try {
      // TODO: Implement actual API call
      // const res = await apiRequest(`/api/admin/users/${playerId}/verification`, {
      //   method: "PATCH",
      //   body: { verificationStatus: "rejected" },
      // });
      // if (res.success) {
      //   toast.success("Player rejected");
      //   refetch();
      //   setDetailModalOpen(false);
      // } else {
      //   toast.error(res.error || "Failed to reject player");
      // }

      // Simulate API call — remove when implementing
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log("Reject player:", playerId);
    } catch (err) {
      console.error("Reject error:", err);
    } finally {
      setRejectingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters: Header + Search + Tabs */}
      <PlayerFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        tabCounts={tabCounts}
      />

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading players...</p>
        </div>
      )}

      {/* Error State */}
      {isError && !isLoading && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <XCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive font-medium">
            Failed to load players
          </p>
          <p className="text-xs text-muted-foreground">
            {error instanceof Error
              ? error.message
              : "An unexpected error occurred"}
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Try Again
          </Button>
        </div>
      )}

      {/* Empty State */}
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
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchQuery("")}
            >
              Clear search
            </Button>
          )}
        </div>
      )}

      {/* Data Views */}
      {!isLoading && !isError && filteredPlayers.length > 0 && (
        <>
          {/* Desktop Table — hidden on small screens */}
          <div className="hidden md:block">
            <PlayerTable
              players={filteredPlayers}
              onViewDetails={handleViewDetails}
              onApprove={handleApprove}
              onReject={handleReject}
              approvingId={approvingId}
              rejectingId={rejectingId}
            />
          </div>

          {/* Mobile Cards — shown on small screens */}
          <div className="md:hidden space-y-3">
            {filteredPlayers.map((player) => (
              <PlayerCard
                key={player._id}
                player={player}
                onViewDetails={handleViewDetails}
                onApprove={handleApprove}
                onReject={handleReject}
                isApproving={approvingId === player._id}
                isRejecting={rejectingId === player._id}
              />
            ))}
          </div>
        </>
      )}

      {/* Detail Modal */}
      <PlayerDetailModal
        player={selectedPlayer}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        onApprove={handleApprove}
        onReject={handleReject}
        isApproving={approvingId === selectedPlayer?._id}
        isRejecting={rejectingId === selectedPlayer?._id}
      />
    </div>
  );
}