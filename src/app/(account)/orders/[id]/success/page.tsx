import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { ClearCartOnMount } from "@/components/cart/ClearCartOnMount";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) notFound();
  const ownerId = typeof order.user === "string" ? order.user : order.user._id;
  if (ownerId !== user.id && user.role !== "ADMIN") notFound();

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-8">
      <ClearCartOnMount />
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
        <h1 className="mt-3 text-2xl font-bold text-gray-900">Order Placed Successfully!</h1>
        <p className="mt-1 text-sm text-gray-600">
          Order Number: <strong className="text-gray-900">{order.orderNumber}</strong>
        </p>
        <div className="mt-3">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="mt-8 border-t border-gray-200 pt-6">
        <h2 className="text-sm font-semibold text-gray-900">Items Ordered</h2>
        <ul className="mt-3 divide-y divide-gray-100 text-sm">
          {order.items.map((item, idx) => (
            <li key={idx} className="flex justify-between py-2">
              <span>
                {item.name} ({item.variant}) &times; {item.quantity}
              </span>
              <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-gray-200 pt-3 font-bold text-gray-900">
          <span>Total (Cash on Delivery)</span>
          <span>${order.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="mt-6 rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
        <p className="font-semibold text-gray-900">Shipping To:</p>
        <p className="mt-1">
          {order.shippingAddress.fullName} — {order.shippingAddress.phone}
        </p>
        <p>
          {order.shippingAddress.addressLine}, {order.shippingAddress.city},{" "}
          {order.shippingAddress.state} {order.shippingAddress.pincode}
        </p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href={`/orders/${order._id}`}
          className="rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
