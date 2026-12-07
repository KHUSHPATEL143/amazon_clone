"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";

export function ProductsLayoutShell({
  sidebar,
  children,
}: {
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) {
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setShowMobileFilters((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700"
        >
          <SlidersHorizontal className="h-4 w-4" />
          {showMobileFilters ? "Hide Filters" : "Show Filters"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <aside className={`${showMobileFilters ? "block" : "hidden"} lg:block lg:col-span-1`}>
          {sidebar}
        </aside>
        <div className="lg:col-span-3">{children}</div>
      </div>
    </div>
  );
}
