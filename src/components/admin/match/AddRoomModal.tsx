"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DoorOpen, Loader2, CheckCircle2, KeyRound } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AddRoomPayload {
  matchId: string;
  roomId: string;
  roomPassword: string;
}

interface AddRoomModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  matchId: string;
  matchTitle: string;
}

// ---------------------------------------------------------------------------
// Add Room Modal
// ---------------------------------------------------------------------------

export function AddRoomModal({
  open,
  onOpenChange,
  matchId,
  matchTitle,
}: AddRoomModalProps) {
  const queryClient = useQueryClient();
  const [roomId, setRoomId] = useState("");
  const [roomPassword, setRoomPassword] = useState("");

  const addRoomMutation = useMutation({
    mutationKey: ["addRoom", matchId],
    mutationFn: async (payload: AddRoomPayload) => {
      const res = await apiRequest<{ msg: string }>("/api/admin/addroom", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.success) throw new Error(res.error || "Failed to add room");
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data?.msg || "Room added successfully");
      onOpenChange(false);
      setRoomId("");
      setRoomPassword("");
      queryClient.invalidateQueries({ queryKey: ["adminMatches"] });
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!roomId.trim() || !roomPassword.trim()) {
      toast.error("Please fill in both Room ID and Room Password");
      return;
    }

    addRoomMutation.mutate({
      matchId,
      roomId: roomId.trim(),
      roomPassword: roomPassword.trim(),
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DoorOpen className="h-5 w-5 text-success" />
            Add Room Credentials
          </DialogTitle>
          <DialogDescription>
            {matchTitle} — Enter the Free Fire room ID and password for this match.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="roomId" className="flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5" />
              Room ID
            </Label>
            <Input
              id="roomId"
              placeholder="e.g. 987654321"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              required
              disabled={addRoomMutation.isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="roomPassword" className="flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5" />
              Room Password
            </Label>
            <Input
              id="roomPassword"
              placeholder="e.g. FF2025"
              value={roomPassword}
              onChange={(e) => setRoomPassword(e.target.value)}
              required
              disabled={addRoomMutation.isPending}
            />
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={addRoomMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="success"
              disabled={addRoomMutation.isPending}
            >
              {addRoomMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Save Room
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}