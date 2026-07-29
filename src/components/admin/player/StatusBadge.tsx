"use client";

import { CheckCircle2, Clock, XCircle } from "lucide-react";
import type { VerificationStatus } from "./types";
import { getStatusBadgeClass, getStatusLabel } from "./types";

export function StatusBadge({
  status,
}: {
  status: VerificationStatus;
}) {
  const icon = (() => {
    switch (status) {
      case "approved":
        return <CheckCircle2 className="h-3.5 w-3.5" />;
      case "pending":
        return <Clock className="h-3.5 w-3.5" />;
      case "rejected":
        return <XCircle className="h-3.5 w-3.5" />;
    }
  })();

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${getStatusBadgeClass(status)}`}
    >
      {icon}
      {getStatusLabel(status)}
    </span>
  );
}