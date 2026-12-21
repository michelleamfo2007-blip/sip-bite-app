import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  HouseOrder,
  OrderStatus,
  confirmOrderPayment,
  deleteAllOrders,
  deleteOrder,
  listOrders,
  orderStatuses,
  readOrderAddress,
  sendPreparingNotice,
  sendReadyNotice,
  updateOrderStatus,
} from "@/lib/orders";
import { isKitchenAdmin } from "@/lib/roles";
import {
  DashboardGate,
  DashboardPanel,
  DashboardShell,
  DashButton,
  StatCard,
} from "@/components/admin/DashboardShell";
import {
  Bike,
  CheckCircle2,
  Clock3,
  Flame,
  Inbox,
  MapPin,
  Phone,
  RefreshCw,
  Store,
  Trash2,
} from "lucide-react";

const statusLabel: Record<OrderStatus, string> = {
  new: "New",
  preparing: "On the grill",
  ready: "Ready",
  done: "Done",
};

const statusAccent: Record<OrderStatus, string> = {
  new: "border-l-brand-yellow bg-brand-yellow/5",
  preparing: "border-l-orange-400 bg-orange-50/80",
  ready: "border-l-emerald-500 bg-emerald-50/80",
  done: "border-l-brand-dark/20 bg-brand-cream/40",
};

