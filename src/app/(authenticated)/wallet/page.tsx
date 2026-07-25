"use client";

import { useEffect, useState } from "react";
// import { authClient } from "@/lib/auth";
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
import {
  Loader2,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";

export default function WalletPage() {
  const { data: session, isPending } = useSession();
  const [mounted, setMounted] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const transactions = [
    { id: 1, type: "DEPOSIT", amount: 500, status: "APPROVED", method: "BKASH", date: "2024-01-15" },
    { id: 2, type: "ENTRY_FEE", amount: -100, status: "APPROVED", method: null, date: "2024-01-14" },
    { id: 3, type: "PAYOUT", amount: 250, status: "APPROVED", method: null, date: "2024-01-13" },
    { id: 4, type: "WITHDRAWAL", amount: -200, status: "PENDING", method: "NAGAD", date: "2024-01-12" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          Wallet
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your funds and view transaction history
        </p>
      </div>

      {/* Balance Card */}
      <div className="border border-border bg-card rounded-lg p-6">
        <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
          Current Balance
        </p>
        <p className="text-3xl md:text-4xl font-bold tabular-nums mt-2 text-foreground">
          ৳0.00
        </p>
        <div className="flex items-center gap-3 mt-4">
          <Dialog open={depositOpen} onOpenChange={setDepositOpen}>
            <DialogTrigger asChild>
              <Button>
                <ArrowDownLeft className="h-4 w-4" />
                Deposit
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Deposit Funds</DialogTitle>
              </DialogHeader>
              <form className="space-y-4 mt-4" onSubmit={(e) => { e.preventDefault(); setIsSubmitting(true); setTimeout(() => { setIsSubmitting(false); setDepositOpen(false); toast.success("Deposit request submitted"); }, 1000); }}>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (৳)</Label>
                  <Input id="amount" type="number" placeholder="Enter amount" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="method">Payment Method</Label>
                  <select id="method" className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" required>
                    <option value="">Select method</option>
                    <option value="BKASH">bKash</option>
                    <option value="NAGAD">Nagad</option>
                    <option value="ROCKET">Rocket</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="number">Payer Number</Label>
                  <Input id="number" type="text" placeholder="01XXXXXXXXX" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ref">Reference Number</Label>
                  <Input id="ref" type="text" placeholder="Transaction ID" required />
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? <><Loader2 className="animate-spin" /> Submitting...</> : "Submit Deposit"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <ArrowUpRight className="h-4 w-4" />
                Withdraw
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Withdraw Funds</DialogTitle>
              </DialogHeader>
              <form className="space-y-4 mt-4" onSubmit={(e) => { e.preventDefault(); setIsSubmitting(true); setTimeout(() => { setIsSubmitting(false); setWithdrawOpen(false); toast.success("Withdrawal request submitted"); }, 1000); }}>
                <div className="space-y-2">
                  <Label htmlFor="w-amount">Amount (৳)</Label>
                  <Input id="w-amount" type="number" placeholder="Enter amount" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="w-method">Payment Method</Label>
                  <select id="w-method" className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" required>
                    <option value="">Select method</option>
                    <option value="BKASH">bKash</option>
                    <option value="NAGAD">Nagad</option>
                    <option value="ROCKET">Rocket</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="w-number">Account Number</Label>
                  <Input id="w-number" type="text" placeholder="01XXXXXXXXX" required />
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? <><Loader2 className="animate-spin" /> Submitting...</> : "Request Withdrawal"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Transaction History */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">
          Transaction History
        </h2>
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="divide-y divide-border">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${
                    tx.type === "DEPOSIT" || tx.type === "PAYOUT"
                      ? "bg-success/10"
                      : tx.type === "ENTRY_FEE"
                      ? "bg-warning/10"
                      : "bg-destructive/10"
                  }`}>
                    {tx.type === "DEPOSIT" || tx.type === "PAYOUT" ? (
                      <ArrowDownLeft className={`h-4 w-4 ${tx.type === "PAYOUT" ? "text-success" : "text-success"}`} />
                    ) : (
                      <ArrowUpRight className="h-4 w-4 text-destructive" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {tx.type.replace("_", " ")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {tx.method ? `${tx.method} • ` : ""}{tx.date}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium tabular-nums ${
                    tx.amount > 0 ? "text-success" : "text-destructive"
                  }`}>
                    {tx.amount > 0 ? "+" : ""}৳{Math.abs(tx.amount)}.00
                  </p>
                  <span className={`inline-flex items-center gap-1 text-xs ${
                    tx.status === "APPROVED" ? "text-success" :
                    tx.status === "PENDING" ? "text-warning" : "text-destructive"
                  }`}>
                    {tx.status === "APPROVED" ? <CheckCircle2 className="h-3 w-3" /> :
                     tx.status === "PENDING" ? <Clock className="h-3 w-3" /> :
                     <XCircle className="h-3 w-3" />}
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}