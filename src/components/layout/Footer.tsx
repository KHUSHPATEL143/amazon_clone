"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AmazonLogo } from "@/components/layout/Navbar";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return null;
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="mt-auto text-white">
      {/* Back to top */}
      <button
        type="button"
        onClick={scrollToTop}
        className="w-full bg-[#37475A] py-3.5 text-center text-xs font-medium text-white hover:bg-[#485769]"
      >
        Back to top
      </button>

      {/* Main Footer Links */}
      <div className="bg-[#232F3E]">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-12 sm:grid-cols-4">
          <div>
            <h3 className="text-sm font-bold text-white">Get to Know Us</h3>
            <ul className="mt-3 space-y-2 text-xs text-[#DDDDDD]">
              <li>
                <Link href="/about" className="hover:underline">
                  About Amazon
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:underline">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:underline">
                  Conditions of Use
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">Shop by Category</h3>
            <ul className="mt-3 space-y-2 text-xs text-[#DDDDDD]">
              <li>
                <Link href="/categories/electronics" className="hover:underline">
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/categories/fashion" className="hover:underline">
                  Fashion
                </Link>
              </li>
              <li>
                <Link href="/categories/home" className="hover:underline">
                  Home &amp; Kitchen
                </Link>
              </li>
              <li>
                <Link href="/categories/fitness" className="hover:underline">
                  Fitness &amp; Sports
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">Your Account</h3>
            <ul className="mt-3 space-y-2 text-xs text-[#DDDDDD]">
              <li>
                <Link href="/account" className="hover:underline">
                  Your Account
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:underline">
                  Your Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:underline">
                  Your Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:underline">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">Let Us Help You</h3>
            <ul className="mt-3 space-y-2 text-xs text-[#DDDDDD]">
              <li>
                <Link href="/contact" className="hover:underline">
                  Customer Service
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:underline">
                  7-Day Easy Returns
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:underline">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:underline">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#3A4553] py-6">
          <div className="flex flex-col items-center justify-center gap-3">
            <Link href="/">
              <AmazonLogo light />
            </Link>
            <p className="text-[11px] text-[#CCCCCC]">
              &copy; {new Date().getFullYear()} Amazon.clone — Built with Next.js App Router, MongoDB, and Tailwind CSS.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
