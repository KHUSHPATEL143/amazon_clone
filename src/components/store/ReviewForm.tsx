"use client";

import { useState, useTransition } from "react";
import { Star, Trash2 } from "lucide-react";
import { deleteReviewAction, submitReviewAction } from "@/actions/review.actions";
import type { ReviewDTO } from "@/types";

export function ReviewForm({
  productId,
  existingReview,
}: {
  productId: string;
  existingReview?: ReviewDTO | null;
}) {
  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    startTransition(async () => {
      const res = await submitReviewAction(productId, { rating, comment });
      setStatusMsg({
        type: res.success ? "success" : "error",
        text: res.message,
      });
    });
  };

  const handleDelete = () => {
    if (!existingReview) return;
    setStatusMsg(null);
    startTransition(async () => {
      const res = await deleteReviewAction(existingReview._id);
      if (res.success) {
        setComment("");
        setRating(5);
      }
      setStatusMsg({
        type: res.success ? "success" : "error",
        text: res.message,
      });
    });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 bg-gray-50 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-900">
          {existingReview ? "Update Your Review" : "Write a Verified Review"}
        </h3>
        {existingReview && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Review
          </button>
        )}
      </div>

      <div className="mt-3">
        <label className="block text-sm font-medium text-gray-700">Rating</label>
        <div className="mt-1.5 flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} stars`}
              className="p-0.5"
            >
              <Star
                className={`h-6 w-6 ${
                  star <= rating ? "fill-amber-400 text-amber-400" : "text-gray-300"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="review-comment" className="block text-sm font-medium text-gray-700">
          Comment
        </label>
        <textarea
          id="review-comment"
          rows={3}
          required
          minLength={5}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share what you liked or disliked about this product..."
          className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
        />
      </div>

      {statusMsg && (
        <p
          role="alert"
          className={`mt-3 text-sm font-medium ${
            statusMsg.type === "success" ? "text-emerald-600" : "text-red-600"
          }`}
        >
          {statusMsg.text}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-4 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-50"
      >
        {isPending ? "Saving..." : existingReview ? "Update Review" : "Submit Review"}
      </button>
    </form>
  );
}
