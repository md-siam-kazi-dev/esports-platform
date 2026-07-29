"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, CheckCircle2, XCircle, Clock } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export default function AdminDepositPage() {
  const deposits = [
    { id: 1, userId: "Player 1", amount: 500, method: "BKASH", number: "01XXXXXXXXX", ref: "TXN123", status: "PENDING", date: "2024-01-15" },
    { id: 2, userId: "Player 2", amount: 1000, method: "NAGAD", number: "01XXXXXXXXX", ref: "TXN456", status: "APPROVED", date: "2024-01-14" },
    { id: 3, userId: "Player 3", amount: 200, method: "ROCKET", number: "01XXXXXXXXX", ref: "TXN789", status: "REJECTED", date: "2024-01-13" },
  ];

  function handleApprove(id: number) {
    toast.success(`Deposit #${id} approved`);
  }

  function handleReject(id: number) {
    toast.success(`Deposit #${id} rejected`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Deposit Requests
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review and approve deposit requests
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search deposits..." className="pl-9 w-64" />
        </div>
      </div>

      <div className="border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Player</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Amount</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Method</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Payer Number</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Reference</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
              <th className="text-right p-4 text-sm font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {deposits.map((d) => (
              <tr key={d.id} className="hover:bg-muted/50 transition-colors">
                <td className="p-4 text-sm text-foreground">{d.userId}</td>
                <td className="p-4 text-sm font-medium tabular-nums text-foreground">৳{(d.amount).toFixed(2)}</td>
                <td className="p-4">
                  <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                    {d.method}
                  </span>
                </td>
                <td className="p-4 text-sm text-foreground">{d.number}</td>
                <td className="p-4 text-sm text-muted-foreground font-mono">{d.ref}</td>
                <td className="p-4">
                  <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded ${
                    d.status === "APPROVED" ? "text-success bg-success/10" :
                    d.status === "PENDING" ? "text-warning bg-warning/10" :
                    "text-destructive bg-destructive/10"
                  }`}>
                    {d.status === "APPROVED" ? <CheckCircle2 className="h-3 w-3" /> :
                     d.status === "PENDING" ? <Clock className="h-3 w-3" /> :
                     <XCircle className="h-3 w-3" />}
                    {d.status}
                  </span>
                </td>
                <td className="p-4 text-sm text-muted-foreground">{d.date}</td>
                <td className="p-4 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">Actions</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleApprove(d.id)}>
                        <CheckCircle2 className="h-4 w-4 text-success" /> Approve
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleReject(d.id)}>
                        <XCircle className="h-4 w-4" /> Reject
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