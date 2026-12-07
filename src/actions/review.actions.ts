"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth-helpers";
import { ServiceError } from "@/lib/services/errors";
import { deleteReview, upsertReview } from "@/lib/services/review.service";
import { reviewSchema, type ReviewInput } from "@/lib/validations/review";
import { formatZodErrors } from "@/lib/validations/helpers";
import type { ActionResult } from "@/types";

export async function submitReviewAction(
  productId: string,
  input: ReviewInput
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the review errors.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    await upsertReview(user.id, productId, parsed.data.rating, parsed.data.comment);

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");

    return { success: true, message: "Your review has been saved." };
  } catch (error) {
    const message = error instanceof ServiceError ? error.message : "Could not submit review.";
    return { success: false, message };
  }
}

export async function deleteReviewAction(reviewId: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const { productId } = await deleteReview(reviewId, user.id, user.role);

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return { success: true, message: "Review deleted." };
  } catch (error) {
    const message = error instanceof ServiceError ? error.message : "Could not delete review.";
    return { success: false, message };
  }
}
