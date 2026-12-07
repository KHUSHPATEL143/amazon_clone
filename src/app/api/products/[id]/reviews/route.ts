import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { getProductReviews } from "@/lib/services/review.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const reviews = await getProductReviews(id);
    return NextResponse.json({ reviews }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
