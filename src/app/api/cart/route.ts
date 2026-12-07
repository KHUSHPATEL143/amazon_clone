import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-response";
import {
  getCartForUser,
  replaceCartForUser,
  syncAndMergeCart,
} from "@/lib/services/cart.service";

const cartBodySchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variant: z.string().default("Standard"),
      quantity: z.number().int().min(1),
    })
  ),
  merge: z.boolean().optional().default(false),
});

export async function GET() {
  try {
    const user = await requireUser();
    const items = await getCartForUser(user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const validated = cartBodySchema.safeParse(parsedBody.data);
    if (!validated.success) {
      return NextResponse.json({ error: "Invalid cart payload" }, { status: 400 });
    }

    const items = validated.data.merge
      ? await syncAndMergeCart(user.id, validated.data.items)
      : await replaceCartForUser(user.id, validated.data.items);

    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
