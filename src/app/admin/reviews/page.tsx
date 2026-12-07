import { connectToDatabase } from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { DeleteReviewButton } from "@/components/admin/DeleteReviewButton";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await connectToDatabase();

  const reviews = await Review.find()
    .populate("user", "name email")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Reviews ({reviews.length})</h1>

      {reviews.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No customer reviews yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => {
            const u = r.user as unknown as { name?: string; email?: string } | null;
            const p = r.product as unknown as { name?: string } | null;
            return (
              <div
                key={String(r._id)}
                className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {p?.name || "Product"} — {r.rating}/5 stars
                  </p>
                  <p className="text-xs text-slate-500">
                    By {u?.name || "Customer"} ({u?.email || ""}) on{" "}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">{r.comment}</p>
                </div>
                <DeleteReviewButton reviewId={String(r._id)} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
