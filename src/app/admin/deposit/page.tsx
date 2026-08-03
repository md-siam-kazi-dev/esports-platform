"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, Loader2, Search, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

interface DepositRequest {
  _id: string;
  status: "pending" | "approved" | "rejected" | string;
  type: "deposit";
  submitTime: string;
  email: string;
  amount: number;
  method: string;
  trx: string;
  paymentNumber: string;
}

type ActionType = "approved" | "rejected";

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  const config =
    s === "approved"
      ? { icon: CheckCircle2, className: "text-success bg-success/10" }
      : s === "pending"
        ? { icon: Clock, className: "text-warning bg-warning/10" }
        : { icon: XCircle, className: "text-destructive bg-destructive/10" };
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded capitalize ${config.className}`}
    >
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    time: d.toLocaleTimeString("en-BD", { hour: "2-digit", minute: "2-digit" }),
  };
}

/** Method badge stacked above payment number — one column instead of two */
function MethodNumberCell({
  method,
  paymentNumber,
}: {
  method: string;
  paymentNumber: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded w-fit">
        {method}
      </span>
      <span className="text-sm text-foreground">{paymentNumber}</span>
    </div>
  );
}

/** Date stacked above time — one column instead of a single wide line */
function DateTimeCell({ iso }: { iso: string }) {
  const { date, time } = formatDateTime(iso);
  return (
    <div className="flex flex-col">
      <span className="text-sm text-foreground">{date}</span>
      <span className="text-xs text-muted-foreground">{time}</span>
    </div>
  );
}

function ActionButtons({
  deposit,
  isActing,
  onApprove,
  onReject,
}: {
  deposit: DepositRequest;
  isActing: boolean;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const isPending = deposit.status.toLowerCase() === "pending";

  if (isActing) {
    return (
      <div className="flex justify-center md:justify-end">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isPending) {
    return (
      <div className="flex justify-center md:justify-end">
        <span className="text-xs text-muted-foreground">No actions</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5 w-full md:w-auto md:items-end">
      <Button
        variant="success"
        size="sm"
        className="w-full md:w-24"
        onClick={() => onApprove(deposit._id)}
      >
        <CheckCircle2 className="h-4 w-4" />
        Approve
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="w-full md:w-24 text-destructive border-destructive/30 hover:bg-destructive/10"
        onClick={() => onReject(deposit._id)}
      >
        <XCircle className="h-4 w-4" />
        Reject
      </Button>
    </div>
  );
}

function TableSkeletonRows() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <tr key={i} className="animate-pulse">
          {Array.from({ length: 6 }).map((_, j) => (
            <td key={j} className="p-4">
              <div className="h-4 w-20 bg-muted rounded" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

function CardSkeletonList() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="border border-border rounded-lg p-4 animate-pulse space-y-2"
        >
          <div className="h-4 w-40 bg-muted rounded" />
          <div className="h-3 w-24 bg-muted rounded" />
          <div className="h-3 w-32 bg-muted rounded" />
          <div className="h-8 w-full bg-muted rounded mt-3" />
        </div>
      ))}
    </div>
  );
}

function DepositCard({
  deposit,
  isActing,
  onApprove,
  onReject,
}: {
  deposit: DepositRequest;
  isActing: boolean;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  return (
    <div className="border border-border rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-foreground break-all">
          {deposit.email}
        </p>
        <StatusBadge status={deposit.status} />
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <div>
          <p className="text-xs text-muted-foreground">Amount</p>
          <p className="font-medium tabular-nums text-foreground">
            ৳{(deposit.amount).toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Method / Number</p>
          <MethodNumberCell
            method={deposit.method}
            paymentNumber={deposit.paymentNumber}
          />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Trx</p>
          <p className="text-foreground font-mono truncate">{deposit.trx}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Time</p>
          <DateTimeCell iso={deposit.submitTime} />
        </div>
      </div>

      <div className="pt-1">
        <ActionButtons
          deposit={deposit}
          isActing={isActing}
          onApprove={onApprove}
          onReject={onReject}
        />
      </div>
    </div>
  );
}

export default function AdminDepositPage() {
  const [search, setSearch] = useState("");
  const [pendingActionId, setPendingActionId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const {
    data: depositsData,
    isLoading,
    isError,
  } = useQuery<DepositRequest[]>({
    queryKey: ["admin", "deposits"],
    queryFn: async () => {
      const res = await apiRequest<DepositRequest[]>(
        "/api/admin/transection/deposit",
        {
          method: "GET",
        },
      );
      if (!res.success || !res.data) {
        throw new Error(res.error || "Failed to fetch deposits");
      }
      return res.data;
    },
  });

  const actionMutation = useMutation({
    mutationKey: ["depositPost"],
    // Fix: useMutation accepts a single variables object
    mutationFn: async ({ _id, action }: { _id: string; action: ActionType }) => {
      const res = await apiRequest("/api/admin/transection/deposit", {
        method: "POST",
        body: JSON.stringify({
          action,
          _id,
        }),
      });
      if (!res.success) {
        throw new Error(res.error || `Failed to ${action} deposit`);
      }
      return res;
    },
    onMutate: ({ _id }) => setPendingActionId(_id),
    onSuccess: (_data, { action }) => {
      toast.success(`Deposit ${action}`);
      // Fix: Invalidate the query to trigger a refetch from the server instead of modifying local cache
      queryClient.invalidateQueries({ queryKey: ["admin", "deposits"] });
    },
    onError: (err: Error, { action }) => {
      toast.error(err.message || `Failed to ${action} deposit`);
    },
    onSettled: () => setPendingActionId(null),
  });

  function handleApprove(_id: string) {
    // Fix: pass variables as a single object
    actionMutation.mutate({ _id, action: "approved" });
  }

  function handleReject(_id: string) {
    // Fix: pass variables as a single object
    actionMutation.mutate({ _id, action: "rejected" });
  }

  const deposits = depositsData ?? [];

  const filteredDeposits = useMemo(() => {
    const sorted = [...deposits].sort(
      (a, b) =>
        new Date(b.submitTime).getTime() - new Date(a.submitTime).getTime(),
    );
    if (!search.trim()) return sorted;
    const q = search.toLowerCase();
    return sorted.filter(
      (d) =>
        d.email.toLowerCase().includes(q) ||
        d.trx?.toLowerCase().includes(q) ||
        d.paymentNumber?.toLowerCase().includes(q),
    );
  }, [deposits, search]);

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
          <Input
            placeholder="Search by email, trx, number..."
            className="pl-9 w-full sm:w-64"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Mobile: card list (below md) */}
      <div className="md:hidden">
        {isLoading ? (
          <CardSkeletonList />
        ) : filteredDeposits.length === 0 ? (
          <div className="border border-border rounded-lg p-8 text-center text-sm text-muted-foreground">
            {isError
              ? "Failed to load deposit requests"
              : "No deposit requests found"}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDeposits.map((d) => (
              <DepositCard
                key={d._id}
                deposit={d}
                isActing={pendingActionId === d._id}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop: table (md and up) */}
      <div className="hidden md:block border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                Email
              </th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                Amount
              </th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                Method / Number
              </th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                Trx
              </th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                Status
              </th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                Date / Time
              </th>
              <th className="text-right p-4 text-sm font-medium text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <TableSkeletonRows />
            ) : filteredDeposits.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="p-8 text-center text-sm text-muted-foreground"
                >
                  {isError
                    ? "Failed to load deposit requests"
                    : "No deposit requests found"}
                </td>
              </tr>
            ) : (
              filteredDeposits.map((d) => (
                <tr key={d._id} className="hover:bg-muted/50 transition-colors">
                  <td className="p-4 text-sm text-foreground">{d.email}</td>
                  <td className="p-4 text-sm font-medium tabular-nums text-foreground">
                    ৳{d.amount.toFixed(2)}
                  </td>
                  <td className="p-4">
                    <MethodNumberCell
                      method={d.method}
                      paymentNumber={d.paymentNumber}
                    />
                  </td>
                  <td className="p-4 text-sm text-muted-foreground font-mono">
                    {d.trx}
                  </td>
                  <td className="p-4">
                    <StatusBadge status={d.status} />
                  </td>
                  <td className="p-4">
                    <DateTimeCell iso={d.submitTime} />
                  </td>
                  <td className="p-4">
                    <ActionButtons
                      deposit={d}
                      isActing={pendingActionId === d._id}
                      onApprove={handleApprove}
                      onReject={handleReject}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}