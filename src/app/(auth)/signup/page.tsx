"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { signUp } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    displayName: "",
    ffUid: "",
    ffIgn: "",
  });
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  }

  function handleScreenshotChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setScreenshot(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setAvatar(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);

    console.log(formData)

    try {
      // Upload screenshot to ImgBB first
      let ffScreenshotUrl = "";
      if (screenshot) {
        const formDataImg = new FormData();
        formDataImg.append("image", screenshot);
        const imgBBResponse = await fetch(
          `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
          {
            method: "POST",
            body: formDataImg,
          }
        );
        const imgBBData = await imgBBResponse.json();
        if (imgBBData.success) {
          ffScreenshotUrl = imgBBData.data.url;
        } else {
          toast.error("Failed to upload screenshot");
          return;
        }
      }

      // Upload avatar to ImgBB
      let avatarUrl = "";
      if (avatar) {
        const formDataImg = new FormData();
        formDataImg.append("image", avatar);
        const imgBBResponse = await fetch(
          `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
          {
            method: "POST",
            body: formDataImg,
          }
        );
        const imgBBData = await imgBBResponse.json();
        if (imgBBData.success) {
          avatarUrl = imgBBData.data.url;
        } else {
          toast.error("Failed to upload avatar");
          return;
        }
      }

      const { data,error } = await signUp.email({
        email: formData.email,
        password: formData.password,
        name: formData.displayName,
        ffUid: formData.ffUid,
        ffIgn: formData.ffIgn,
        ffScreenshotUrl,
        avatarUrl,
      },{
        onSuccess:() =>{
          toast.success("Account created! Please wait for admin verification.");
          router.push("/");
        },
        onError:async(ctx:any) =>{
          console.log(ctx)
          toast.error(ctx.error.message)
        }
      }
        
      
    );
    } 
    finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md">
        <div className="border border-border bg-card rounded-lg p-6 md:p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Create account
            </h1>
            <p className="text-sm text-muted-foreground mt-2">
              Join the Free Fire esports arena
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="displayName">Your Name</Label>
              <Input
                id="displayName"
                type="text"
                placeholder="Your name"
                value={formData.displayName}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Create a strong password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ffUid">Free Fire UID</Label>
              <Input
                id="ffUid"
                type="number"
                placeholder="Your Free Fire UID"
                value={formData.ffUid}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ffIgn">Free Fire In Game Name</Label>
              <Input
                id="ffIgn"
                type="text"
                placeholder="Your Free Fire in-game name"
                value={formData.ffIgn}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="avatar">Profile Picture</Label>
              <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
                {avatarPreview ? (
                  <div className="space-y-2">
                    <img
                      src={avatarPreview}
                      alt="Avatar preview"
                      className="max-h-40 mx-auto rounded-full"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAvatar(null);
                        setAvatarPreview(null);
                      }}
                      disabled={isLoading}
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <label
                    htmlFor="avatar-upload"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Click to upload your profile picture
                    </span>
                    <span className="text-xs text-muted-foreground">
                      PNG, JPG up to 5MB
                    </span>
                  </label>
                )}
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/png,image/jpeg"
                  className="hidden"
                  onChange={handleAvatarChange}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="screenshot">Free Fire Profile Screenshot</Label>
              <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
                {screenshotPreview ? (
                  <div className="space-y-2">
                    <img
                      src={screenshotPreview}
                      alt="Screenshot preview"
                      className="max-h-40 mx-auto rounded"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setScreenshot(null);
                        setScreenshotPreview(null);
                      }}
                      disabled={isLoading}
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <label
                    htmlFor="screenshot-upload"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Click to upload your FF profile screenshot
                    </span>
                    <span className="text-xs text-muted-foreground">
                      PNG, JPG up to 5MB
                    </span>
                  </label>
                )}
                <input
                  id="screenshot-upload"
                  type="file"
                  accept="image/png,image/jpeg"
                  className="hidden"
                  onChange={handleScreenshotChange}
                  disabled={isLoading}
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="success"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link
              href="/signin"
              className="font-medium text-foreground hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}