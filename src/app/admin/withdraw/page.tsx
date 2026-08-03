"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, Loader2, Search, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

interface WithdrawRequest {
  _id: string;
  status: "pending" | "approved" | "rejected" | string;
  type: "withdraw";
  submitTime: string;
  email: string;
  amount: number;
  method: string;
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
  withdrawal,
  isActing,
  onAccept,
  onReject,
}: {
  withdrawal: WithdrawRequest;
  isActing: boolean;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const isPending = withdrawal.status.toLowerCase() === "pending";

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
        onClick={() => onAccept(withdrawal._id)}
      >
        <CheckCircle2 className="h-4 w-4" />
        Accept
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="w-full md:w-24 text-destructive border-destructive/30 hover:bg-destructive/10"
        onClick={() => onReject(withdrawal._id)}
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

function WithdrawCard({
  withdrawal,
  isActing,
  onAccept,
  onReject,
}: {
  withdrawal: WithdrawRequest;
  isActing: boolean;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
}) {
  return (
    <div className="border border-border rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-foreground break-all">
          {withdrawal.email}
        </p>
        <StatusBadge status={withdrawal.status} />
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <div>
          <p className="text-xs text-muted-foreground">Amount</p>
          <p className="font-medium tabular-nums text-foreground">
            ৳{withdrawal.amount.toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Method / Number</p>
          <MethodNumberCell
            method={withdrawal.method}
            paymentNumber={withdrawal.paymentNumber}
          />
        </div>
        <div className="col-span-2">
          <p className="text-xs text-muted-foreground">Time</p>
          <DateTimeCell iso={withdrawal.submitTime} />
        </div>
      </div>

      <div className="pt-1">
        <ActionButtons
          withdrawal={withdrawal}
          isActing={isActing}
          onAccept={onAccept}
          onReject={onReject}
        />
      </div>
    </div>
  );
}

export default function AdminWithdrawPage() {
  const [search, setSearch] = useState("");
  const [pendingActionId, setPendingActionId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const {
    data: withdrawalsData,
    isLoading,
    isError,
  } = useQuery<WithdrawRequest[]>({
    queryKey: ["admin", "withdrawals"],
    queryFn: async () => {
      const res = await apiRequest<WithdrawRequest[]>(
        "/api/admin/transection/withdraw",
        {
          method: "GET",
        },
      );
      if (!res.success || !res.data) {
        throw new Error(res.error || "Failed to fetch withdrawals");
      }
      return res.data;
    },
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      _id,
      action,
    }: {
      _id: string;
      action: ActionType;
    }) => {
      const res = await apiRequest("/api/admin/transection/withdraw", {
        method: "POST",
        body: JSON.stringify({ _id, action }),
      });
      if (!res.success) {
        throw new Error(res.error || `Failed to ${action} withdrawal`);
      }
      return res;
    },
    onMutate: ({ _id }) => setPendingActionId(_id),
    onSuccess: (_data, { _id, action }) => {
      toast.success(`Withdrawal ${action}`);
      queryClient.setQueryData<WithdrawRequest[]>(
        ["admin", "withdrawals"],
        (old) =>
          old?.map((w) => (w._id === _id ? { ...w, status: action } : w)),
      );
    },
    onError: (err: Error, { action }) => {
      toast.error(err.message || `Failed to ${action} withdrawal`);
    },
    onSettled: () => setPendingActionId(null),
  });

  function handleAccept(_id: string) {
    actionMutation.mutate({ _id, action: "approved" });
  }

  function handleReject(_id: string) {
    actionMutation.mutate({ _id, action: "rejected" });
  }

  const withdrawals = withdrawalsData ?? [];

  const filteredWithdrawals = useMemo(() => {
    const sorted = [...withdrawals].sort(
      (a, b) =>
        new Date(b.submitTime).getTime() - new Date(a.submitTime).getTime(),
    );
    if (!search.trim()) return sorted;
    const q = search.toLowerCase();
    return sorted.filter(
      (w) =>
        w.email.toLowerCase().includes(q) ||
        w.paymentNumber?.toLowerCase().includes(q),
    );
  }, [withdrawals, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Withdrawal Requests
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review and process withdrawal requests
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by email, number..."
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
        ) : filteredWithdrawals.length === 0 ? (
          <div className="border border-border rounded-lg p-8 text-center text-sm text-muted-foreground">
            {isError
              ? "Failed to load withdrawal requests"
              : "No withdrawal requests found"}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredWithdrawals.map((w) => (
              <WithdrawCard
                key={w._id}
                withdrawal={w}
                isActing={pendingActionId === w._id}
                onAccept={handleAccept}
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
            ) : filteredWithdrawals.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="p-8 text-center text-sm text-muted-foreground"
                >
                  {isError
                    ? "Failed to load withdrawal requests"
                    : "No withdrawal requests found"}
                </td>
              </tr>
            ) : (
              filteredWithdrawals.map((w) => (
                <tr key={w._id} className="hover:bg-muted/50 transition-colors">
                  <td className="p-4 text-sm text-foreground">{w.email}</td>
                  <td className="p-4 text-sm font-medium tabular-nums text-foreground">
                    ৳{w.amount.toFixed(2)}
                  </td>
                  <td className="p-4">
                    <MethodNumberCell
                      method={w.method}
                      paymentNumber={w.paymentNumber}
                    />
                  </td>
                  <td className="p-4">
                    <StatusBadge status={w.status} />
                  </td>
                  <td className="p-4">
                    <DateTimeCell iso={w.submitTime} />
                  </td>
                  <td className="p-4">
                    <ActionButtons
                      withdrawal={w}
                      isActing={pendingActionId === w._id}
                      onAccept={handleAccept}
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
