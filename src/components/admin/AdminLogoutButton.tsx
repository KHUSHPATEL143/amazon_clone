"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export function AdminLogoutButton({ variant = "header" }: { variant?: "sidebar" | "header" }) {
  const clearCart = useCartStore((s) => s.clearCart);
  const clearWishlist = useWishlistStore((s) => s.clearWishlist);

  const handleLogout = async () => {
    clearCart();
    clearWishlist();
    await signOut({ callbackUrl: "/" });
  };

  if (variant === "sidebar") {
    return (
      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-red-400 hover:bg-slate-800 hover:text-red-300"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
    >
      <LogOut className="h-3.5 w-3.5" />
      Sign Out
    </button>
  );
}
