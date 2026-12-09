"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email: email.trim(),
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("Invalid email or password.");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  };

  return (
    <div>
      <h1 className="text-2xl font-medium text-[#0F1111]">Sign in</h1>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-xs font-bold text-[#0F1111]">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-sm border border-gray-400 px-3 py-1.5 text-sm focus:border-[#E77600] focus:outline-none focus:ring-2 focus:ring-[#F3A847]/40"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="block text-xs font-bold text-[#0F1111]">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-sm border border-gray-400 px-3 py-1.5 text-sm focus:border-[#E77600] focus:outline-none focus:ring-2 focus:ring-[#F3A847]/40"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-[#B12704]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[#FFD814] py-2 text-sm font-medium text-[#0F1111] shadow-xs hover:bg-[#F7CA00] disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-6 border-t border-gray-200 pt-4 text-center">
        <p className="mb-2 text-xs text-[#565959]">New to Amazon?</p>
        <Link
          href="/register"
          className="block w-full rounded-lg border border-gray-300 bg-[#F0F2F2] py-1.5 text-xs font-medium text-[#0F1111] shadow-xs hover:bg-gray-200"
        >
          Create your Amazon account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded bg-gray-100" />}>
      <LoginForm />
    </Suspense>
  );
}
