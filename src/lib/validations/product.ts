import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  stock: z.coerce.number().int("Stock must be a whole number").min(0, "Stock cannot be negative"),
  category: z.string().trim().min(2, "Category is required").toLowerCase(),
  subCategory: z.string().trim().min(2, "Subcategory is required").toLowerCase(),
  brand: z.string().trim().min(1, "Brand is required"),
  imagesText: z.string().trim().min(1, "Provide at least one image URL"),
  variantsText: z.string().trim().optional(),
  isActive: z.boolean().optional().default(true),
});

export type ProductFormValues = z.infer<typeof productSchema>;
