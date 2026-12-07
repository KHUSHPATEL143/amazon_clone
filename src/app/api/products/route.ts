import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-response";
import { createProduct, listProducts } from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/product";
import { formatZodErrors } from "@/lib/validations/helpers";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const result = await listProducts({
      search: searchParams.get("search") || undefined,
      category: searchParams.get("category") || undefined,
      subCategory: searchParams.get("subCategory") || undefined,
      brand: searchParams.get("brand") || undefined,
      sort: searchParams.get("sort") || undefined,
      page: Number(searchParams.get("page")) || 1,
      limit: Number(searchParams.get("limit")) || 12,
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const validated = productSchema.safeParse(parsedBody.data);
    if (!validated.success) {
      return NextResponse.json(
        { error: "Validation failed", fieldErrors: formatZodErrors(validated.error) },
        { status: 400 }
      );
    }

    const { imagesText, variantsText, ...rest } = validated.data;
    const images = imagesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const variants = (variantsText || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const product = await createProduct({ ...rest, images, variants });
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/admin/products");

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
