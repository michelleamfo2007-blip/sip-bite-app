import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function DashboardGate({
  kicker,
  title,
  description,
  children,
}: {
  kicker?: string;
  title: string;
  description: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg rounded-3xl bg-white p-10 shadow-2xl shadow-brand-dark/10 ring-1 ring-black/5">
        {kicker && (
          <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-brand-yellow">{kicker}</p>
        )}
        <h1 className="mt-3 font-display text-4xl font-medium text-brand-dark md:text-5xl">{title}</h1>
        <div className="mt-4 text-sm leading-relaxed text-brand-dark/65">{description}</div>
        {children && <div className="mt-8">{children}</div>}
      </div>
    </div>
  );
}

export function DashboardShell({
  kicker,
  title,
  subtitle,
  actions,
  stats,
  children,
}: {
  kicker: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  stats?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-linear-to-b from-brand-dark via-brand-dark to-brand-cream pb-20">
      <header className="text-brand-cream">
        <div className="mx-auto max-w-6xl px-6 pt-10 pb-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-brand-yellow/90">{kicker}</p>
              <h1 className="mt-3 font-display text-5xl font-medium tracking-tight md:text-6xl">{title}</h1>
              {subtitle && <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/55">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
          {stats && <div className="mt-10">{stats}</div>}
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6">
        <div className="space-y-6">{children}</div>
      </div>
    </div>
  );
}

export function DashboardPanel({
  title,
  description,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-3xl bg-white p-6 shadow-xl shadow-brand-dark/8 ring-1 ring-black/5 md:p-8 ${className}`}
    >
      {title && <h2 className="font-display text-3xl font-medium text-brand-dark">{title}</h2>}
      {description && <p className="mt-2 max-w-2xl text-sm text-brand-dark/60">{description}</p>}
      <div className={title || description ? "mt-6" : ""}>{children}</div>
    </section>
  );
}

export function DashButton({
  to,
  onClick,
  children,
  variant = "secondary",
  disabled,
}: {
  to?: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition disabled:opacity-50";
  const styles = {
    primary: "bg-brand-yellow text-brand-dark hover:bg-brand-yellow/90",
    secondary: "bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/15 backdrop-blur-sm",
    ghost: "bg-brand-dark text-brand-cream hover:bg-brand-dark/90",
  }[variant];

  if (to) {
    return (
      <Link to={to} className={`${base} ${styles}`}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${base} ${styles}`}>
      {children}
    </button>
  );
}

export function StatCard({
  label,
  value,
  hint,
  active,
  onClick,
}: {
  label: string;
  value: number | string;
  hint?: string;
  active?: boolean;
  onClick?: () => void;
}) {
  const body = (
    <>
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45">{label}</p>
      <p className="mt-2 font-display text-4xl font-medium leading-none md:text-5xl">{value}</p>
      {hint && <p className="mt-2 text-xs text-white/40">{hint}</p>}
    </>
  );

  const className = `rounded-2xl p-5 text-left transition md:p-6 ${
    active
      ? "bg-white/15 ring-2 ring-brand-yellow/80"
      : "bg-white/8 ring-1 ring-white/10 hover:bg-white/12"
  }`;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${className} w-full`}>
        {body}
      </button>
    );
  }

  return <div className={className}>{body}</div>;
}