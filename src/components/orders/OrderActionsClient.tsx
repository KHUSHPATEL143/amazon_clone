"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  getAllowedTransitions,
  type OrderStatus,
  type UserRole,
} from "@/lib/order-status";
import {
  adminUpdateOrderStatusAction,
  userUpdateOrderStatusAction,
} from "@/actions/order.actions";

export function OrderActionsClient({
  orderId,
  currentStatus,
  deliveredAt,
  role,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string | null;
  role: UserRole;
}) {
  const router = useRouter();
  const [selectedTransition, setSelectedTransition] = useState<{
    to: OrderStatus;
    label: string;
    requiresReason: boolean;
  } | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const allowed = getAllowedTransitions(currentStatus, role, deliveredAt);

  if (allowed.length === 0) {
    return null;
  }

  const executeTransition = (to: OrderStatus, note: string) => {
    setError("");
    startTransition(async () => {
      const action =
        role === "ADMIN" ? adminUpdateOrderStatusAction : userUpdateOrderStatusAction;
      const res = await action(orderId, to, note);
      if (!res.success) {
        setError(res.message);
        return;
      }
      setSelectedTransition(null);
      setReason("");
      router.refresh();
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {allowed.map((t) => {
          const isDestructive =
            t.to === "CANCELLED" || t.to === "REJECTED" || t.to === "RETURN_REJECTED";
          return (
            <button
              key={t.to}
              type="button"
              disabled={isPending}
              onClick={() => {
                if (t.requiresReason) {
                  setSelectedTransition(t);
                  setError("");
                } else {
                  executeTransition(t.to, "");
                }
              }}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
                isDestructive
                  ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                  : "bg-sky-600 text-white hover:bg-sky-700"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {selectedTransition && (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <p className="text-sm font-semibold text-gray-900">
            Confirm: {selectedTransition.label}
          </p>
          <label htmlFor="status-reason" className="mt-2 block text-xs text-gray-600">
            Please provide a reason
          </label>
          <textarea
            id="status-reason"
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter reason..."
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => executeTransition(selectedTransition.to, reason)}
              className="rounded-lg bg-gray-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              {isPending ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setSelectedTransition(null);
                setReason("");
                setError("");
              }}
              className="rounded-lg border border-gray-300 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
