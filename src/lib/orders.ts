import { supabase } from "@/lib/supabaseClient";

export type OrderItem = {
  menu_id?: string;
  name: string;
  quantity: number;
  price: number;
  customization?: string | null;
  promo_free_units?: number;
};

export type PlaceOrderResult = {
  id: string;
  promoApplied: boolean;
  discount: number;
  total: number;
  remaining: number;
};

export type OrderStatus = "new" | "preparing" | "ready" | "done";

export type HouseOrder = {
  id: string;
  created_at: string;
  customer_name: string;
  phone: string;
  order_type: "delivery" | "pickup";
  address: string | null;
  items: OrderItem[];
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: OrderStatus;
};

export const orderStatuses: OrderStatus[] = ["new", "preparing", "ready", "done"];

const NOTE_SPLIT = "\n---\n";

export type OrderNote = {
  summary: string;
  email: string;
  message: string;
  paymentConfirmed: boolean;
};

export function packOrderAddress(summary: string, note: { email: string; message: string; paymentConfirmed: boolean }) {
  return `${summary}${NOTE_SPLIT}${JSON.stringify({
    email: note.email,
    message: note.message,
    paymentConfirmed: note.paymentConfirmed,
  })}`;
}

export function readOrderAddress(address: string | null): OrderNote {
  const raw = address || "";
  const splitAt = raw.indexOf(NOTE_SPLIT);
  const summary = (splitAt === -1 ? raw : raw.slice(0, splitAt)).trim();
  const extra = splitAt === -1 ? "" : raw.slice(splitAt + NOTE_SPLIT.length);
  let email = "";
  let message = "";
  let paymentConfirmed = false;
  if (extra) {
    try {
      const parsed = JSON.parse(extra) as { email?: unknown; message?: unknown; paymentConfirmed?: unknown };
      email = typeof parsed.email === "string" ? parsed.email : "";
      message = typeof parsed.message === "string" ? parsed.message : "";
      paymentConfirmed = parsed.paymentConfirmed === true;
    } catch {
      email = "";
    }
  }
  return { summary, email, message, paymentConfirmed };
}

