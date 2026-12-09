import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  MessageSquare,
  Store,
  ShieldAlert,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth-helpers";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/admin");
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
        <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <ShieldAlert className="mx-auto h-12 w-12 text-red-400" />
          <h1 className="mt-4 text-2xl font-bold">Access Denied</h1>
          <p className="mt-2 text-sm text-slate-400">
            You do not have administrator permissions to view this area.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      {/* Dark Admin Sidebar */}
      <aside className="hidden w-64 flex-col bg-slate-900 text-slate-200 md:flex">
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-6">
          <Link href="/admin" className="text-lg font-bold tracking-tight text-white">
            Amazon <span className="text-[#FF9900]">Admin</span>
          </Link>
        </div>

        <nav aria-label="Admin sidebar" className="flex-1 space-y-1 p-4">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
              >
                <Icon className="h-4 w-4 text-sky-400" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-800 p-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <Store className="h-4 w-4 text-sky-400" />
            View Storefront
          </Link>
          <AdminLogoutButton variant="sidebar" />
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-slate-800 md:hidden">Amazon Admin</span>
            <nav className="flex items-center gap-3 text-xs font-medium md:hidden">
              {ADMIN_LINKS.map((l) => (
                <Link key={l.href} href={l.href} className="text-slate-600 hover:text-sky-600">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-slate-500">
              Signed in as <strong className="text-slate-900">{user.name}</strong>
            </span>
            <Link
              href="/"
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Storefront
            </Link>
            <AdminLogoutButton variant="header" />
          </div>
        </header>

        <div className="flex-1 p-6">{children}</div>
      </div>
    </div>
  );
}
