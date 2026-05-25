"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Mail } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { api } from "@/lib/api";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const { branding } = useTheme();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const resend = async () => {
    if (!email) return;
    setSending(true);
    setError("");
    setMessage("");
    try {
      const response = await api.resendConfirmation(email);
      setMessage(response.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resend email");
    } finally {
      setSending(false);
    }
  };

  return (
    <Card className="w-full max-w-md p-8 text-center">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4">
        <Mail className="w-7 h-7 text-blue-600 dark:text-blue-400" />
      </div>
      <h1 className="text-2xl font-bold mb-2">Verify your email</h1>
      <p className="text-slate-500 mb-6">
        We sent a verification link for <strong>{email || "your account"}</strong> on {branding.app_name}.
        Click the link in the email to activate your account, then sign in.
      </p>
      <p className="text-xs text-slate-400 mb-6">
        In development, verification emails are routed to the inbox configured in{" "}
        <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">VERIFICATION_EMAIL_RECIPIENTS</code>.
      </p>
      {message && <p className="text-sm text-emerald-600 mb-4">{message}</p>}
      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
      <div className="flex flex-col gap-3">
        <Button onClick={resend} disabled={!email || sending}>
          {sending ? "Sending..." : "Resend verification email"}
        </Button>
        <Link href="/login" className="text-sm text-brand-primary hover:underline">
          Back to sign in
        </Link>
      </div>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <Suspense fallback={<Card className="w-full max-w-md p-8 text-center text-slate-500">Loading...</Card>}>
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
