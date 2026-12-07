import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/services/order.service";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderActionsClient } from "@/components/orders/OrderActionsClient";
import { STATUS_LABELS } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  const customer = typeof order.user === "object" ? order.user : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <Link href="/admin/orders" className="text-xs font-medium text-sky-600 hover:underline">
            &larr; Back to Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">{order.orderNumber}</h1>
          <p className="text-xs text-slate-500">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Allowed Admin Status Transitions */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">Update Order Status</h2>
        <OrderActionsClient
          orderId={order._id}
          currentStatus={order.status}
          deliveredAt={order.deliveredAt}
          role="ADMIN"
        />
        {["DELIVERED", "CANCELLED", "REJECTED", "RETURNED", "RETURN_REJECTED"].includes(
          order.status
        ) && (
          <p className="text-xs text-slate-500">
            No further admin transitions available for this status.
          </p>
        )}
      </div>

      {/* Customer & Shipping */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm">
          <h2 className="text-base font-semibold text-slate-900">Customer &amp; Shipping</h2>
          {customer && (
            <p className="mt-2 text-slate-600">
              Account: <strong>{customer.name}</strong> ({customer.email})
            </p>
          )}
          <p className="mt-2 font-medium text-slate-900">{order.shippingAddress.fullName}</p>
          <p className="text-slate-600">{order.shippingAddress.phone}</p>
          <p className="text-slate-600">
            {order.shippingAddress.addressLine}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} - {order.shippingAddress.pincode}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">Status History</h2>
          <ol className="mt-4 space-y-3 border-l-2 border-slate-200 pl-4 text-sm">
            {order.statusHistory.map((entry, idx) => (
              <li key={idx}>
                <p className="font-semibold text-slate-900">
                  {STATUS_LABELS[entry.status] || entry.status}
                </p>
                <p className="text-xs text-slate-500">
                  {new Date(entry.changedAt).toLocaleString()} ({entry.role})
                </p>
                {entry.note && <p className="mt-0.5 text-xs text-slate-600">{entry.note}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Order Items */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Items</h2>
        <ul className="mt-4 divide-y divide-slate-100 text-sm">
          {order.items.map((item, idx) => (
            <li key={idx} className="flex items-center justify-between py-3">
              <div>
                <p className="font-semibold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.variant} &times; {item.quantity} @ ${item.price.toFixed(2)}
                </p>
              </div>
              <span className="font-semibold text-slate-900">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span>${order.shippingFee.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-slate-900">
            <span>Total</span>
            <span>${order.total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
