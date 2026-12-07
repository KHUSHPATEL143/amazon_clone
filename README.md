# ShopNext — Full-Stack Next.js E-Commerce Web App

A full-stack e-commerce storefront and admin panel built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js**, **Zustand**, **React Hook Form**, and **Zod**.

---

## Features

### Storefront (User Side)
- Browse home page, featured products, new arrivals, and nested categories (`/categories/[...slug]`).
- Filter products by category, subcategory, brand, price range, search query, sort order, and pagination.
- Product detail pages with variant selection, stock status, quantity selector, wishlist toggle, related products, and verified-buyer reviews.
- Guest cart persisted in `localStorage` via Zustand, automatically synced and merged with MongoDB upon login.
- Cash on Delivery (COD) checkout with server-side price, stock, and total calculation.
- Order tracking with status timeline, self-service cancellation (`PENDING` / `CONFIRMED`), and 7-day return requests (`DELIVERED`).

### Admin Panel (Admin Side)
- Protected `/admin` interface with distinct dark-slate sidebar layout.
- Dashboard with order status counts, revenue ledger metrics (Today, Yesterday, This Week, Last Week, Total), low-stock alerts, and recent orders.
- Order management with status tabs (defaulting to `PENDING`), search, and state-machine-enforced status transitions.
- Product CRUD (create, edit, soft/hard delete) with automatic storefront revalidation.
- User directory and review moderation.

---

## Tech Stack

- **Framework:** Next.js (App Router), TypeScript, Tailwind CSS
- **Database:** MongoDB with Mongoose
- **Authentication:** Auth.js (`next-auth` v5) — Credentials + Google
- **Client State:** Zustand (`persist` middleware)
- **Forms & Validation:** React Hook Form, Zod, Server Actions, Route Handlers

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your values:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/nextjs-ecommerce
AUTH_SECRET=replace-with-a-random-secret
AUTH_GOOGLE_ID=your-google-client-id
AUTH_GOOGLE_SECRET=your-google-client-secret
```

### 3. Seed the Database
```bash
npm run seed
```
This imports products from `data/product.json` and creates two test accounts:
- **Admin:** `admin@shopnext.com` / `Admin@123`
- **Customer:** `user@shopnext.com` / `User@123`

### 4. Run Development Server
```bash
npm run dev
```

---

## Order Status Transition Table

| From               | To                 | Allowed Role   | Notes |
| ------------------ | ------------------ | -------------- | ----- |
| `PENDING`          | `CONFIRMED`        | Admin          | |
| `PENDING`          | `REJECTED`         | Admin          | Reason required, stock restored |
| `PENDING`          | `CANCELLED`        | User / Admin   | Reason required, stock restored |
| `CONFIRMED`        | `SHIPPED`          | Admin          | |
| `CONFIRMED`        | `REJECTED`         | Admin          | Reason required, stock restored |
| `CONFIRMED`        | `CANCELLED`        | User / Admin   | Reason required, stock restored |
| `SHIPPED`          | `DELIVERED`        | Admin          | Sets `deliveredAt`, records `SALE` |
| `DELIVERED`        | `RETURN_REQUESTED` | User           | Within 7 days of delivery, reason required |
| `RETURN_REQUESTED` | `RETURNED`         | Admin          | Restores stock, records `REFUND` |
| `RETURN_REQUESTED` | `RETURN_REJECTED`  | Admin          | Reason required |

Terminal statuses: `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Ledger Rules

- Revenue is recorded in the `RevenueEntry` collection rather than inferred from order status:
  - Order transitions to `DELIVERED` → creates a `SALE` entry with `+order.total`.
  - Order transitions to `RETURNED` → creates a `REFUND` entry with `-order.total`.
- Dashboard metrics aggregate entries by `createdAt`:
  - **Today:** 00:00 today → now
  - **Yesterday:** 00:00 yesterday → 00:00 today
  - **This Week:** Monday 00:00 → now
  - **Last Week:** Previous Monday 00:00 → this Monday 00:00

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist:** Cart and wishlist need to be accessible across navbar badges, product cards, product detail pages, and `/cart` without wrapping the app in custom React Context providers. Zustand's `persist` middleware stores guest carts in `localStorage` across refreshes.
- **Cart Sync on Login:** When a user logs in, `CartSyncManager` pushes local `localStorage` items to the server (`syncCartOnLoginAction`), which merges them with the user's MongoDB cart (summing quantities, capping at stock, and dropping inactive products) and updates the Zustand store. While authenticated, the database cart is the source of truth; on logout, the local store is cleared.
- **Local UI State:** Form inputs, variant/quantity selection, and confirmation modals remain local component state (`useState` / React Hook Form).
- **Server Data:** Product catalog, orders, reviews, and admin statistics are fetched on the server in Server Components and Route Handlers, never duplicated as source-of-truth in Zustand.
