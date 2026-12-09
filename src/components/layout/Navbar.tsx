"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  ShoppingCart,
  Search,
  MapPin,
  Menu,
  X,
  Heart,
  ShieldCheck,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";

const SUB_NAV_LINKS = [
  { href: "/products", label: "All" },
  { href: "/products?sort=price_asc", label: "Today's Deals" },
  { href: "/products?sort=rating", label: "Best Sellers" },
  { href: "/products?sort=newest", label: "New Releases" },
  { href: "/categories/electronics", label: "Electronics" },
  { href: "/categories/fashion", label: "Fashion" },
  { href: "/categories/home", label: "Home & Kitchen" },
  { href: "/categories/fitness", label: "Fitness" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/contact", label: "Customer Service" },
];

export function AmazonLogo({ light = true }: { light?: boolean }) {
  return (
    <span className="inline-flex flex-col items-start leading-none select-none">
      <span className={`text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-[#0F1111]"}`}>
        amazon<span className="text-xs font-normal text-[#FF9900]">.clone</span>
      </span>
      <svg
        viewBox="0 0 90 14"
        className="-mt-0.5 h-3 w-20 text-[#FF9900]"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 3C24 12 58 12 80 3"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M75 1.5L82 3L78.5 9.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const clearCart = useCartStore((s) => s.clearCart);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState("");

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const cartCount = hasHydrated ? items.reduce((sum, item) => sum + item.quantity, 0) : 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCategory) params.set("category", searchCategory);
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const handleLogout = async () => {
    clearCart();
    await signOut({ callbackUrl: "/" });
  };

  const firstName = session?.user?.name?.split(" ")[0] || session?.user?.email?.split("@")[0] || "";

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Main Top Bar (#131921) */}
      <div className="bg-[#131921] text-white">
        <div className="mx-auto flex h-[60px] max-w-[1500px] items-center gap-2 px-3 sm:gap-4 sm:px-4">
          {/* Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center rounded-sm border border-transparent px-2 py-1 hover:border-white"
          >
            <AmazonLogo light />
          </Link>

          {/* Deliver to */}
          <Link
            href="/products"
            className="hidden lg:flex shrink-0 items-end gap-1 rounded-sm border border-transparent px-2 py-1 hover:border-white"
          >
            <MapPin className="mb-0.5 h-4 w-4 text-white" />
            <div className="leading-tight">
              <p className="text-[11px] text-[#CCCCCC]">Deliver to</p>
              <p className="text-xs font-bold text-white">Your Location</p>
            </div>
          </Link>

          {/* Amazon Search Bar */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 items-center overflow-hidden rounded-md bg-white focus-within:ring-2 focus-within:ring-[#FF9900]"
          >
            <select
              aria-label="Search category"
              value={searchCategory}
              onChange={(e) => setSearchCategory(e.target.value)}
              className="h-10 border-r border-gray-300 bg-[#E6E6E6] px-2.5 text-xs font-medium text-[#555555] hover:bg-[#D4D4D4] focus:outline-none"
            >
              <option value="">All</option>
              <option value="electronics">Electronics</option>
              <option value="fashion">Fashion</option>
              <option value="home">Home</option>
              <option value="fitness">Fitness</option>
            </select>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Amazon"
              aria-label="Search Amazon"
              className="h-10 flex-1 px-3 text-sm text-[#0F1111] placeholder:text-gray-500 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="flex h-10 w-11 items-center justify-center bg-[#FEBD69] text-[#0F1111] hover:bg-[#F3A847]"
            >
              <Search className="h-5 w-5" />
            </button>
          </form>

          {/* Right Actions */}
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {/* Account & Lists */}
            {status === "authenticated" && session?.user ? (
              <div className="hidden md:flex items-center gap-1">
                <Link
                  href="/account"
                  className="flex flex-col rounded-sm border border-transparent px-2 py-1 leading-tight hover:border-white"
                >
                  <span className="text-[11px] text-[#CCCCCC]">Hello, {firstName}</span>
                  <span className="flex items-center gap-0.5 text-xs font-bold text-white">
                    Account &amp; Lists
                    <ChevronDown className="h-3 w-3 text-gray-400" />
                  </span>
                </Link>

                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1 rounded-sm border border-[#FF9900]/60 bg-[#232F3E] px-2.5 py-1.5 text-xs font-semibold text-[#FEBD69] hover:border-[#FF9900]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign Out"
                  className="inline-flex items-center gap-1 rounded-sm border border-transparent px-2 py-1.5 text-xs font-medium text-[#FEBD69] hover:border-white hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden md:flex flex-col rounded-sm border border-transparent px-2 py-1 leading-tight hover:border-white"
              >
                <span className="text-[11px] text-[#CCCCCC]">Hello, sign in</span>
                <span className="text-xs font-bold text-white">Account &amp; Lists</span>
              </Link>
            )}

            {/* Returns & Orders */}
            <Link
              href="/orders"
              className="hidden sm:flex flex-col rounded-sm border border-transparent px-2 py-1 leading-tight hover:border-white"
            >
              <span className="text-[11px] text-[#CCCCCC]">Returns</span>
              <span className="text-xs font-bold text-white">&amp; Orders</span>
            </Link>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="hidden sm:flex items-center rounded-sm border border-transparent p-2 text-white hover:border-white"
            >
              <Heart className="h-5 w-5" />
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              aria-label="Shopping cart"
              className="flex items-end gap-1 rounded-sm border border-transparent px-2 py-1 hover:border-white"
            >
              <div className="relative">
                <ShoppingCart className="h-7 w-7 text-white" />
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 text-xs font-extrabold text-[#F08804]">
                  {cartCount}
                </span>
              </div>
              <span className="hidden sm:inline text-xs font-bold text-white">Cart</span>
            </Link>

            {/* Mobile menu toggle */}
            <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-sm p-1.5 text-white hover:bg-[#232F3E] md:hidden"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="px-3 pb-2.5 md:hidden">
          <form
            onSubmit={handleSearch}
            className="flex items-center overflow-hidden rounded-md bg-white"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Amazon"
              aria-label="Search Amazon"
              className="h-9 flex-1 px-3 text-sm text-[#0F1111] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="flex h-9 w-10 items-center justify-center bg-[#FEBD69] text-[#0F1111]"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Sub-Navbar (#232F3E) */}
      <nav
        aria-label="Category navigation"
        className="bg-[#232F3E] text-white"
      >
        <div className="mx-auto flex max-w-[1500px] items-center gap-1 overflow-x-auto px-3 py-1.5 text-xs font-medium whitespace-nowrap scrollbar-none">
          {SUB_NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-sm border border-transparent px-2.5 py-1 text-white hover:border-white"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-gray-700 bg-[#232F3E] px-4 py-4 text-white md:hidden">
          <div className="flex flex-col gap-2">
            {status === "authenticated" && session?.user ? (
              <>
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md bg-[#131921] px-3 py-2 text-sm font-semibold"
                >
                  Hello, {firstName} — Your Account
                </Link>
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md bg-[#FEBD69] px-3 py-2 text-sm font-bold text-[#0F1111]"
                  >
                    Admin Panel
                  </Link>
                )}
                <Link
                  href="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3 py-2 text-sm hover:bg-[#37475A]"
                >
                  Returns &amp; Orders
                </Link>
                <Link
                  href="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3 py-2 text-sm hover:bg-[#37475A]"
                >
                  Your Wishlist
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-md px-3 py-2 text-left text-sm font-medium text-[#FEBD69] hover:bg-[#37475A]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-md bg-[#FFD814] py-2 text-center text-sm font-semibold text-[#0F1111]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-md border border-gray-500 py-2 text-center text-sm font-medium text-white"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
