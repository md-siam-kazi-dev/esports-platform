"use client";

import { useEffect, useState } from "react";
// import { authClient } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Upload, Save } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const [mounted, setMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    displayName: "",
    preferredPaymentMethod: "",
    preferredPaymentNumber: "",
  });

  useEffect(() => {
    setMounted(true);
    if (session?.user) {
      setFormData({
        displayName: session.user.name || "",
        preferredPaymentMethod: "",
        preferredPaymentNumber: "",
      });
    }
  }, [session]);

  if (!mounted || isPending) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const user = session?.user as {
    id: string;
    name?: string;
    email: string;
    image?: string;
    ffUid?: string;
    ffIgn?: string;
  } | undefined;

  const initials = user?.name
    ? user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      toast.success("Profile updated");
    }, 1000);
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          Profile
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your account settings
        </p>
      </div>

      {/* Avatar Section */}
      <div className="border border-border bg-card rounded-lg p-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            {user?.image && <AvatarImage src={user.image} alt={user.name ?? ""} />}
            <AvatarFallback className="text-lg">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-lg font-semibold text-foreground">{user?.name}</p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="border border-border bg-card rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Account Details</h2>

        <div className="space-y-2">
          <Label htmlFor="displayName">Display Name</Label>
          <Input
            id="displayName"
            value={formData.displayName}
            onChange={handleChange}
            placeholder="Your display name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="ffUid">Free Fire UID</Label>
          <Input
            id="ffUid"
            value={String(user?.ffUid ?? "")}
            disabled
            className="bg-muted"
          />
          <p className="text-xs text-muted-foreground">UID cannot be changed</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="ffIgn">Free Fire IGN</Label>
          <Input
            id="ffIgn"
            value={String(user?.ffIgn ?? "")}
            disabled
            className="bg-muted"
          />
          <p className="text-xs text-muted-foreground">IGN cannot be changed</p>
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="text-sm font-medium text-foreground mb-3">Payment Preferences</h3>
          <div className="space-y-2">
            <Label htmlFor="preferredPaymentMethod">Preferred Method</Label>
            <select
              id="preferredPaymentMethod"
              value={formData.preferredPaymentMethod}
              onChange={handleChange}
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Select method</option>
              <option value="BKASH">bKash</option>
              <option value="NAGAD">Nagad</option>
              <option value="ROCKET">Rocket</option>
            </select>
          </div>
          <div className="space-y-2 mt-3">
            <Label htmlFor="preferredPaymentNumber">Account Number</Label>
            <Input
              id="preferredPaymentNumber"
              value={formData.preferredPaymentNumber}
              onChange={handleChange}
              placeholder="01XXXXXXXXX"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" variant="success" disabled={isSaving}>
            {isSaving ? <><Loader2 className="animate-spin" /> Saving...</> : <><Save className="h-4 w-4" /> Save Changes</>}
          </Button>
        </div>
      </form>
    </div>
  );
}