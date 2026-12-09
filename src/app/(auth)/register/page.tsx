"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { registerAction } from "@/actions/auth.actions";
import type { ActionResult } from "@/types";

const initialState: ActionResult = { success: false, message: "" };

export default function RegisterPage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(registerAction, initialState);
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (state.success) {
      router.push("/login");
    }
  }, [state.success, router]);

  return (
    <div>
      <h1 className="text-2xl font-medium text-[#0F1111]">Create account</h1>

      <form action={formAction} className="mt-4 space-y-3.5">
        <div>
          <label htmlFor="reg-name" className="block text-xs font-bold text-[#0F1111]">
            Your name
          </label>
          <input
            id="reg-name"
            name="name"
            type="text"
            required
            placeholder="First and last name"
            value={values.name}
            onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
            aria-describedby={state.fieldErrors?.name ? "reg-name-error" : undefined}
            className="mt-1 w-full rounded-sm border border-gray-400 px-3 py-1.5 text-sm focus:border-[#E77600] focus:outline-none focus:ring-2 focus:ring-[#F3A847]/40"
          />
          {state.fieldErrors?.name && (
            <p id="reg-name-error" role="alert" className="mt-1 text-xs text-[#B12704]">
              {state.fieldErrors.name[0]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-bold text-[#0F1111]">
            Email
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            required
            value={values.email}
            onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
            aria-describedby={state.fieldErrors?.email ? "reg-email-error" : undefined}
            className="mt-1 w-full rounded-sm border border-gray-400 px-3 py-1.5 text-sm focus:border-[#E77600] focus:outline-none focus:ring-2 focus:ring-[#F3A847]/40"
          />
          {state.fieldErrors?.email && (
            <p id="reg-email-error" role="alert" className="mt-1 text-xs text-[#B12704]">
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-xs font-bold text-[#0F1111]">
            Password
          </label>
          <input
            id="reg-password"
            name="password"
            type="password"
            required
            minLength={6}
            placeholder="At least 6 characters"
            value={values.password}
            onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))}
            aria-describedby={state.fieldErrors?.password ? "reg-password-error" : undefined}
            className="mt-1 w-full rounded-sm border border-gray-400 px-3 py-1.5 text-sm focus:border-[#E77600] focus:outline-none focus:ring-2 focus:ring-[#F3A847]/40"
          />
          {state.fieldErrors?.password && (
            <p id="reg-password-error" role="alert" className="mt-1 text-xs text-[#B12704]">
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="reg-confirm" className="block text-xs font-bold text-[#0F1111]">
            Re-enter password
          </label>
          <input
            id="reg-confirm"
            name="confirmPassword"
            type="password"
            required
            minLength={6}
            value={values.confirmPassword}
            onChange={(e) => setValues((v) => ({ ...v, confirmPassword: e.target.value }))}
            aria-describedby={state.fieldErrors?.confirmPassword ? "reg-confirm-error" : undefined}
            className="mt-1 w-full rounded-sm border border-gray-400 px-3 py-1.5 text-sm focus:border-[#E77600] focus:outline-none focus:ring-2 focus:ring-[#F3A847]/40"
          />
          {state.fieldErrors?.confirmPassword && (
            <p id="reg-confirm-error" role="alert" className="mt-1 text-xs text-[#B12704]">
              {state.fieldErrors.confirmPassword[0]}
            </p>
          )}
        </div>

        {state.message && (
          <p
            role="alert"
            className={`text-xs font-medium ${state.success ? "text-[#007600]" : "text-[#B12704]"}`}
          >
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-[#FFD814] py-2 text-sm font-medium text-[#0F1111] shadow-xs hover:bg-[#F7CA00] disabled:opacity-50"
        >
          {isPending ? "Creating account..." : "Continue"}
        </button>
      </form>

      <div className="mt-5 border-t border-gray-200 pt-4 text-xs text-[#0F1111]">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-[#007185] hover:text-[#C7511F] hover:underline">
          Sign in
        </Link>
      </div>
    </div>
  );
}
