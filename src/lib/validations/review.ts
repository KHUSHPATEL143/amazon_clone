import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Select a rating between 1 and 5").max(5),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters")
    .max(1000, "Review comment is too long"),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(500, "Note is too long").optional().default(""),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
