import { NextResponse } from "next/server";
import { deleteProductBySlug } from "@/lib/productHelper";
import { revalidateProductCatalogPaths } from "@/lib/revalidateProductPaths";
import { getOrderAdmin } from "@/lib/auth/admin";

export const POST = async (req: Request) => {
  if (!await getOrderAdmin()) return NextResponse.json({ success: false, msg: "Admin sign-in is required." }, { status: 403 });
  const body = await req.json().catch(() => null);
  if (typeof body?.slug !== "string" || !body.slug.trim()) {
    return NextResponse.json({ success: false, msg: "Product slug is required" }, { status: 400 });
  }
  if (body.confirmed !== true) {
    return NextResponse.json({ success: false, msg: "Confirm product deletion before proceeding." }, { status: 400 });
  }
  try {
    const deletedProduct = await deleteProductBySlug(body.slug.trim(), true);
    await revalidateProductCatalogPaths(deletedProduct);

    return NextResponse.json({
      success: true,
      msg: "Product deleted successfully",
    });
  } catch (error) {
    const missing = error instanceof Error && error.message === "Product not found";
    return NextResponse.json({ success: false, msg: missing ? "Product not found" : "Could not delete product. Please try again." }, { status: missing ? 404 : 500 });
  }
};
