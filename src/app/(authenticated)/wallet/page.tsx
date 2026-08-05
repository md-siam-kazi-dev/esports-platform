"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { WalletModal } from "@/components/wallet/WalletModal";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle2,
  XCircle,
  Trophy,
  Crosshair,
  Medal,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { toast } from "sonner";

interface Transaction {
  _id: string;
  type: "deposit" | "withdraw" | string;
  amount: number;
  status: "pending" | "approved" | "rejected" | string;
  method?: string;
  submitTime: string;
  paymentNumber?: string;
  trx?: string;
}

interface WinHistory {
  _id: string;
  playerId: string;
  win: number;
  matchId: string;
  type: "position" | "kill" | string;
  stand: number;
  time: string;
}

type FilterType = "all" | "deposit" | "withdraw";

function sortByRecent(txs: Transaction[]): Transaction[] {
  return [...txs].sort(
    (a, b) => new Date(b.submitTime).getTime() - new Date(a.submitTime).getTime()
  );
}

function filterTxs(txs: Transaction[], filter: FilterType): Transaction[] {
  if (filter === "all") return txs;
  return txs.filter((tx) => tx.type === filter);
}

function FilterTabs({
  value,
  onChange,
}: {
  value: FilterType;
  onChange: (v: FilterType) => void;
}) {
  const tabs: { key: FilterType; label: string }[] = [
    { key: "all", label: "All" },
    { key: "deposit", label: "Deposit" },
    { key: "withdraw", label: "Withdraw" },
  ];

  return (
    <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
            value === tab.key
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  const config =
    s === "approved"
      ? { icon: CheckCircle2, className: "text-success" }
      : s === "pending"
      ? { icon: Clock, className: "text-warning" }
      : { icon: XCircle, className: "text-destructive" };
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1 text-xs capitalize ${config.className}`}>
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}

function BalanceSkeleton() {
  return (
    <div className="border border-border bg-card rounded-lg p-6 animate-pulse">
      <div className="h-3 w-28 bg-muted rounded" />
      <div className="h-9 w-48 bg-muted rounded mt-3" />
      <div className="flex items-center gap-3 mt-4">
        <div className="h-9 w-28 bg-muted rounded-md" />
        <div className="h-9 w-28 bg-muted rounded-md" />
      </div>
    </div>
  );
}

function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="border border-border rounded-lg overflow-hidden divide-y divide-border">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between p-4 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-muted" />
            <div>
              <div className="h-3.5 w-24 bg-muted rounded" />
              <div className="h-3 w-32 bg-muted rounded mt-2" />
            </div>
          </div>
          <div className="text-right space-y-2">
            <div className="h-3.5 w-16 bg-muted rounded ml-auto" />
            <div className="h-3 w-14 bg-muted rounded ml-auto" />
          </div>
        </div>
      ))}
    </div>
  );
}

function TransactionRow({ tx }: { tx: Transaction }) {
  const isCredit = tx.type === "deposit";

  return (
    <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
      <div className="flex items-center gap-3">
        <div
          className={`p-2 rounded-full ${
            isCredit ? "bg-success/10" : "bg-destructive/10"
          }`}
        >
          {isCredit ? (
            <ArrowDownLeft className="h-4 w-4 text-success" />
          ) : (
            <ArrowUpRight className="h-4 w-4 text-destructive" />
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-foreground capitalize">
            {tx.type}
          </p>
          <p className="text-xs text-muted-foreground">
            {tx.method ? `${tx.method} • ` : ""}
            {new Date(tx.submitTime).toLocaleDateString("en-BD", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}{" "}
            {new Date(tx.submitTime).toLocaleTimeString("en-BD", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p
          className={`text-sm font-medium tabular-nums ${
            isCredit ? "text-success" : "text-destructive"
          }`}
        >
          {isCredit ? "+" : "-"}৳{(Math.abs(tx.amount)).toFixed(2)}
        </p>
        <StatusBadge status={tx.status} />
      </div>
    </div>
  );
}

function WinHistoryRow({ win }: { win: WinHistory }) {
  const isPosition = win.type === "position";
  const Icon = isPosition ? Trophy : Crosshair;

  return (
    <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
      <div className="flex items-center gap-3">
        <div
          className={`p-2 rounded-full ${
            isPosition ? "bg-warning/10" : "bg-destructive/10"
          }`}
        >
          <Icon
            className={`h-4 w-4 ${
              isPosition ? "text-warning" : "text-destructive"
            }`}
          />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground capitalize">
            {isPosition ? "Position Win" : "Kill Win"}
          </p>
          <p className="text-xs text-muted-foreground">
            {isPosition ? (
              <span className="inline-flex items-center gap-1">
                <Medal className="h-3 w-3" />
                Position #{win.stand}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Crosshair className="h-3 w-3" />
                Kill #{win.stand}
              </span>
            )}
            {" • "}
            {new Date(win.time).toLocaleDateString("en-BD", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}{" "}
            {new Date(win.time).toLocaleTimeString("en-BD", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-medium tabular-nums text-success">
          +৳{win.win.toFixed(2)}
        </p>
      </div>
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="border border-border rounded-lg p-8 text-center">
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export default function WalletPage() {
  const { data: session, isPending } = useSession();
  const email = session?.user?.email ?? "";
  const verificationStatus = (session?.user as any)?.verificationStatus ?? "pending";

  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [txFilter, setTxFilter] = useState<FilterType>("all");
  // const [withdrawFilter, setWithdrawFilter] = useState<FilterType>("all");

  // Fetch wallet balance
  const {
    data: walletData,
    isLoading: isWalletLoading,
    isError: isWalletError,
    refetch: refetchWallet,
  } = useQuery<{ balance: number }>({
    queryKey: ["wallet", email],
    queryFn: async () => {
      const res = await apiRequest<{ balance: number }>(`/api/user/wallet/${email}`, {
        method: "GET",
      });
      if (!res.success || !res.data) {
        throw new Error(res.error || "Failed to fetch wallet data");
      }
      

      return res.data;
    },
    enabled: !!email,
  });

  // Fetch transaction history
  const {
    data: transactionsData,
    isLoading: isTransactionsLoading,
    isError: isTransactionsError,
    refetch: refetchTransactions,
  } = useQuery<Transaction[]>({
    queryKey: ["transactions", email],
    queryFn: async () => {
      const res = await apiRequest<Transaction[]>(`/api/user/transection/${email}`, {
        method: "GET",
      });
      if (!res.success || !res.data) {
        throw new Error(res.error || "Failed to fetch transactions");
      }
      
      return res.data;
    },
    enabled: !!email,
  });

  const sessionUser = session?.user as
    | {
        id: string;
        name?: string;
        email: string;
        image?: string;
        ffIgn?: string;
      }
    | undefined;

  // Fetch win history
  const {
    data: winHistoryData,
    isLoading: isWinHistoryLoading,
    isError: isWinHistoryError,
    refetch: refetchWinHistory,
  } = useQuery<WinHistory[]>({
    queryKey: ["winHistory", sessionUser?.id],
    queryFn: async () => {
      const res = await apiRequest<WinHistory[]>(
        `/api/user/winhistory/${sessionUser?.id}`,
        { method: "GET" }
      );
      if (!res.success || !res.data) {
        throw new Error(res.error || "Failed to fetch win history");
      }
      return res.data;
    },
    enabled: !!sessionUser?.id,
  });

  // Fetch withdrawal requests
  // const {
  //   data: withdrawalsData,
  //   isLoading: isWithdrawalsLoading,
  //   isError: isWithdrawalsError,
  //   refetch: refetchWithdrawals,
  // } = useQuery<Transaction[]>({
  //   queryKey: ["withdrawals", email],
  //   queryFn: async () => {
  //     const res = await apiRequest<Transaction[]>(`/api/user/withdraw/${email}`, {
  //       method: "GET",
  //     });
  //     if (!res.success || !res.data) {
  //       throw new Error(res.error || "Failed to fetch withdrawals");
  //     }
  //     return res.data;
  //   },
  //   enabled: !!email,
  // });
  const balance = walletData?.balance ?? 0;

  // Sort (most recent first), then filter
  const sortedTransactions = useMemo(
    () => sortByRecent(transactionsData ?? []),
    [transactionsData]
  );
  // const sortedWithdrawals = useMemo(
  //   () => sortByRecent(withdrawalsData ?? []),
  //   [withdrawalsData]
  // );

  const visibleTransactions = useMemo(
    () => filterTxs(sortedTransactions, txFilter),
    [sortedTransactions, txFilter]
  );
  // const visibleWithdrawals = useMemo(
  //   () => filterTxs(sortedWithdrawals, withdrawFilter),
  //   [sortedWithdrawals, withdrawFilter]
  // );

  function handleRefetchAll() {
    refetchWallet();
    refetchTransactions();
   
  }

  function handleDepositOpenChange(open: boolean) {
    if (open && verificationStatus === "pending") {
      toast.error("Your account verification is pending. You can deposit after admin approval.");
      return;
    }
    setDepositOpen(open);
  }

  function handleWithdrawOpenChange(open: boolean) {
    if (open && verificationStatus !== "approved") {
      toast.error(
        verificationStatus === "pending"
          ? "Your account verification is pending. You can withdraw after admin approval."
          : "Your account verification was rejected. You cannot withdraw."
      );
      return;
    }
    if (open && balance < 50) {
      toast.error("You cannot withdraw less than ৳50");
      return;
    }
    setWithdrawOpen(open);
  }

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
      {isPending || isWalletLoading ? (
        <BalanceSkeleton />
      ) : isWalletError ? (
        <div className="border border-border bg-card rounded-lg p-6 text-center">
          <p className="text-sm text-destructive">Failed to load wallet data</p>
          <Button variant="outline" size="sm" className="mt-2" onClick={() => refetchWallet()}>
            Try Again
          </Button>
        </div>
      ) : (
        <div className="border border-border bg-card rounded-lg p-6">
          <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
            Current Balance
          </p>
          <p className="text-3xl md:text-4xl font-bold tabular-nums mt-2 text-foreground">
            ৳{balance.toLocaleString("en-BD", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <div className="flex items-center gap-3 mt-4">
            <WalletModal
              mode="deposit"
              open={depositOpen}
              onOpenChange={handleDepositOpenChange}
              trigger={
                <Button variant="success">
                  <ArrowDownLeft className="h-4 w-4" />
                  Deposit
                </Button>
              }
              email={email}
              onSuccess={handleRefetchAll}
            />

            <WalletModal
              mode="withdraw"
              open={withdrawOpen}
              onOpenChange={handleWithdrawOpenChange}
              trigger={
                <Button variant="outline">
                  <ArrowUpRight className="h-4 w-4" />
                  Withdraw
                </Button>
              }
              email={email}
              onSuccess={handleRefetchAll}
            />
          </div>
        </div>
      )}

      {/* Withdrawal Requests */}
      {/* <div>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h2 className="text-xl font-semibold text-foreground">
            Withdrawal Requests
          </h2>
          <FilterTabs value={withdrawFilter} onChange={setWithdrawFilter} />
        </div>
        {isPending || isWithdrawalsLoading ? (
          <ListSkeleton rows={2} />
        ) : isWithdrawalsError ? (
          <div className="text-center py-8">
            <p className="text-sm text-destructive">Failed to load withdrawals</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => refetchWithdrawals()}>
              Try Again
            </Button>
          </div>
        ) : visibleWithdrawals.length === 0 ? (
          <EmptyState
            label={
              withdrawFilter === "all"
                ? "No withdrawal requests"
                : `No ${withdrawFilter} requests`
            }
          />
        ) : (
          <div className="border border-border rounded-lg overflow-hidden divide-y divide-border">
            {visibleWithdrawals.map((tx) => (
              <TransactionRow key={tx._id} tx={tx} />
            ))}
          </div>
        )}
      </div> */}

      {/* Win History */}
      <div>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h2 className="text-xl font-semibold text-foreground">
            Match Win History
          </h2>
        </div>
        {isPending || isWinHistoryLoading ? (
          <ListSkeleton rows={3} />
        ) : isWinHistoryError ? (
          <div className="text-center py-8">
            <p className="text-sm text-destructive">Failed to load win history</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => refetchWinHistory()}>
              Try Again
            </Button>
          </div>
        ) : (winHistoryData ?? []).length === 0 ? (
          <EmptyState label="No wins yet" />
        ) : (
          <div className="border border-border rounded-lg overflow-hidden divide-y divide-border">
            {(winHistoryData ?? []).map((win) => (
              <WinHistoryRow key={win._id} win={win} />
            ))}
          </div>
        )}
      </div>

      {/* Transaction History */}
      <div>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h2 className="text-xl font-semibold text-foreground">
            Transaction History
          </h2>
          <FilterTabs value={txFilter} onChange={setTxFilter} />
        </div>
        {isPending || isTransactionsLoading ? (
          <ListSkeleton rows={4} />
        ) : isTransactionsError ? (
          <div className="text-center py-8">
            <p className="text-sm text-destructive">Failed to load transactions</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => refetchTransactions()}>
              Try Again
            </Button>
          </div>
        ) : visibleTransactions.length === 0 ? (
          <EmptyState
            label={
              txFilter === "all" ? "No transactions yet" : `No ${txFilter} transactions`
            }
          />
        ) : (
          <div className="border border-border rounded-lg overflow-hidden divide-y divide-border">
            {visibleTransactions.map((tx) => (
              <TransactionRow key={tx._id} tx={tx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}