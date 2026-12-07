import { CheckCircle2, Star } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-helpers";
import { canUserReviewProduct, getProductReviews } from "@/lib/services/review.service";
import { ReviewForm } from "@/components/store/ReviewForm";

export async function ReviewSection({ productId }: { productId: string }) {
  const [reviews, currentUser] = await Promise.all([
    getProductReviews(productId),
    getCurrentUser(),
  ]);

  const canReview = currentUser
    ? await canUserReviewProduct(currentUser.id, productId)
    : false;

  const existingReview = currentUser
    ? reviews.find((r) => r.user._id === currentUser.id) ?? null
    : null;

  return (
    <section className="mt-12 border-t border-gray-200 pt-10">
      <h2 className="text-xl font-bold text-gray-900">Customer Reviews ({reviews.length})</h2>

      <div className="mt-6 space-y-6">
        {canReview ? (
          <ReviewForm productId={productId} existingReview={existingReview} />
        ) : (
          <p className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
            Only customers who have received this product (Delivered order) can write a review.
          </p>
        )}

        {reviews.length === 0 ? (
          <p className="text-sm text-gray-500">No reviews yet.</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review._id} className="rounded-xl border border-gray-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">{review.user.name}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified Purchase
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= review.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-gray-200"
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-2 text-sm text-gray-700">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