const statusBadge: Record<OrderStatus, string> = {
  new: "bg-brand-yellow/15 text-brand-dark ring-brand-yellow/25",
  preparing: "bg-orange-100 text-orange-950 ring-orange-200",
  ready: "bg-emerald-100 text-emerald-950 ring-emerald-200",
  done: "bg-brand-dark/5 text-brand-dark/55 ring-brand-dark/10",
};

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function Admin() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<HouseOrder[]>([]);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [clearingAll, setClearingAll] = useState(false);

  const load = async () => {
    if (!supabase || !user || !isKitchenAdmin(user.role)) return;
    try {
      setLoading(true);
      setError("");
      const orderRows = await listOrders();
      setOrders(orderRows);
    } catch (err: any) {
      setError(err?.message || "Could not load the dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  const counts = useMemo(() => {
    const tally: Record<OrderStatus | "all", number> = {
      all: orders.length,
      new: 0,
      preparing: 0,
      ready: 0,
      done: 0,
    };
    for (const order of orders) tally[order.status] += 1;
    return tally;
  }, [orders]);

  const confirmPayment = async (order: HouseOrder) => {
    setConfirmingId(order.id);
    setError("");
    try {
      const address = await confirmOrderPayment(order);
      setOrders((current) => current.map((row) => (row.id === order.id ? { ...row, address } : row)));
    } catch (err: any) {
      setError(err?.message || "The confirmation could not be sent.");
    } finally {
      setConfirmingId("");
    }
  };

  const removeOrder = async (id: string) => {
    if (!window.confirm("Delete this order permanently?")) return;
    setDeletingId(id);
    setError("");
    try {
      await deleteOrder(id);
      setOrders((current) => current.filter((row) => row.id !== id));
    } catch (err: any) {
      setError(err?.message || "Could not delete that order.");
    } finally {
      setDeletingId("");
    }
  };

  const clearAllOrders = async () => {
    if (orders.length === 0) return;
    if (!window.confirm(`Delete all ${orders.length} orders? This cannot be undone.`)) return;
    setClearingAll(true);
    setError("");
    try {
      await deleteAllOrders();
      setOrders([]);
    } catch (err: any) {
      setError(
        err?.message ||
          "Could not clear orders. Run supabase/orders-delete-policy.sql in Supabase, then try again.",
      );
    } finally {
      setClearingAll(false);
    }
  };

  const setStatus = async (id: string, status: OrderStatus) => {
    const order = orders.find((row) => row.id === id);
    if (!order || order.status === status) return;
    const previous = orders;
    setError("");
    setOrders((current) => current.map((row) => (row.id === id ? { ...row, status } : row)));
    try {
      if (status === "preparing") await sendPreparingNotice(order);
      if (status === "ready") await sendReadyNotice(order);
      await updateOrderStatus(id, status);
    } catch (err: any) {
      setOrders(previous);
      setError(err?.message || "Could not update that order.");
    }
  };

  if (!supabase) {
    return (
      <DashboardGate
        kicker="Kitchen"
        title="Connect the database"
        description="Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then run supabase/orders.sql in Supabase."
      />
    );
  }

  if (!user) {
    return (
      <DashboardGate
        kicker="Kitchen"
        title="Sign in to run the pass"
        description="Use an account with kitchen admin access."
      >
        <Button className="w-full rounded-full bg-brand-dark text-brand-cream" render={<Link to="/">Back home</Link>} />
      </DashboardGate>
    );
  }

  if (!isKitchenAdmin(user.role)) {
    return (
      <DashboardGate
        kicker="Kitchen"
        title="No access yet"
        description="Ask the owner to set your role to kitchen admin from the super admin dashboard."
      />
    );
  }

  const visible = filter === "all" ? orders : orders.filter((order) => order.status === filter);

  return (
    <DashboardShell
      kicker="Kitchen · Achimota"
      title="Live orders"
      subtitle={
        counts.new > 0
          ? `${counts.new} new ${counts.new === 1 ? "ticket" : "tickets"} waiting on the grill.`
          : "You're caught up. New checkouts land here instantly."
      }
      actions={
        <>
          <DashButton onClick={() => load()} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </DashButton>
          {orders.length > 0 && (
            <DashButton onClick={clearAllOrders} disabled={clearingAll} variant="secondary">
              <Trash2 className="h-3.5 w-3.5" />
              {clearingAll ? "Clearing…" : "Clear all"}
            </DashButton>
          )}
          <DashButton to="/" variant="secondary">
            Site
          </DashButton>
        </>
      }
      stats={
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <StatCard label="All" value={counts.all} active={filter === "all"} onClick={() => setFilter("all")} />
          <StatCard
            label="New"
            value={counts.new}
            hint={counts.new ? "Needs attention" : undefined}
            active={filter === "new"}
            onClick={() => setFilter("new")}
          />
          <StatCard
            label="Grill"
            value={counts.preparing}
            active={filter === "preparing"}
            onClick={() => setFilter("preparing")}
          />
          <StatCard label="Ready" value={counts.ready} active={filter === "ready"} onClick={() => setFilter("ready")} />
          <StatCard label="Done" value={counts.done} active={filter === "done"} onClick={() => setFilter("done")} />
        </div>
      }
    >
      <DashboardPanel className="-mt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-dark/45">
            {filter === "all" ? "Every order" : statusLabel[filter]}
          </p>
          <p className="text-sm text-brand-dark/50">{visible.length} shown</p>
        </div>

        {error && (
          <p className="mt-4 rounded-2xl bg-brand-red/10 px-4 py-3 text-sm font-medium text-brand-red">{error}</p>
        )}

        <div className="mt-6 space-y-4">
          {loading && (
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-40 animate-pulse rounded-2xl bg-brand-dark/5" />
              ))}
            </div>
          )}

          {!loading && visible.length === 0 && (
            <div className="rounded-2xl border border-dashed border-brand-dark/15 bg-brand-cream/50 px-6 py-14 text-center">
              <Inbox className="mx-auto h-10 w-10 text-brand-dark/25" />
              <p className="mt-4 font-display text-3xl text-brand-dark">Nothing in this queue</p>
              <p className="mt-2 text-sm text-brand-dark/55">Orders from checkout and WhatsApp will show up here.</p>
            </div>
          )}

          {!loading &&
            visible.map((order) => {
              const note = readOrderAddress(order.address);
              const isDelivery = order.order_type === "delivery";
              return (
                <article
                  key={order.id}
                  className={`overflow-hidden rounded-2xl border border-black/5 border-l-4 shadow-sm ${statusAccent[order.status]}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 bg-white/80 p-5 md:p-6">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ring-1 ${statusBadge[order.status]}`}
                        >
                          {order.status === "new" && <Inbox className="h-3 w-3" />}
                          {order.status === "preparing" && <Flame className="h-3 w-3" />}
                          {order.status === "ready" && <CheckCircle2 className="h-3 w-3" />}
                          {order.status === "done" && <Clock3 className="h-3 w-3" />}
                          {statusLabel[order.status]}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-dark/5 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-brand-dark/60">
                          {isDelivery ? <Bike className="h-3 w-3" /> : <Store className="h-3 w-3" />}
                          {isDelivery ? "Delivery" : "Pickup"}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-brand-dark/40">
                          {order.id.slice(0, 8)}
                        </span>
                      </div>
                      <h2 className="mt-3 font-display text-3xl font-medium text-brand-dark">{order.customer_name}</h2>
                      <p className="mt-1 text-xs text-brand-dark/45">{formatWhen(order.created_at)}</p>
                      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-brand-dark/70">
                        <a
                          href={`tel:${order.phone}`}
                          className="inline-flex items-center gap-1.5 font-medium text-brand-dark hover:text-brand-red"
                        >
                          <Phone className="h-4 w-4 text-brand-yellow" />
                          {order.phone}
                        </a>
                        {note.email && <span className="text-brand-dark/50">{note.email}</span>}
                        {(note.summary || isDelivery) && (
                          <span className="inline-flex items-center gap-1.5 text-brand-dark/55">
                            <MapPin className="h-4 w-4" />
                            {note.summary || "Delivery address on file"}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-dark/40">Total</p>
                      <p className="font-display text-4xl font-medium text-brand-red">GH₵{order.total}</p>
                      {order.subtotal > order.total && (
                        <p className="mt-1 text-xs font-medium text-brand-dark/45 line-through">GH₵{order.subtotal}</p>
                      )}
                    </div>
                  </div>

                  <ul className="divide-y divide-black/5 border-t border-black/5 bg-white px-5 md:px-6">
                    {order.items.map((item, index) => {
                      const freeUnits = item.promo_free_units ?? 0;
                      const paidUnits = Math.max(0, item.quantity - freeUnits);
                      const lineTotal = item.price * paidUnits;
                      return (
                        <li key={`${item.name}-${index}`} className="flex justify-between gap-4 py-3 text-sm">
                          <span className="text-brand-dark">
                            <span className="font-semibold">{item.quantity}×</span> {item.name}
                            {item.customization ? (
                              <span className="text-brand-dark/45"> · {item.customization}</span>
                            ) : null}
                            {freeUnits > 0 ? (
                              <span className="ml-2 rounded-full bg-brand-yellow/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-dark">
                                {freeUnits} free (first 5)
                              </span>
                            ) : null}
                          </span>
                          <span className="shrink-0 font-medium text-brand-dark/70">GH₵{lineTotal}</span>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="flex flex-col gap-4 border-t border-black/5 bg-brand-cream/30 px-5 py-4 md:flex-row md:items-center md:justify-between md:px-6">
                    <div>
                      {note.paymentConfirmed ? (
                        <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-800">
                          <CheckCircle2 className="h-4 w-4" />
                          Payment confirmed · email sent
                        </p>
                      ) : note.email && note.message ? (
                        <button
                          type="button"
                          disabled={confirmingId === order.id}
                          onClick={() => confirmPayment(order)}
                          className="inline-flex items-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-brand-red/90 disabled:opacity-60"
                        >
                          {confirmingId === order.id ? "Sending…" : "Confirm payment"}
                        </button>
                      ) : (
                        <p className="text-sm text-brand-dark/45">No email on file for payment confirmation.</p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {orderStatuses.map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setStatus(order.id, status)}
                          className={`rounded-full px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
                            order.status === status
                              ? "bg-brand-dark text-brand-cream shadow-md"
                              : "bg-white text-brand-dark/55 ring-1 ring-black/8 hover:text-brand-dark"
                          }`}
                        >
                          {statusLabel[status]}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={deletingId === order.id}
                        onClick={() => removeOrder(order.id)}
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-dark/45 ring-1 ring-black/8 transition hover:bg-brand-red/10 hover:text-brand-red disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {deletingId === order.id ? "…" : "Delete"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
        </div>
      </DashboardPanel>
    </DashboardShell>
  );
}