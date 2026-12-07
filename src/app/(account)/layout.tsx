import Link from "next/link";
import { redirect } from "next/navigation";
import { Package, Heart, User } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-helpers";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/orders");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
        <aside className="md:col-span-1">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="border-b border-gray-100 pb-3">
              <p className="text-sm font-semibold text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
            <nav aria-label="Account navigation" className="mt-3 space-y-1">
              <Link
                href="/orders"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-sky-600"
              >
                <Package className="h-4 w-4" />
                My Orders
              </Link>
              <Link
                href="/wishlist"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-sky-600"
              >
                <Heart className="h-4 w-4" />
                Wishlist
              </Link>
              <Link
                href="/account"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-sky-600"
              >
                <User className="h-4 w-4" />
                Profile
              </Link>
            </nav>
          </div>
        </aside>

        <div className="md:col-span-3">{children}</div>
      </div>
    </div>
  );
}
