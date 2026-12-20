import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import { sendPartnerReceipt } from "@/lib/partners";
import { isSuperAdmin, ProfileRole, roleLabels } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Profile {
  id: string;
  name: string | null;
  email: string;
  role?: string | null;
  created_at?: string | null;
}

export default function SuperAdmin() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [roleSavingId, setRoleSavingId] = useState("");

  const [partnerName, setPartnerName] = useState("Kelvin Opoku");
  const [partnerEmail, setPartnerEmail] = useState("kelvinopoku080@gmail.com");
  const [partnerAmount, setPartnerAmount] = useState("2200");
  const [partnerTotal, setPartnerTotal] = useState("2200");
  const [partnerPaidOn, setPartnerPaidOn] = useState("");
  const [partnerMethod, setPartnerMethod] = useState("");
  const [partnerSending, setPartnerSending] = useState(false);
  const [partnerSuccess, setPartnerSuccess] = useState("");

  const load = async () => {
    if (!supabase || !user || !isSuperAdmin(user.role)) return;
    try {
      setLoading(true);
      setError("");
      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("id, name, email, role, created_at")
        .order("created_at", { ascending: false });
      if (profileError) throw profileError;
      setProfiles(data || []);
    } catch (err: any) {
      setError(err?.message || "Could not load the team.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]);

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
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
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
    return (
      <div className="mx-auto max-w-3xl px-6 py-20">
        <h1 className="font-display text-5xl font-medium">Super admin</h1>
        <p className="mt-4 text-brand-dark/70">Connect Supabase first.</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20">
        <h1 className="font-display text-5xl font-medium">Sign in</h1>
        <p className="mt-4 text-brand-dark/70">Only the super admin account can open this page.</p>
        <Button className="mt-8 bg-brand-dark text-brand-cream" render={<Link to="/">Back home</Link>} />
      </div>
    );
  }

  if (!isSuperAdmin(user.role)) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20">
        <h1 className="font-display text-5xl font-medium">Super admin only</h1>
        <p className="mt-4 max-w-lg text-brand-dark/70">
          Your account needs role <strong>super_admin</strong> in Supabase. Kitchen staff use <Link to="/admin" className="underline">/admin</Link> for orders.
        </p>
        <p className="mt-4 font-mono text-sm text-brand-dark/55">
          update public.profiles set role = 'super_admin' where email = 'your-email@…';
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.32em] text-brand-yellow">Owner</p>
          <h1 className="mt-3 font-display text-6xl font-medium">Super admin</h1>
          <p className="mt-3 text-sm text-brand-dark/60">Partner receipts and who can run the kitchen dashboard.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" render={<Link to="/admin">Kitchen orders</Link>} />
          <Button variant="outline" render={<Link to="/">Back</Link>} />
        </div>
      </div>

      {error && <p className="mt-6 text-sm font-semibold text-brand-red">{error}</p>}

      <section className="mt-12 border border-brand-dark/10 bg-brand-white p-6">
        <h2 className="font-display text-3xl font-medium">Partner receipts</h2>
        <p className="mt-2 max-w-xl text-sm text-brand-dark/65">
          Thank-you emails from hello@sipandbite.site when a partner pays their GH₵2,200 share.
        </p>
        {partnerSuccess && <p className="mt-4 text-sm font-medium text-brand-dark">{partnerSuccess}</p>}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-[11px] uppercase tracking-[0.16em] text-brand-dark/45">Name</span>
            <Input className="mt-2" value={partnerName} onChange={(e) => setPartnerName(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="text-[11px] uppercase tracking-[0.16em] text-brand-dark/45">Email</span>
            <Input className="mt-2" type="email" value={partnerEmail} onChange={(e) => setPartnerEmail(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="text-[11px] uppercase tracking-[0.16em] text-brand-dark/45">Amount received (GH₵)</span>
            <Input className="mt-2" inputMode="decimal" value={partnerAmount} onChange={(e) => setPartnerAmount(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="text-[11px] uppercase tracking-[0.16em] text-brand-dark/45">Full partner share (GH₵)</span>
            <Input className="mt-2" inputMode="decimal" value={partnerTotal} onChange={(e) => setPartnerTotal(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="text-[11px] uppercase tracking-[0.16em] text-brand-dark/45">Date (optional)</span>
            <Input className="mt-2" placeholder="e.g. 19 December 2026" value={partnerPaidOn} onChange={(e) => setPartnerPaidOn(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="text-[11px] uppercase tracking-[0.16em] text-brand-dark/45">Payment method (optional)</span>
            <Input className="mt-2" placeholder="Mobile money, bank, cash…" value={partnerMethod} onChange={(e) => setPartnerMethod(e.target.value)} />
          </label>
        </div>
        <button
          type="button"
          disabled={partnerSending}
          onClick={sendPartnerReceiptEmail}
          className="mt-6 border border-brand-dark bg-brand-dark px-5 py-3 text-[11px] uppercase tracking-[0.16em] text-brand-cream disabled:opacity-60"
        >
          {partnerSending ? "Sending…" : "Send partner receipt email"}
        </button>
      </section>

      <section className="mt-16 border border-brand-dark/10 bg-brand-white p-6">
        <h2 className="font-display text-3xl font-medium">Team & kitchen access</h2>
        <p className="mt-2 max-w-xl text-sm text-brand-dark/65">
          Set someone to <strong>Kitchen admin</strong> so they can see orders on /admin. Customers stay on the menu only.
        </p>
        <div className="mt-6 overflow-x-auto">
          {loading && <p className="text-brand-dark/60">Loading accounts…</p>}
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-[0.16em] text-brand-dark/45">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Joined</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((profile) => {
                const role = (profile.role || "customer") as ProfileRole;
                return (
                  <tr key={profile.id} className="border-t border-brand-dark/10">
                    <td className="py-3 pr-4">{profile.name || "—"}</td>
                    <td className="py-3 pr-4">{profile.email}</td>
                    <td className="py-3 pr-4">
                      <select
                        className="border border-brand-dark/15 bg-brand-cream px-2 py-1.5 text-sm"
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
                    </td>
                    <td className="py-3 pr-4">{profile.created_at ? new Date(profile.created_at).toLocaleString() : "—"}</td>
                  </tr>
                );
              })}
              {!loading && profiles.length === 0 && (
                <tr>
                  <td className="py-6 text-brand-dark/60" colSpan={4}>
                    No accounts yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}