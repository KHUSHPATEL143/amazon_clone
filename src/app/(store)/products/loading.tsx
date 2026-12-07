export default function ProductsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
      <div className="h-16 animate-pulse rounded-xl bg-gray-100" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="h-72 animate-pulse rounded-xl bg-gray-100" />
        ))}
      </div>
    </div>
  );
}
