import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderActionsClient } from "@/components/orders/OrderActionsClient";
import { STATUS_LABELS } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  const ownerId = typeof order.user === "string" ? order.user : order.user._id;
  if (ownerId !== user.id && user.role !== "ADMIN") {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-6">
        <div>
          <Link href="/orders" className="text-xs font-medium text-sky-600 hover:underline">
            &larr; Back to My Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">{order.orderNumber}</h1>
          <p className="text-xs text-gray-500">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Cancel / Return Actions */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-3 text-sm font-semibold text-gray-900">Order Actions</h2>
        <OrderActionsClient
          orderId={order._id}
          currentStatus={order.status}
          deliveredAt={order.deliveredAt}
          role="USER"
        />
        {order.status !== "PENDING" &&
          order.status !== "CONFIRMED" &&
          order.status !== "DELIVERED" && (
            <p className="text-xs text-gray-500">No actions available for the current status.</p>
          )}
      </div>

      {/* Items */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-base font-semibold text-gray-900">Items</h2>
        <ul className="mt-4 divide-y divide-gray-100">
          {order.items.map((item, idx) => (
            <li key={idx} className="flex items-center gap-4 py-3">
              <img
                src={item.image || "/images/logo.svg"}
                alt={item.name}
                className="h-14 w-14 rounded-lg object-cover bg-gray-100"
              />
              <div className="flex-1">
                <Link
                  href={`/products/${item.product}`}
                  className="text-sm font-semibold text-gray-900 hover:text-sky-600"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-gray-500">
                  {item.variant} &times; {item.quantity}
                </p>
              </div>
              <span className="text-sm font-semibold text-gray-900">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 space-y-1 border-t border-gray-200 pt-4 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Shipping</span>
            <span>{order.shippingFee === 0 ? "Free" : `$${order.shippingFee.toFixed(2)}`}</span>
          </div>
          <div className="flex justify-between font-bold text-gray-900">
            <span>Total (COD)</span>
            <span>${order.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Shipping Address & Status Timeline */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm">
          <h2 className="text-base font-semibold text-gray-900">Shipping Address</h2>
          <p className="mt-2 font-medium text-gray-900">{order.shippingAddress.fullName}</p>
          <p className="text-gray-600">{order.shippingAddress.phone}</p>
          <p className="mt-1 text-gray-600">
            {order.shippingAddress.addressLine}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} - {order.shippingAddress.pincode}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-base font-semibold text-gray-900">Status Timeline</h2>
          <ol className="mt-4 space-y-3 border-l-2 border-gray-200 pl-4 text-sm">
            {order.statusHistory.map((entry, idx) => (
              <li key={idx}>
                <p className="font-semibold text-gray-900">
                  {STATUS_LABELS[entry.status] || entry.status}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(entry.changedAt).toLocaleString()} ({entry.role})
                </p>
                {entry.note && <p className="mt-0.5 text-xs text-gray-600">{entry.note}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
