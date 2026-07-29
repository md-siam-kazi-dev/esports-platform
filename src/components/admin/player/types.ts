export type VerificationStatus = "approved" | "pending" | "rejected";

export interface Player {
  _id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  role: "user" | "admin";
  banned: boolean;
  ffUid: string;
  ffIgn: string;
  ffScreenshotUrl: string;
  avatarUrl?: string;
  verificationStatus: VerificationStatus;
  walletBalance: number;
  totalDeposit: number;
  totalWithdraw: number;
  totalWinMoney: number;
  totalMatch: number;
}

export type FilterTab = "all" | "approved" | "pending";

// ---------------------------------------------------------------------------
// Pure helpers (no JSX)
// ---------------------------------------------------------------------------

export function formatTaka(poisha: number): string {
  const taka = poisha / 100;
  return `৳${taka.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function getStatusBadgeClass(status: VerificationStatus): string {
  switch (status) {
    case "approved":
      return "text-success bg-success/10 border-success/20";
    case "pending":
      return "text-warning bg-warning/10 border-warning/20";
    case "rejected":
      return "text-destructive bg-destructive/10 border-destructive/20";
  }
}

export function getStatusLabel(status: VerificationStatus): string {
  switch (status) {
    case "approved":
      return "Approved";
    case "pending":
      return "Pending";
    case "rejected":
      return "Rejected";
  }
}