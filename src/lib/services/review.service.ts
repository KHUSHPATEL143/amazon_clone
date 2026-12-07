import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Review } from "@/models/Review";
import { ServiceError } from "@/lib/services/errors";
import type { ReviewDTO } from "@/types";

async function recalculateProductRating(productId: string) {
  const stats = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avgRating = stats[0]?.avgRating ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const count = stats[0]?.count ?? 0;

  await Product.findByIdAndUpdate(productId, {
    rating: avgRating,
    numReviews: count,
  });
}

export async function getProductReviews(productId: string): Promise<ReviewDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];
  await connectToDatabase();

  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((r) => {
    const u = r.user as unknown as { _id: unknown; name?: string; image?: string } | null;
    return {
      _id: String(r._id),
      product: String(r.product),
      user: {
        _id: String(u?._id ?? ""),
        name: u?.name || "Customer",
        image: u?.image,
      },
      rating: r.rating,
      comment: r.comment,
      createdAt: new Date(r.createdAt).toISOString(),
      updatedAt: new Date(r.updatedAt).toISOString(),
    };
  });
}

export async function canUserReviewProduct(userId: string, productId: string): Promise<boolean> {
  if (!mongoose.Types.ObjectId.isValid(productId)) return false;
  await connectToDatabase();

  const deliveredOrder = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": new mongoose.Types.ObjectId(productId),
  });

  return Boolean(deliveredOrder);
}

export async function upsertReview(
  userId: string,
  productId: string,
  rating: number,
  comment: string
) {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ServiceError("Invalid product ID.", 400);
  }
  await connectToDatabase();

  const verified = await canUserReviewProduct(userId, productId);
  if (!verified) {
    throw new ServiceError(
      "Only customers with a delivered order containing this product can leave a review.",
      403
    );
  }

  await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { product: productId, user: userId, rating, comment: comment.trim() },
    { upsert: true, new: true, runValidators: true }
  );

  await recalculateProductRating(productId);
}

export async function deleteReview(
  reviewId: string,
  actorId: string,
  actorRole: "USER" | "ADMIN"
): Promise<{ productId: string }> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new ServiceError("Invalid review ID.", 400);
  }
  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ServiceError("Review not found.", 404);
  }

  if (actorRole !== "ADMIN" && String(review.user) !== actorId) {
    throw new ServiceError("You can only delete your own review.", 403);
  }

  const productId = String(review.product);
  await review.deleteOne();
  await recalculateProductRating(productId);

  return { productId };
}
