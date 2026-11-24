import "server-only";

import { indianPincodePattern, type DeliveryEstimate } from "./delivery-estimate";

const api = "https://apiv2.shiprocket.in/v1/external";
const estimateTtl = 15 * 60_000;
const tokenTtl = 24 * 60 * 60_000;
const cachedEstimates = new Map<string, { result: DeliveryEstimate; expiresAt: number }>();
const pendingEstimates = new Map<string, Promise<DeliveryEstimate>>();

let authToken: { value: string; expiresAt: number } | undefined;
let pendingLogin: Promise<string> | undefined;

async function authenticate() {
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) throw new Error("Shiprocket credentials are missing");

  const response = await fetch(`${api}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(4_000),
  });
  if (!response.ok) throw new Error(`Shiprocket authentication HTTP ${response.status}`);

  const { token } = await response.json().catch(() => {
    throw new Error("Invalid Shiprocket authentication response");
  });
  if (typeof token !== "string" || !token) throw new Error("Shiprocket returned no token");
  authToken = { value: token, expiresAt: Date.now() + tokenTtl };
  return token;
}

function getToken() {
  if (authToken && authToken.expiresAt > Date.now()) return Promise.resolve(authToken.value);
  pendingLogin ??= authenticate().finally(() => { pendingLogin = undefined; });
  return pendingLogin;
}

function courierRequest(query: URLSearchParams, token: string) {
  return fetch(`${api}/courier/serviceability/?${query}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(4_000),
  });
}

type Courier = {
  blocked?: number | string | boolean;
  courier_company_id?: number | string;
  estimated_delivery_days?: number | string;
  etd_hours?: number | string;
};

function transitDays(courier: Courier) {
  const days = Number(courier.estimated_delivery_days);
  if (Number.isInteger(days) && days > 0) return days;

  const hours = Number(courier.etd_hours);
  if (Number.isFinite(hours) && hours > 0) return Math.ceil(hours / 24);
}

async function fetchEstimate(query: URLSearchParams): Promise<DeliveryEstimate> {
  const token = await getToken();
  let response = await courierRequest(query, token);
  if (response.status === 401) {
    await response.body?.cancel();
    if (authToken?.value === token) authToken = undefined;
    response = await courierRequest(query, await getToken());
  }

  if (!response.ok && response.status !== 404) {
    throw new Error(`Shiprocket serviceability HTTP ${response.status}`);
  }

  const { data, status }: {
    status?: number | string;
    data?: {
      available_courier_companies?: Courier[];
      recommended_courier_company_id?: number | string;
    };
  } = await response.json();
  if (Number(status) === 404) return { status: "unserviceable" };
  if (!response.ok || !Array.isArray(data?.available_courier_companies)) {
    throw new Error("Unexpected Shiprocket serviceability response");
  }

  const couriers = data.available_courier_companies.filter(courier => Number(courier.blocked ?? 0) === 0);
  if (!couriers.length) return { status: "unserviceable" };

  const recommendedId = data.recommended_courier_company_id;
  const recommended = couriers.find(courier => recommendedId != null && String(courier.courier_company_id) === String(recommendedId));
  const days = (recommended && transitDays(recommended)) ?? couriers.map(transitDays).find(days => days !== undefined);
  return days === undefined ? { status: "unavailable" } : { status: "estimated", days };
}

export async function getDeliveryEstimate(pincode: string): Promise<DeliveryEstimate> {
  const pickup = process.env.SHIPROCKET_PICKUP_PINCODE?.trim() ?? "";
  const weight = Number(process.env.SHIPROCKET_ESTIMATE_WEIGHT_KG || "0.5");
  if (!indianPincodePattern.test(pickup) || !Number.isFinite(weight) || weight <= 0) {
    throw new Error("Invalid Shiprocket pickup pincode or estimate weight");
  }

  const query = new URLSearchParams({
    pickup_postcode: pickup,
    delivery_postcode: pincode,
    cod: "0",
    weight: String(weight),
  });
  const key = query.toString();
  const cached = cachedEstimates.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.result;
  if (cached) cachedEstimates.delete(key);
  const pending = pendingEstimates.get(key);
  if (pending) return pending;
  if (pendingEstimates.size >= 16) return { status: "unavailable" };

  const request = fetchEstimate(query).then(result => {
    if (result.status !== "unavailable") {
      if (cachedEstimates.size >= 500) {
        const oldest = cachedEstimates.keys().next().value;
        if (oldest !== undefined) cachedEstimates.delete(oldest);
      }
      cachedEstimates.set(key, { result, expiresAt: Date.now() + estimateTtl });
    }
    return result;
  }).finally(() => pendingEstimates.delete(key));
  pendingEstimates.set(key, request);
  return request;
}
