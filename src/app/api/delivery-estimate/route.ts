import { indianPincodePattern } from "@/lib/shipping/delivery-estimate";
import { getDeliveryEstimate } from "@/lib/shipping/shiprocket";

export async function GET(request: Request) {
  const pincode = new URL(request.url).searchParams.get("pincode")?.trim() ?? "";
  if (!indianPincodePattern.test(pincode)) {
    return Response.json({ message: "Enter a valid six-digit Indian pincode." }, { status: 400 });
  }

  try {
    return Response.json(await getDeliveryEstimate(pincode));
  } catch (error) {
    console.error("Shiprocket delivery estimate failed:", error instanceof Error ? error.message : "Unknown error");
    return Response.json({ status: "unavailable" }, { status: 503 });
  }
}
