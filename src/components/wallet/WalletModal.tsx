"use client";

import { useState } from "react";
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
import { Loader2, ArrowUpRight, ArrowDownLeft, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { useMutation } from "@tanstack/react-query";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ModalMode = "deposit" | "withdraw";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface WalletModalProps {
  mode: ModalMode;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  email: string;
  onSuccess?: () => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function parseAmount(amountStr: string): number | null {
  const amount = parseFloat(amountStr);
  if (isNaN(amount) || amount <= 0) return null;
  return amount; // no multiplication
}

const BKASH_PERSONAL_NUMBER = "01312852317";

async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers / non-secure contexts
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

function BkashNumberCopy() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const ok = await copyToClipboard(BKASH_PERSONAL_NUMBER);
    if (ok) {
      setCopied(true);
      toast.success("bKash number copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("Failed to copy number");
    }
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-success/30 bg-success/5 px-4 py-3">
      <div>
        <p className="text-xs text-muted-foreground">
          Send money to this <span className="font-medium text-success">bKash</span> personal number
        </p>
        <p className="text-lg font-bold tabular-nums text-foreground tracking-wide">
          {BKASH_PERSONAL_NUMBER}
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="shrink-0"
        aria-label="Copy bKash number"
        onClick={handleCopy}
      >
        {copied ? (
          <Check className="h-4 w-4 text-success" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}

export function WalletModal({ mode, trigger, open, onOpenChange, email, onSuccess }: WalletModalProps) {
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;
  const setIsOpen = isControlled ? (v: boolean) => onOpenChange?.(v) : setInternalOpen;

  const isDeposit = mode === "deposit";

  // -------------------------------------------------------------------
  // Mutations (TanStack Query useMutation for POST requests)
  // -------------------------------------------------------------------

  const depositMutation = useMutation({
    mutationKey:['deposit'],
    mutationFn: async (data: { amount: number; method: string; payerNumber: string; trxNumber: string }) => {
      const res = await apiRequest("/api/user/deposit", {
        method: "POST",
        body: JSON.stringify({
          email,
          amount: data.amount,
          method: data.method,
          trx: data.trxNumber,
          paymentNumber: data.payerNumber,
        }),
      });
      if (!res.success) throw new Error(res.error || "Deposit failed");
      return res;
    },
    onSuccess: () => {
      toast.success("Deposit request submitted successfully");
      setIsOpen(false);
      onSuccess?.();
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async (data: { amount: number; method: string; payerNumber: string }) => {
      const res = await apiRequest("/api/user/withdraw", {
        method: "POST",
        body: JSON.stringify({
          email,
          amount: data.amount,
          method: data.method,
          paymentNumber: data.payerNumber,
        }),
      });
      if (!res.success) throw new Error(res.error || "Withdrawal failed");
      return res;
    },
    onSuccess: () => {
      toast.success("Withdrawal request submitted successfully");
      setIsOpen(false);
      onSuccess?.();
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  // -------------------------------------------------------------------
  // Submit Handlers
  // -------------------------------------------------------------------

  function handleDepositSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);
    const amount = form.get("amount") as string;
    const method = form.get("method") as string;
    const payerNumber = form.get("payerNumber") as string;
    const trxNumber = form.get("trxNumber") as string;

    const poisha = parseAmount(amount);
    if (!poisha) {
      toast.error("Please enter a valid positive amount");
      return;
    }
    if (!method) {
      toast.error("Please select a payment method");
      return;
    }
    if (!payerNumber || payerNumber.length < 10) {
      toast.error("Please enter a valid payer number");
      return;
    }
    if (!trxNumber) {
      toast.error("Please enter a transaction number (TRX NO)");
      return;
    }

    depositMutation.mutate({ amount: poisha, method, payerNumber, trxNumber });
  }

  function handleWithdrawSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);
    const amount = form.get("amount") as string;
    const method = form.get("method") as string;
    const payerNumber = form.get("payerNumber") as string;

    const poisha = parseAmount(amount);
    if (!poisha) {
      toast.error("Please enter a valid positive amount");
      return;
    }
    if (!method) {
      toast.error("Please select a payment method");
      return;
    }
    if (!payerNumber || payerNumber.length < 10) {
      toast.error("Please enter a valid account number");
      return;
    }

    withdrawMutation.mutate({ amount: poisha, method, payerNumber });
  }

  const isSubmitting = depositMutation.isPending || withdrawMutation.isPending;

  // -------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isDeposit ? (
              <>
                <ArrowDownLeft className="h-5 w-5 text-success" />
                Deposit Funds
              </>
            ) : (
              <>
                <ArrowUpRight className="h-5 w-5 text-destructive" />
                Withdraw Funds
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {isDeposit ? (
          // ---- Deposit Form ----
          <form className="space-y-4 mt-4" onSubmit={handleDepositSubmit}>
            {/* bKash personal number to send money to */}
            <BkashNumberCopy />

            <div className="space-y-2">
              <Label htmlFor="deposit-amount">Amount (৳)</Label>
              <Input
                id="deposit-amount"
                name="amount"
                type="number"
                step="any"
                min="1"
                placeholder="Enter amount"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deposit-method">Payment Method</Label>
              <select
                id="deposit-method"
                name="method"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
                disabled={isSubmitting}
              >
                <option value="">Select method</option>
                <option value="BKASH">bKash</option>
                <option value="NAGAD">Nagad</option>
                <option value="ROCKET">Rocket</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="deposit-payer">Payer Number</Label>
              <Input
                id="deposit-payer"
                name="payerNumber"
                type="text"
                placeholder="01XXXXXXXXX"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deposit-trx">Transaction Number (TRX NO)</Label>
              <Input
                id="deposit-trx"
                name="trxNumber"
                type="text"
                placeholder="TRX123ABC"
                required
                disabled={isSubmitting}
              />
            </div>

            <Button
              type="submit"
              variant="success"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Submitting...</>
              ) : (
                "Submit Deposit"
              )}
            </Button>
          </form>
        ) : (
          // ---- Withdraw Form ----
          <form className="space-y-4 mt-4" onSubmit={handleWithdrawSubmit}>
            <div className="space-y-2">
              <Label htmlFor="withdraw-amount">Amount (৳)</Label>
              <Input
                id="withdraw-amount"
                name="amount"
                type="number"
                step="any"
                min="1"
                placeholder="Enter amount"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="withdraw-method">Payment Method</Label>
              <select
                id="withdraw-method"
                name="method"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
                disabled={isSubmitting}
              >
                <option value="">Select method</option>
                <option value="BKASH">bKash</option>
                <option value="NAGAD">Nagad</option>
                <option value="ROCKET">Rocket</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="withdraw-account">Account Number</Label>
              <Input
                id="withdraw-account"
                name="payerNumber"
                type="text"
                placeholder="01XXXXXXXXX"
                required
                disabled={isSubmitting}
              />
            </div>

            <Button
              type="submit"
              variant="default"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Submitting...</>
              ) : (
                "Request Withdrawal"
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}