import { NextResponse } from "next/server";

// Older open admin tabs must not restore products after the archive flow is removed.
export async function POST() {
  return NextResponse.json({ success: false, msg: "Product unarchiving is no longer supported. Use Delete product in the product editor." }, { status: 410 });
}
