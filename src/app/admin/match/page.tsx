"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, Plus, Search, MoreHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

export default function AdminMatchPage() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isPending) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const user = session?.user as { role?: string } | undefined;
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-muted-foreground">Access denied. Admin only.</p>
        <Button onClick={() => router.push("/")}>Go Home</Button>
      </div>
    );
  }

  const matches = [
    { id: 1, title: "Match #1", mode: "SOLO", status: "UPCOMING", slots: "0/48", entryFee: 1000 },
    { id: 2, title: "Match #2", mode: "DUO", status: "FULL", slots: "24/24", entryFee: 2000 },
    { id: 3, title: "Match #3", mode: "SQUAD", status: "LIVE", slots: "48/48", entryFee: 5000 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Matches
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create and manage matches
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search matches..." className="pl-9 w-48" />
          </div>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4" />
                Add Match
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Match</DialogTitle>
              </DialogHeader>
              <form className="space-y-4 mt-4" onSubmit={(e) => { e.preventDefault(); setAddOpen(false); }}>
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" placeholder="Match title" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mode">Mode</Label>
                  <select id="mode" className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" required>
                    <option value="SOLO">Solo</option>
                    <option value="DUO">Duo</option>
                    <option value="SQUAD">Squad</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gameMode">Game Mode</Label>
                  <select id="gameMode" className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" required>
                    <option value="Battle Royale">Battle Royale</option>
                    <option value="Clash Squad">Clash Squad</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="slotCount">Slots</Label>
                    <Input id="slotCount" type="number" placeholder="48" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="entryFee">Entry Fee (poisha)</Label>
                    <Input id="entryFee" type="number" placeholder="1000" required />
                  </div>
                </div>
                <Button type="submit" className="w-full">Create Match</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Match</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Mode</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Slots</th>
              <th className="text-right p-4 text-sm font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {matches.map((match) => (
              <tr key={match.id} className="hover:bg-muted/50 transition-colors">
                <td className="p-4">
                  <p className="text-sm font-medium text-foreground">{match.title}</p>
                </td>
                <td className="p-4">
                  <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                    {match.mode}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded ${
                    match.status === "UPCOMING" ? "text-muted-foreground bg-muted" :
                    match.status === "FULL" ? "text-warning bg-warning/10" :
                    match.status === "LIVE" ? "text-success bg-success/10" :
                    "text-destructive bg-destructive/10"
                  }`}>
                    {match.status}
                  </span>
                </td>
                <td className="p-4 text-sm tabular-nums text-foreground">{match.slots}</td>
                <td className="p-4 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Set Room ID</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">Cancel Match</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}