import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import { RevenueEntry } from "@/models/RevenueEntry";
import { getDashboardDateRanges } from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";

async function sumRevenueBetween(start: Date, end: Date): Promise<number> {
  const result = await RevenueEntry.aggregate([
    { $match: { createdAt: { $gte: start, $lt: end } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return Number(result[0]?.total ?? 0);
}

export async function getAdminDashboardStats() {
  await connectToDatabase();

  const ranges = getDashboardDateRanges();

  const [
    orderCountsAgg,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    totalRevenueAgg,
    totalProducts,
    totalCustomers,
    lowStockDocs,
    recentOrderDocs,
  ] = await Promise.all([
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    sumRevenueBetween(ranges.today.start, ranges.today.end),
    sumRevenueBetween(ranges.yesterday.start, ranges.yesterday.end),
    sumRevenueBetween(ranges.thisWeek.start, ranges.thisWeek.end),
    sumRevenueBetween(ranges.lastWeek.start, ranges.lastWeek.end),
    RevenueEntry.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(6)
      .lean(),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const countsByStatus: Record<string, number> = {};
  let totalOrders = 0;
  for (const row of orderCountsAgg) {
    countsByStatus[row._id] = row.count;
    totalOrders += row.count;
  }

  return {
    orders: {
      total: totalOrders,
      pending: countsByStatus.PENDING ?? 0,
      inProgress: (countsByStatus.CONFIRMED ?? 0) + (countsByStatus.SHIPPED ?? 0),
      delivered: countsByStatus.DELIVERED ?? 0,
      cancelledOrRejected: (countsByStatus.CANCELLED ?? 0) + (countsByStatus.REJECTED ?? 0),
      returnRequested: countsByStatus.RETURN_REQUESTED ?? 0,
    },
    revenue: {
      today: todayRevenue,
      yesterday: yesterdayRevenue,
      thisWeek: thisWeekRevenue,
      lastWeek: lastWeekRevenue,
      total: Number(totalRevenueAgg[0]?.total ?? 0),
    },
    counts: {
      totalProducts,
      totalCustomers,
    },
    lowStockProducts: lowStockDocs.map((p) => serializeProduct(p)),
    recentOrders: recentOrderDocs.map((o) => serializeOrder(o as unknown as Record<string, unknown>)),
  };
}
