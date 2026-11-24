export const indianPincodePattern = /^[1-9]\d{5}$/;

export type DeliveryEstimate =
  | { status: "estimated"; days: number }
  | { status: "unserviceable" }
  | { status: "unavailable" };
