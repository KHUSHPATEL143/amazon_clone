import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-response";
import { getOrderById } from "@/lib/services/order.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const order = await getOrderById(id);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const ownerId = typeof order.user === "string" ? order.user : order.user._id;
    if (user.role !== "ADMIN" && ownerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
