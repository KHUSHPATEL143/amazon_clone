export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type UserRole = "USER" | "ADMIN";

export interface StatusTransition {
  to: OrderStatus;
  allowedRoles: UserRole[];
  label: string;
  requiresReason: boolean;
}

export const RETURN_WINDOW_DAYS = 7;

export const ORDER_TRANSITIONS: Record<OrderStatus, StatusTransition[]> = {
  PENDING: [
    { to: "CONFIRMED", allowedRoles: ["ADMIN"], label: "Confirm Order", requiresReason: false },
    { to: "REJECTED", allowedRoles: ["ADMIN"], label: "Reject Order", requiresReason: true },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], label: "Cancel Order", requiresReason: true },
  ],
  CONFIRMED: [
    { to: "SHIPPED", allowedRoles: ["ADMIN"], label: "Mark Shipped", requiresReason: false },
    { to: "REJECTED", allowedRoles: ["ADMIN"], label: "Reject Order", requiresReason: true },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], label: "Cancel Order", requiresReason: true },
  ],
  SHIPPED: [
    { to: "DELIVERED", allowedRoles: ["ADMIN"], label: "Mark Delivered", requiresReason: false },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      label: "Request Return",
      requiresReason: true,
    },
  ],
  RETURN_REQUESTED: [
    { to: "RETURNED", allowedRoles: ["ADMIN"], label: "Approve Return", requiresReason: false },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Return",
      requiresReason: true,
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
  RETURN_REJECTED: "Return Rejected",
};

export const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  SHIPPED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  DELIVERED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-gray-100 text-gray-700 border-gray-200",
  REJECTED: "bg-red-100 text-red-800 border-red-200",
  RETURN_REQUESTED: "bg-orange-100 text-orange-800 border-orange-200",
  RETURNED: "bg-purple-100 text-purple-800 border-purple-200",
  RETURN_REJECTED: "bg-rose-100 text-rose-800 border-rose-200",
};

export function isWithinReturnWindow(deliveredAt?: string | Date | null): boolean {
  if (!deliveredAt) return false;
  const deliveredTime = new Date(deliveredAt).getTime();
  const cutoff = deliveredTime + RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() <= cutoff;
}

export function getAllowedTransitions(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: string | Date | null
): StatusTransition[] {
  const transitions = ORDER_TRANSITIONS[currentStatus] ?? [];
  return transitions.filter((t) => {
    if (!t.allowedRoles.includes(role)) return false;
    if (t.to === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
      return false;
    }
    return true;
  });
}

export function canTransitionStatus(
  from: OrderStatus,
  to: OrderStatus,
  role: UserRole,
  deliveredAt?: string | Date | null
): { allowed: boolean; reason?: string; requiresReason: boolean } {
  const transition = (ORDER_TRANSITIONS[from] ?? []).find((t) => t.to === to);
  if (!transition || !transition.allowedRoles.includes(role)) {
    return {
      allowed: false,
      reason: `Cannot change order from ${from} to ${to} as ${role}.`,
      requiresReason: false,
    };
  }
  if (to === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
    return {
      allowed: false,
      reason: `Return window (${RETURN_WINDOW_DAYS} days after delivery) has expired.`,
      requiresReason: true,
    };
  }
  return { allowed: true, requiresReason: transition.requiresReason };
}

export function shouldRestoreStock(status: OrderStatus): boolean {
  return status === "CANCELLED" || status === "REJECTED" || status === "RETURNED";
}
