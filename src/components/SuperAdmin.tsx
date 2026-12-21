import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import {
  DEFAULT_PROGRAM_MESSAGE,
  DEFAULT_PROGRAM_SUBJECT,
  sendPartnerProgramEmail,
  sendPartnerReceipt,
} from "@/lib/partners";
import { fetchFirstFivePromoStatus, setFirstFivePromo } from "@/lib/orders";
import type { FirstFivePromoStatus } from "@/lib/promo";
import { isSuperAdmin, ProfileRole, roleLabels } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DashboardGate,
  DashboardPanel,
  DashboardShell,
  DashButton,
  StatCard,
} from "@/components/admin/DashboardShell";
import { Gift, Mail, Send, Shield, Users } from "lucide-react";

interface Profile {
  id: string;
  name: string | null;
  email: string;
  role?: string | null;
  created_at?: string | null;
}

export default function SuperAdmin() {
  const { user, profileLoaded } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [roleSavingId, setRoleSavingId] = useState("");

  const [partnerName, setPartnerName] = useState("");
  const [partnerEmail, setPartnerEmail] = useState("");
  const [partnerAmount, setPartnerAmount] = useState("2200");
  const [partnerTotal, setPartnerTotal] = useState("2200");
  const [partnerPaidOn, setPartnerPaidOn] = useState("");
  const [partnerMethod, setPartnerMethod] = useState("");
  const [partnerSending, setPartnerSending] = useState(false);
  const [partnerSuccess, setPartnerSuccess] = useState("");

  const [programName, setProgramName] = useState("");
  const [programEmail, setProgramEmail] = useState("");
  const [programSubject, setProgramSubject] = useState(DEFAULT_PROGRAM_SUBJECT);
  const [programMessage, setProgramMessage] = useState(DEFAULT_PROGRAM_MESSAGE);
  const [programSending, setProgramSending] = useState(false);
  const [programSuccess, setProgramSuccess] = useState("");

  const [promoStatus, setPromoStatus] = useState<FirstFivePromoStatus | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoSaving, setPromoSaving] = useState(false);
  const [promoResetOnStart, setPromoResetOnStart] = useState(true);

  const loadPromo = async () => {
    if (!supabase || !user || !isSuperAdmin(user.role)) return;
    try {
      setPromoLoading(true);
      const status = await fetchFirstFivePromoStatus();
      setPromoStatus(status);
    } catch {
      setPromoStatus(null);
    } finally {
      setPromoLoading(false);
    }
  };

  const load = async () => {
    if (!supabase || !user || !isSuperAdmin(user.role)) return;
    try {
      setLoading(true);
      setError("");
      const { data: teamRows, error: rpcError } = await supabase.rpc("list_team_profiles");
      if (!rpcError && teamRows) {
        setProfiles(teamRows);
        return;
      }

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("id, name, email, role, created_at")
        .order("created_at", { ascending: false });
      if (profileError) {
        throw new Error(
          profileError.message +
            " Run supabase/fix-super-admin-see-team.sql in the Supabase SQL editor, then refresh.",
        );
      }
      setProfiles(data || []);
    } catch (err: any) {
      setError(err?.message || "Could not load the team.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    loadPromo();
  }, [user]);

  const applyPromoToggle = async (enabled: boolean) => {
    if (!supabase) return;
    setPromoSaving(true);
    setError("");
    try {
      const reset = enabled && promoResetOnStart;
      const status = await setFirstFivePromo(enabled, reset);
      setPromoStatus(status);
    } catch (err: any) {
      const msg = err?.message || "";
      if (msg.includes("set_first_five_promo") || msg.includes("super_admin")) {
        setError("Run supabase/first-five-combo-promo.sql in Supabase, then try again.");
      } else {
        setError(msg || "Could not update the promo.");
      }
    } finally {
      setPromoSaving(false);
    }
  };

  const kitchenAdminCount = profiles.filter((p) => p.role === "admin").length;
  const superAdminCount = profiles.filter((p) => p.role === "super_admin").length;
  const totalAdmins = kitchenAdminCount + superAdminCount;
  const customerCount = profiles.filter((p) => !p.role || p.role === "customer").length;

  const sessionToken = async () => {
    if (!supabase) return null;
    await supabase.auth.refreshSession();
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  };

  const fillFromProfile = (profile: Profile) => {
    setPartnerName(profile.name || "");
    setPartnerEmail(profile.email || "");
    setProgramName(profile.name || "");
    setProgramEmail(profile.email || "");
  };

  const sendPartnerReceiptEmail = async () => {
    if (!supabase) return;
    setPartnerSending(true);
    setPartnerSuccess("");
    setError("");
    try {
      const amount = Number(partnerAmount);
      const contributionTotal = Number(partnerTotal);
      if (!partnerEmail.trim() || !partnerName.trim() || !Number.isFinite(amount) || amount <= 0) {
        throw new Error("Add the partner name, email, and amount.");
      }
      const token = await sessionToken();
      await sendPartnerReceipt(
        {
          email: partnerEmail.trim(),
          name: partnerName.trim(),
          amount,
          contributionTotal: Number.isFinite(contributionTotal) ? contributionTotal : 2200,
          paidOn: partnerPaidOn.trim() || undefined,
          paymentMethod: partnerMethod.trim() || undefined,
        },
        token,
      );
      setPartnerSuccess(`Receipt sent to ${partnerEmail.trim()}.`);
    } catch (err: any) {
      setError(err?.message || "Could not send the partner receipt.");
    } finally {
      setPartnerSending(false);
    }
  };

  const sendProgramEmail = async () => {
    if (!supabase) return;
    setProgramSending(true);
    setProgramSuccess("");
    setError("");
    try {
      if (!programEmail.trim() || !programName.trim() || !programMessage.trim()) {
        throw new Error("Add the partner name, email, and message.");
      }
      const token = await sessionToken();
      await sendPartnerProgramEmail(
        {
          email: programEmail.trim(),
          name: programName.trim(),
          subject: programSubject.trim(),
          message: programMessage.trim(),
        },
        token,
      );
      setProgramSuccess(`Program email sent to ${programEmail.trim()}.`);
    } catch (err: any) {
      setError(err?.message || "Could not send the program email.");
    } finally {
      setProgramSending(false);
    }
  };

  const saveRole = async (profile: Profile, nextRole: ProfileRole) => {
    if (!supabase || !user) return;
    if (profile.email === user.email && nextRole !== "super_admin") {
      setError("You cannot remove your own super admin access here.");
      return;
    }
    setRoleSavingId(profile.id);
    setError("");
    try {
      const { error: updateError } = await supabase.from("profiles").update({ role: nextRole }).eq("id", profile.id);
      if (updateError) throw updateError;
      setProfiles((current) => current.map((row) => (row.id === profile.id ? { ...row, role: nextRole } : row)));
    } catch (err: any) {
      setError(err?.message || "Could not update that role. Run supabase/super-admin.sql in Supabase if this is new.");
    } finally {
      setRoleSavingId("");
    }
  };

  if (!supabase) {
    return <DashboardGate title="Connect Supabase" description="Add your project URL and anon key to use super admin tools." />;
  }

  if (!profileLoaded) {
    return <DashboardGate title="One moment" description="Checking your access…" />;
  }

  if (!user) {
    return (
      <DashboardGate title="Sign in" description="Only the owner account can open this page. Sign in from the site menu, then come back here.">
        <Button className="w-full rounded-full bg-brand-dark text-brand-cream" render={<Link to="/">Back to the site</Link>} />
      </DashboardGate>
    );
  }

  if (!isSuperAdmin(user.role)) {
    return (
      <DashboardGate
        kicker="Owner"
        title="Super admin only"
        description={
          <>
            This page is only for turning on promos and partner tools — not the public menu. The homepage is at{" "}
            <Link to="/" className="font-medium text-brand-red underline">
              sipandbite.site
            </Link>
            . Your sign-in is fine; Supabase just needs <strong>super_admin</strong> on your profile once (kitchen staff use{" "}
            <Link to="/admin" className="font-medium text-brand-red underline">
              /admin
            </Link>
            ).
          </>
        }
      >
        <p className="rounded-2xl bg-brand-cream p-4 font-mono text-[11px] leading-relaxed text-brand-dark/60">
          Run supabase/get-my-profile.sql then supabase/grant-super-admin.sql in the Supabase SQL editor. Sign out and
          sign in again.
        </p>
        <Button className="mt-4 w-full rounded-full bg-brand-dark text-brand-cream" render={<Link to="/">Back to the site</Link>} />
      </DashboardGate>
    );
  }

  return (
    <DashboardShell
      kicker="Owner · Sip & Bite"
      title="Super admin"
      subtitle="Partner receipts and who gets kitchen access. Your team never sees this page unless they are super admin."
      actions={
        <>
          <DashButton to="/admin">Kitchen</DashButton>
          <DashButton to="/" variant="secondary">
            Site
          </DashButton>
        </>
      }
      stats={
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard
            label="Total admins"
            value={totalAdmins}
            hint={
              totalAdmins === 0
                ? "No kitchen or owner admins yet"
                : `${kitchenAdminCount} kitchen · ${superAdminCount} super`
            }
          />
          <StatCard label="Kitchen admins" value={kitchenAdminCount} hint="Can open /admin orders" />
          <StatCard label="Super admins" value={superAdminCount} hint="Owner dashboard" />
          <StatCard label="Customers" value={customerCount} hint={`${profiles.length} accounts total`} />
        </div>
      }
    >
      {error && (
        <div className="rounded-2xl bg-brand-red/10 px-4 py-3 text-sm font-medium text-brand-red ring-1 ring-brand-red/20">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardPanel
          title="Payment received"
          description="Separate thank-you when someone pays their GH₵2,200 partner share. Amount defaults to 2200 — add name and email per person."
          className="-mt-2"
        >
          {partnerSuccess && (
            <p className="mb-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
              <Mail className="h-4 w-4" />
              {partnerSuccess}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm sm:col-span-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-dark/45">Name</span>
              <Input className="mt-2 rounded-xl border-brand-dark/10 bg-brand-cream/40" placeholder="Partner name" value={partnerName} onChange={(e) => setPartnerName(e.target.value)} />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-dark/45">Email</span>
              <Input className="mt-2 rounded-xl border-brand-dark/10 bg-brand-cream/40" type="email" placeholder="partner@email.com" value={partnerEmail} onChange={(e) => setPartnerEmail(e.target.value)} />
            </label>
            <label className="block text-sm">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-dark/45">Received (GH₵)</span>
              <Input className="mt-2 rounded-xl border-brand-dark/10 bg-brand-cream/40" inputMode="decimal" value={partnerAmount} onChange={(e) => setPartnerAmount(e.target.value)} />
            </label>
            <label className="block text-sm">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-dark/45">Full share (GH₵)</span>
              <Input className="mt-2 rounded-xl border-brand-dark/10 bg-brand-cream/40" inputMode="decimal" value={partnerTotal} onChange={(e) => setPartnerTotal(e.target.value)} />
            </label>
            <label className="block text-sm">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-dark/45">Date</span>
              <Input className="mt-2 rounded-xl border-brand-dark/10 bg-brand-cream/40" placeholder="Optional" value={partnerPaidOn} onChange={(e) => setPartnerPaidOn(e.target.value)} />
            </label>
            <label className="block text-sm">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-dark/45">Paid via</span>
              <Input className="mt-2 rounded-xl border-brand-dark/10 bg-brand-cream/40" placeholder="MoMo, bank…" value={partnerMethod} onChange={(e) => setPartnerMethod(e.target.value)} />
            </label>
          </div>
          <button
            type="button"
            disabled={partnerSending}
            onClick={sendPartnerReceiptEmail}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-dark px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-cream transition hover:bg-brand-dark/90 disabled:opacity-60 sm:w-auto"
          >
            <Send className="h-4 w-4" />
            {partnerSending ? "Sending…" : "Send receipt email"}
          </button>
        </DashboardPanel>

        <DashboardPanel title="Team access" description="Promote partners to kitchen admin so they can run /admin orders.">
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-brand-dark/55">
            <span className="inline-flex items-center gap-2">
              <Users className="h-4 w-4" />
              {loading ? "Loading…" : `${profiles.length} accounts`}
            </span>
            {!loading && (
              <span className="font-medium text-brand-dark/75">
                {totalAdmins} admin{totalAdmins === 1 ? "" : "s"} ({kitchenAdminCount} kitchen, {superAdminCount} super)
              </span>
            )}
          </div>
          <div className="max-h-[420px] overflow-y-auto rounded-2xl ring-1 ring-black/5">
            <table className="min-w-full text-sm">
              <thead className="sticky top-0 bg-brand-cream/95 backdrop-blur-sm">
                <tr className="text-left text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-dark/45">
                  <th className="px-4 py-3">Person</th>
                  <th className="px-4 py-3">Role</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((profile) => {
                  const role = (profile.role || "customer") as ProfileRole;
                  return (
                    <tr key={profile.id} className="border-t border-black/5">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => fillFromProfile(profile)}
                          className="text-left hover:text-brand-red"
                          title="Use this person in both email forms"
                        >
                          <p className="font-medium text-brand-dark">{profile.name || "—"}</p>
                          <p className="text-xs text-brand-dark/50">{profile.email}</p>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {role === "super_admin" && <Shield className="h-3.5 w-3.5 text-brand-yellow" />}
                          <select
                            className="w-full max-w-[11rem] rounded-xl border border-brand-dark/10 bg-white px-3 py-2 text-sm"
                            value={role}
                            disabled={roleSavingId === profile.id}
                            onChange={(e) => saveRole(profile, e.target.value as ProfileRole)}
                          >
                            {(Object.keys(roleLabels) as ProfileRole[]).map((key) => (
                              <option key={key} value={key}>
                                {roleLabels[key]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!loading && profiles.length === 0 && (
                  <tr>
                    <td className="px-4 py-8 text-brand-dark/50" colSpan={2}>
                      No accounts yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </DashboardPanel>
      </div>

      <DashboardPanel
        title="First five free GH₵50 combo"
        description="Turn on right before your launch. The first five site orders that include a GH₵50 combo (Fries + 2 chicken, Samosas, or Spring rolls) get one combo free — counted automatically at checkout."
        className="lg:col-span-2"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-yellow/25 text-brand-dark">
              <Gift className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-brand-dark">
                {promoLoading
                  ? "Loading…"
                  : promoStatus?.enabled
                    ? "Promo is ON"
                    : "Promo is OFF"}
              </p>
              <p className="mt-0.5 text-sm text-brand-dark/55">
                {promoStatus
                  ? `${promoStatus.claimed} claimed · ${promoStatus.remaining} of ${promoStatus.max} spots left`
                  : "Run the Supabase SQL below if this does not load."}
              </p>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${
              promoStatus?.enabled ? "bg-emerald-100 text-emerald-900" : "bg-brand-dark/5 text-brand-dark/50"
            }`}
          >
            {promoStatus?.enabled ? "Live on site" : "Hidden from customers"}
          </span>
        </div>

        {!promoStatus?.enabled && (
          <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm text-brand-dark/70">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-brand-dark/20"
              checked={promoResetOnStart}
              onChange={(e) => setPromoResetOnStart(e.target.checked)}
            />
            Start fresh — reset the counter to 0 of 5 when I turn it on
          </label>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={promoSaving || promoStatus?.enabled === true}
            onClick={() => applyPromoToggle(true)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-brand-red/90 disabled:opacity-50"
          >
            {promoSaving ? "Saving…" : "Turn promo on"}
          </button>
          <button
            type="button"
            disabled={promoSaving || promoStatus?.enabled !== true}
            onClick={() => applyPromoToggle(false)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-dark px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-cream transition hover:bg-brand-dark/90 disabled:opacity-50"
          >
            Turn promo off
          </button>
        </div>
        <p className="mt-4 rounded-2xl bg-brand-cream/80 p-4 font-mono text-[11px] leading-relaxed text-brand-dark/55">
          supabase/first-five-combo-promo.sql
        </p>
      </DashboardPanel>

      <DashboardPanel
        title="Program reminder (Wednesday 23 Dec → event Thursday 24 Dec)"
        description="Different email — not payment. Send on 23 December to remind partners: program tomorrow, be there by 11 AM at Ghud Park. Edit the text before you send."
      >
        {programSuccess && (
          <p className="mb-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
            <Mail className="h-4 w-4" />
            {programSuccess}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-dark/45">Name</span>
            <Input className="mt-2 rounded-xl border-brand-dark/10 bg-brand-cream/40" placeholder="Partner name" value={programName} onChange={(e) => setProgramName(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-dark/45">Email</span>
            <Input className="mt-2 rounded-xl border-brand-dark/10 bg-brand-cream/40" type="email" placeholder="partner@email.com" value={programEmail} onChange={(e) => setProgramEmail(e.target.value)} />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-dark/45">Subject</span>
            <Input className="mt-2 rounded-xl border-brand-dark/10 bg-brand-cream/40" value={programSubject} onChange={(e) => setProgramSubject(e.target.value)} />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-dark/45">Message</span>
            <textarea
              className="mt-2 min-h-[160px] w-full rounded-xl border border-brand-dark/10 bg-brand-cream/40 px-3 py-2 text-sm leading-relaxed"
              value={programMessage}
              onChange={(e) => setProgramMessage(e.target.value)}
            />
          </label>
        </div>
        <button
          type="button"
          disabled={programSending}
          onClick={sendProgramEmail}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-yellow px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-dark transition hover:bg-brand-yellow/90 disabled:opacity-60 sm:w-auto"
        >
          <Send className="h-4 w-4" />
          {programSending ? "Sending…" : "Send program reminder"}
        </button>
      </DashboardPanel>
    </DashboardShell>
  );
}