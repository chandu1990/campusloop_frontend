"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { api } from "@/lib/api";

function ConfirmEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Missing verification token.");
      return;
    }

    api
      .confirmEmail(token)
      .then((response) => {
        setStatus("success");
        setMessage(response.message);
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "Verification failed");
      });
  }, [token]);

  return (
    <Card className="w-full max-w-md p-8 text-center">
      {status === "loading" && <p className="text-slate-500">Verifying your email...</p>}
      {status === "success" && (
        <>
          <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Email verified</h1>
          <p className="text-slate-500 mb-6">{message}</p>
          <Link href="/login">
            <Button className="w-full">Sign in</Button>
          </Link>
        </>
      )}
      {status === "error" && (
        <>
          <XCircle className="w-14 h-14 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Verification failed</h1>
          <p className="text-slate-500 mb-6">{message}</p>
          <Link href="/verify-email" className="text-sm text-brand-primary hover:underline">
            Request a new verification email
          </Link>
        </>
      )}
    </Card>
  );
}

export default function ConfirmEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <Suspense fallback={<Card className="w-full max-w-md p-8 text-center text-slate-500">Loading...</Card>}>
        <ConfirmEmailContent />
      </Suspense>
    </div>
  );
}
