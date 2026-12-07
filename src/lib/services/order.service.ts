import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Order, type IOrder } from "@/models/Order";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import { RevenueEntry } from "@/models/RevenueEntry";
import {
  canTransitionStatus,
  shouldRestoreStock,
  type OrderStatus,
  type UserRole,
} from "@/lib/order-status";
import { ServiceError } from "@/lib/services/errors";
import type { OrderDTO, ShippingAddressDTO } from "@/types";

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= 100 ? 0 : 10;
}

export function serializeOrder(doc: IOrder | Record<string, unknown>): OrderDTO {
  const o = doc as Record<string, unknown>;
  const rawUser = o.user;
  const user =
    rawUser && typeof rawUser === "object" && "email" in (rawUser as object)
      ? {
          _id: String((rawUser as Record<string, unknown>)._id),
          name: String((rawUser as Record<string, unknown>).name ?? ""),
          email: String((rawUser as Record<string, unknown>).email ?? ""),
        }
      : String(rawUser ?? "");

  return {
    _id: String(o._id),
    orderNumber: String(o.orderNumber ?? ""),
    user,
    items: Array.isArray(o.items)
      ? o.items.map((item: Record<string, unknown>) => ({
          product: String(item.product),
          name: String(item.name ?? ""),
          image: String(item.image ?? ""),
          price: Number(item.price ?? 0),
          variant: String(item.variant ?? "Standard"),
          quantity: Number(item.quantity ?? 1),
        }))
      : [],
    shippingAddress: o.shippingAddress as ShippingAddressDTO,
    subtotal: Number(o.subtotal ?? 0),
    shippingFee: Number(o.shippingFee ?? 0),
    total: Number(o.total ?? 0),
    paymentMethod: "COD",
    status: o.status as OrderStatus,
    statusHistory: Array.isArray(o.statusHistory)
      ? o.statusHistory.map((h: Record<string, unknown>) => ({
          status: h.status as OrderStatus,
          changedBy: String(h.changedBy ?? ""),
          role: (h.role as UserRole) ?? "USER",
          note: String(h.note ?? ""),
          changedAt: new Date(h.changedAt as string | Date).toISOString(),
        }))
      : [],
    deliveredAt: o.deliveredAt ? new Date(o.deliveredAt as string | Date).toISOString() : null,
    createdAt: new Date(o.createdAt as string | Date).toISOString(),
    updatedAt: new Date(o.updatedAt as string | Date).toISOString(),
  };
}

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const randPart = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${datePart}-${randPart}`;
}

export async function placeOrder(
  userId: string,
  shippingAddress: ShippingAddressDTO
): Promise<OrderDTO> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    throw new ServiceError("Your cart is empty.", 400);
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  // Validate availability and stock before deducting
  const orderItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[] = [];

  for (const cartItem of cart.items) {
    const product = productMap.get(String(cartItem.product));
    if (!product) {
      throw new ServiceError("One or more items in your cart are no longer available.", 409);
    }
    if (product.stock < cartItem.quantity) {
      throw new ServiceError(
        `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
        409
      );
    }

    orderItems.push({
      product: product._id as mongoose.Types.ObjectId,
      name: product.name,
      image: product.images[0] || "/images/logo.svg",
      price: product.price,
      variant: cartItem.variant || "Standard",
      quantity: cartItem.quantity,
    });
  }

  // Atomically decrement stock with rollback if any concurrent purchase beats us
  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] = [];
  try {
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updated) {
        throw new ServiceError(`"${item.name}" is out of stock.`, 409);
      }
      decremented.push({ productId: item.product, quantity: item.quantity });
    }
  } catch (error) {
    await Promise.all(
      decremented.map((d) =>
        Product.updateOne({ _id: d.productId }, { $inc: { stock: d.quantity } })
      )
    );
    throw error;
  }

  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const createdOrder = await Order.create({
    orderNumber: generateOrderNumber(),
    user: userId,
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  await Cart.findOneAndUpdate({ user: userId }, { items: [] });

  return serializeOrder(createdOrder.toObject() as unknown as Record<string, unknown>);
}

export async function getOrdersForUser(userId: string, groupFilter?: string): Promise<OrderDTO[]> {
  await connectToDatabase();

  const filter: Record<string, unknown> = { user: userId };
  if (groupFilter === "active") {
    filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (groupFilter === "delivered") {
    filter.status = "DELIVERED";
  } else if (groupFilter === "cancelled") {
    filter.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (groupFilter === "returns") {
    filter.status = { $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"] };
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
  return orders.map((o) => serializeOrder(o as unknown as Record<string, unknown>));
}

export async function getOrderById(orderId: string): Promise<OrderDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;
  await connectToDatabase();

  const order = await Order.findById(orderId).populate("user", "name email").lean();
  if (!order) return null;
  return serializeOrder(order as unknown as Record<string, unknown>);
}

export async function listAdminOrders(options: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();

  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 15));
  const filter: Record<string, unknown> = {};

  if (options.status && options.status !== "ALL") {
    filter.status = options.status;
  }

  if (options.search?.trim()) {
    const q = options.search.trim();
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matchingUsers = await User.find({ email: regex }, { _id: 1 }).lean();
    const userIds = matchingUsers.map((u) => u._id);

    filter.$or = [{ orderNumber: regex }, ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : [])];
  }

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map((o) => serializeOrder(o as unknown as Record<string, unknown>)),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function updateOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  note?: string;
}): Promise<OrderDTO> {
  const { orderId, nextStatus, actorId, actorRole, note = "" } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new ServiceError("Invalid order ID.", 400);
  }
  await connectToDatabase();

  const existing = await Order.findById(orderId);
  if (!existing) {
    throw new ServiceError("Order not found.", 404);
  }

  if (actorRole === "USER" && String(existing.user) !== actorId) {
    throw new ServiceError("You do not have permission to update this order.", 403);
  }

  const check = canTransitionStatus(
    existing.status as OrderStatus,
    nextStatus,
    actorRole,
    existing.deliveredAt
  );
  if (!check.allowed) {
    throw new ServiceError(check.reason || "Invalid status transition.", 409);
  }

  const trimmedNote = note.trim();
  if (check.requiresReason && !trimmedNote) {
    throw new ServiceError("Please provide a reason for this status change.", 400);
  }

  const updateFields: Record<string, unknown> = {
    status: nextStatus,
  };
  if (nextStatus === "DELIVERED") {
    updateFields.deliveredAt = new Date();
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: existing.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: new mongoose.Types.ObjectId(actorId),
          role: actorRole,
          note: trimmedNote,
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  ).populate("user", "name email");

  if (!updated) {
    throw new ServiceError("Order status changed concurrently. Please refresh and try again.", 409);
  }

  // Restore stock when cancelled, rejected, or returned
  if (shouldRestoreStock(nextStatus)) {
    await Promise.all(
      updated.items.map((item) =>
        Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
      )
    );
  }

  // Record revenue ledger entries
  if (nextStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "SALE",
      amount: updated.total,
      createdAt: new Date(),
    });
  } else if (nextStatus === "RETURNED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "REFUND",
      amount: -updated.total,
      createdAt: new Date(),
    });
  }

  return serializeOrder(updated.toObject() as unknown as Record<string, unknown>);
}
