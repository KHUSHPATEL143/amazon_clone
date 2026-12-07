import { Suspense } from "react";
import Link from "next/link";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

async function DashboardContent() {
  const stats = await getAdminDashboardStats();

  const orderCards = [
    { label: "Total Orders", value: stats.orders.total },
    { label: "Pending Orders", value: stats.orders.pending },
    { label: "In Progress (Confirmed/Shipped)", value: stats.orders.inProgress },
    { label: "Delivered Orders", value: stats.orders.delivered },
    { label: "Cancelled / Rejected", value: stats.orders.cancelledOrRejected },
    { label: "Return Requests", value: stats.orders.returnRequested },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday },
    { label: "This Week's Revenue", value: stats.revenue.thisWeek },
    { label: "Last Week's Revenue", value: stats.revenue.lastWeek },
    { label: "Total Net Revenue", value: stats.revenue.total },
  ];

  return (
    <div className="space-y-8">
      {/* Revenue Cards */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Revenue Ledger (COD Delivered &minus; Refunds)
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {revenueCards.map((card) => (
            <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                ${card.value.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Order Stats */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Order Statistics
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {orderCards.map((card) => (
            <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Store Counts */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Active Products</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.counts.totalProducts}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Customers</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.counts.totalCustomers}</p>
        </div>
      </section>

      {/* Recent Orders + Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-medium text-sky-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="pb-2">Order</th>
                  <th className="pb-2">Customer</th>
                  <th className="pb-2">Total</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentOrders.map((order) => {
                  const customerName =
                    typeof order.user === "object" ? order.user.name : "Customer";
                  return (
                    <tr key={order._id}>
                      <td className="py-2.5 font-medium">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-sky-600 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2.5 text-slate-600">{customerName}</td>
                      <td className="py-2.5 font-medium">${order.total.toFixed(2)}</td>
                      <td className="py-2.5">
                        <OrderStatusBadge status={order.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Low Stock (&le; 5)</h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-sky-600 hover:underline"
            >
              Manage
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">All products have healthy stock.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 text-sm">
              {stats.lowStockProducts.map((p) => (
                <li key={p._id} className="flex items-center justify-between py-2.5">
                  <Link
                    href={`/admin/products/${p._id}/edit`}
                    className="truncate font-medium text-slate-800 hover:text-sky-600"
                  >
                    {p.name}
                  </Link>
                  <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Dashboard</h1>
      <Suspense
        fallback={<div className="h-72 animate-pulse rounded-xl bg-slate-200" />}
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