async function sendOrderEmail(payload: { to: string; name: string; message: string; subject?: string; heading?: string }) {
  const response = await fetch("/api/send-order-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await response.json().catch(() => ({} as { status?: string; message?: string }));
  if (!response.ok || body.status === "skipped" || body.status === "error") {
    throw new Error(body.message || "The email could not be sent.");
  }
}

export async function confirmOrderPayment(order: HouseOrder) {
  if (!supabase) throw new Error("The database is not connected yet.");
  const note = readOrderAddress(order.address);
  if (!note.email || !note.message) throw new Error("This order has no email for the confirmation.");
  await sendOrderEmail({
    to: note.email,
    name: order.customer_name,
    message: note.message,
    subject: "Your order is confirmed",
    heading: "You're all set.",
  });
  const address = packOrderAddress(note.summary, { email: note.email, message: note.message, paymentConfirmed: true });
  const { error } = await supabase.from("orders").update({ address }).eq("id", order.id);
  if (error) throw error;
  return address;
}

export async function sendOrderPlaced(details: { name: string; email: string; message: string }) {
  await sendOrderEmail({
    to: details.email,
    name: details.name,
    message: details.message,
    subject: "We've got your order",
    heading: "Your order is with us.",
  });
}

export async function fetchFirstFivePromoStatus() {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("first_five_promo_status");
  if (error) throw error;
  const row = data as { enabled?: boolean; claimed?: number; remaining?: number; max?: number };
  return {
    enabled: row.enabled === true,
    claimed: Number(row.claimed ?? 0),
    remaining: Number(row.remaining ?? 0),
    max: Number(row.max ?? 5),
  };
}

export async function setFirstFivePromo(enabled: boolean, reset: boolean) {
  if (!supabase) throw new Error("The database is not connected yet.");
  const { data, error } = await supabase.rpc("set_first_five_promo", {
    p_enabled: enabled,
    p_reset: reset,
  });
  if (error) throw error;
  const row = data as { enabled?: boolean; claimed?: number; remaining?: number; max?: number };
  return {
    enabled: row.enabled === true,
    claimed: Number(row.claimed ?? 0),
    remaining: Number(row.remaining ?? 0),
    max: Number(row.max ?? 5),
  };
}

export async function placeOrder(order: Omit<HouseOrder, "created_at" | "status"> & { id?: string }) {
  if (!supabase) throw new Error("The database is not connected yet.");
  const id = order.id || crypto.randomUUID();
  const items = order.items.map((item) => ({
    menu_id: item.menu_id ?? null,
    name: item.name,
    quantity: item.quantity,
    price: item.price,
    customization: item.customization ?? null,
  }));

  const { data, error } = await supabase.rpc("place_site_order", {
    p_id: id,
    p_customer_name: order.customer_name,
    p_phone: order.phone,
    p_order_type: order.order_type,
    p_address: order.address,
    p_items: items,
    p_subtotal: order.subtotal,
    p_delivery_fee: order.delivery_fee,
  });

  if (error) {
    const missingRpc =
      error.message?.includes("place_site_order") ||
      error.message?.includes("first_five") ||
      error.code === "PGRST202";
    if (missingRpc) {
      throw new Error(
        "Ordering needs the latest Supabase setup. Run supabase/first-five-combo-promo.sql in the SQL editor, then try again.",
      );
    }
    throw error;
  }

  const row = data as {
    id?: string;
    promo_applied?: boolean;
    discount?: number;
    total?: number;
    remaining?: number;
  };

  return {
    id: (row.id as string) || id,
    promoApplied: row.promo_applied === true,
    discount: Number(row.discount ?? 0),
    total: Number(row.total ?? order.total),
    remaining: Number(row.remaining ?? 0),
  } satisfies PlaceOrderResult;
}

export async function listOrders() {
  if (!supabase) throw new Error("The database is not connected yet.");
  const { data, error } = await supabase
    .from("orders")
    .select("id, created_at, customer_name, phone, order_type, address, items, subtotal, delivery_fee, total, status")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as HouseOrder[];
}

export async function sendPreparingNotice(order: HouseOrder) {
  const note = readOrderAddress(order.address);
  if (!note.email) throw new Error("This order has no email, so the preparing message was not sent.");
  const items = order.items.map((item) => `${item.quantity}× ${item.name}`).join(", ");
  const message = [
    "Your order is on the grill now. We'll write the moment it is ready.",
    "Come by yourself, or send a rider to collect it. Either way, it will be hot.",
    "",
    `Order ${order.id.slice(0, 8).toUpperCase()}`,
    items,
  ].join("\n");
  await sendOrderEmail({
    to: note.email,
    name: order.customer_name,
    message,
    subject: "It's on the grill",
    heading: "We're cooking for you.",
  });
}

export async function sendReadyNotice(order: HouseOrder) {
  const note = readOrderAddress(order.address);
  if (!note.email) throw new Error("This order has no email, so the ready message was not sent.");
  const items = order.items.map((item) => `${item.quantity}× ${item.name}`).join(", ");
  const message = [
    "It's ready, and still hot. Come and get it, or send a rider our way. We'll have it waiting.",
    "",
    "Sip & Bite, Achimota",
    "053 785 8896",
    "025 633 1397",
    "https://maps.google.com/?q=Achimota,Accra,Ghana",
    "",
    `Order ${order.id.slice(0, 8).toUpperCase()}`,
    items,
  ].join("\n");
  await sendOrderEmail({
    to: note.email,
    name: order.customer_name,
    message,
    subject: "Your order is ready",
    heading: "It's ready, and still hot.",
  });
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  if (!supabase) throw new Error("The database is not connected yet.");
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function deleteOrder(id: string) {
  if (!supabase) throw new Error("The database is not connected yet.");
  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) throw error;
}

/** Remove every order (kitchen admin). Requires admins can delete orders RLS policy. */
export async function deleteAllOrders() {
  if (!supabase) throw new Error("The database is not connected yet.");
  const { error } = await supabase.from("orders").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  if (error) throw error;
}
