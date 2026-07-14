"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { resendVerificationEmail } from "@/lib/api/auth";
import { useAuthStore } from "@/lib/stores";

export default function VerifyEmailPage() {
  const email = useAuthStore((s) => s.session?.user.email);
  const [isSending, setIsSending] = useState(false);

  const handleResend = async () => {
    setIsSending(true);
    try {
      await resendVerificationEmail();
      toast.success("Verification email resent");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="text-center">
      <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-lg bg-primary-50 text-primary-500">
        <Mail className="size-6" aria-hidden />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">Verify your email</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        We sent a verification link to{" "}
        <span className="font-medium text-foreground">{email ?? "your inbox"}</span>.
        Click the link to activate your account.
      </p>

      <div className="mt-8 space-y-3">
        <Button className="w-full" variant="outline" isLoading={isSending} onClick={handleResend}>
          Resend verification email
        </Button>
        <Button asChild className="w-full">
          <Link href="/onboarding">Continue to setup</Link>
        </Button>
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        Wrong email?{" "}
        <Link href="/signup" className="font-medium text-primary hover:text-primary-600">
          Sign up again
        </Link>
      </p>
    </div>
  );
}
