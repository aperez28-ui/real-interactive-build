import { apiGet, apiPost } from "./api";

export async function verifyPurchase(receipt: string) {
  return apiPost<{ status: string; plan: string }>("/subscription/verify", { receipt });
}

export async function getEntitlements() {
  return apiGet<{ premium: boolean; features: string[] }>("/subscription/entitlements");
}
