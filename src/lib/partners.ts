export type PartnerReceiptPayload = {
  email: string;
  name: string;
  amount: number;
  contributionTotal?: number;
  paidOn?: string;
  paymentMethod?: string;
  purpose?: string;
};

export async function sendPartnerReceipt(payload: PartnerReceiptPayload, accessToken?: string | null) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const response = await fetch("/api/send-partner-receipt-email", {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || data?.error || "Could not send the partner receipt.");
  }
  if (data?.status === "skipped") {
    throw new Error("Email is not configured on the server yet.");
  }
  return data;
}