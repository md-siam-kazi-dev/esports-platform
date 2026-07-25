"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Search, Shield, ShieldOff, CheckCircle2, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

export default function AdminPlayerPage() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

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

  const players = [
    { id: 1, name: "Player 1", email: "player1@example.com", ffUid: "123456789", status: "APPROVED" },
    { id: 2, name: "Player 2", email: "player2@example.com", ffUid: "987654321", status: "PENDING" },
    { id: 3, name: "Player 3", email: "player3@example.com", ffUid: "456789123", status: "REJECTED" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Players
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage registered players
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search players..." className="pl-9 w-64" />
        </div>
      </div>

      <div className="border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Player</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">FF UID</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
              <th className="text-right p-4 text-sm font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {players.map((player) => (
              <tr key={player.id} className="hover:bg-muted/50 transition-colors">
                <td className="p-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">{player.name}</p>
                    <p className="text-xs text-muted-foreground">{player.email}</p>
                  </div>
                </td>
                <td className="p-4 text-sm text-foreground">{player.ffUid}</td>
                <td className="p-4">
                  <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded ${
                    player.status === "APPROVED" ? "text-success bg-success/10" :
                    player.status === "PENDING" ? "text-warning bg-warning/10" :
                    "text-destructive bg-destructive/10"
                  }`}>
                    {player.status === "APPROVED" ? <CheckCircle2 className="h-3 w-3" /> :
                     player.status === "PENDING" ? <XCircle className="h-3 w-3" /> :
                     <ShieldOff className="h-3 w-3" />}
                    {player.status}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">Actions</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem className="text-success">
                        <CheckCircle2 className="h-4 w-4" /> Approve
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        <XCircle className="h-4 w-4" /> Reject
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Shield className="h-4 w-4" /> Change Role
                      </DropdownMenuItem>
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