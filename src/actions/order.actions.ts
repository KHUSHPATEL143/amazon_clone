"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requireUser } from "@/lib/auth-helpers";
import type { OrderStatus } from "@/lib/order-status";
import { ServiceError } from "@/lib/services/errors";
import { placeOrder, updateOrderStatus } from "@/lib/services/order.service";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout";
import { orderStatusUpdateSchema } from "@/lib/validations/review";
import { formatZodErrors } from "@/lib/validations/helpers";
import type { ActionResult } from "@/types";

export async function placeOrderAction(input: CheckoutInput): Promise<ActionResult> {
  let createdOrderId = "";

  try {
    const user = await requireUser();
    const parsed = checkoutSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the shipping address errors.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const order = await placeOrder(user.id, parsed.data);
    createdOrderId = order._id;

    revalidatePath("/orders");
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
  } catch (error) {
    const message = error instanceof ServiceError ? error.message : "Could not place order.";
    return { success: false, message };
  }

  // redirect() must be called outside try/catch
  redirect(`/orders/${createdOrderId}/success`);
}

export async function userUpdateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  note: string
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = orderStatusUpdateSchema.safeParse({ status: nextStatus, note });
    if (!parsed.success) {
      return {
        success: false,
        message: "Invalid status update request.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    await updateOrderStatus({
      orderId,
      nextStatus: parsed.data.status,
      actorId: user.id,
      actorRole: "USER",
      note: parsed.data.note,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);

    return { success: true, message: "Order updated successfully." };
  } catch (error) {
    const message = error instanceof ServiceError ? error.message : "Could not update order.";
    return { success: false, message };
  }
}

export async function adminUpdateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  note: string
): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const parsed = orderStatusUpdateSchema.safeParse({ status: nextStatus, note });
    if (!parsed.success) {
      return {
        success: false,
        message: "Invalid status update request.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    await updateOrderStatus({
      orderId,
      nextStatus: parsed.data.status,
      actorId: admin.id,
      actorRole: "ADMIN",
      note: parsed.data.note,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);

    return { success: true, message: "Order status updated." };
  } catch (error) {
    const message = error instanceof ServiceError ? error.message : "Could not update order.";
    return { success: false, message };
  }
}
