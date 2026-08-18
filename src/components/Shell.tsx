import { useState, type ReactNode } from "react";
import { SCHOOL } from "../data";
import { useStore } from "../store";
import { IBell, ICrest, ISwitch, IX, type IconProps } from "./Icons";
import { Avatar } from "./ui";

export interface NavItem {
  id: string;
  label: string;
  Icon: (p: IconProps) => ReactNode;
}

interface ShellProps {
  roleLabel: string;
  roleColor: string;
  userName: string;
  userMeta: string;
  avatarColor: string;
  nav: NavItem[];
  active: string;
  onNav: (id: string) => void;
  onExit: () => void;
  mobileIds?: string[];
  children: ReactNode;
}

export function WebShell({
  roleLabel,
  roleColor,
  userName,
  userMeta,
  avatarColor,
  nav,
  active,
  onNav,
  onExit,
  mobileIds,
  children,
}: ShellProps) {
  const mobile = (mobileIds ?? nav.slice(0, 5).map((n) => n.id))
    .map((id) => nav.find((n) => n.id === id))
    .filter((n): n is NavItem => Boolean(n))
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-mist">
      {/* ===== sidebar escritorio ===== */}
      <aside className="hidden lg:flex flex-col fixed inset-y-0 left-0 w-64 bg-navy-950 text-navy-100 z-40">
        <div className="px-6 pt-7 pb-6 border-b border-navy-800">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-lg bg-navy-800 flex items-center justify-center text-gold-400 shrink-0">
              <ICrest className="w-6 h-6" />
            </span>
            <div className="leading-tight">
              <p className="font-display text-[1.45rem] text-white leading-none">Antares</p>
              <p className="text-[10px] uppercase tracking-[0.22em] text-navy-300 mt-1">Plataforma escolar</p>
            </div>
          </div>
        </div>

        <div className="px-4 py-4">
          <span
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider"
            style={{ background: `${roleColor}26`, color: roleColor === "#c99b2e" ? "#ead08a" : `${roleColor}cc` }}
          >
            <span className="w-1.5 h-1.5 rounded-full pulse-gold" style={{ background: roleColor }} />
            {roleLabel}
          </span>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto no-scrollbar">
          {nav.map((n) => {
            const on = active === n.id;
            return (
              <button
                key={n.id}
                onClick={() => onNav(n.id)}
                className={`w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-bold transition-all duration-300 ${
                  on
                    ? "bg-navy-800 text-white shadow-[inset_2px_0_0_#c99b2e]"
                    : "text-navy-300 hover:text-white hover:bg-navy-900"
                }`}
                aria-current={on ? "page" : undefined}
              >
                <n.Icon className={`w-5 h-5 ${on ? "text-gold-400" : ""}`} />
                {n.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-navy-800">
          <div className="flex items-center gap-3 rounded-lg bg-navy-900 p-3">
            <Avatar name={userName} color={avatarColor} size={38} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-white truncate">{userName}</p>
              <p className="text-[11px] text-navy-300 truncate">{userMeta}</p>
            </div>
            <button
              onClick={onExit}
              className="press shrink-0 w-8 h-8 rounded-md bg-navy-800 text-navy-200 flex items-center justify-center hover:bg-navy-700 hover:text-white transition-colors"
              aria-label="Cambiar de usuario"
              title="Cambiar de usuario"
            >
              <ISwitch className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-3 text-center text-[10px] text-navy-400">
            {SCHOOL.term} · {SCHOOL.year}
          </p>
        </div>
      </aside>

      {/* ===== barra superior móvil ===== */}
      <header className="lg:hidden sticky top-0 z-40 bg-navy-950 text-white px-4 py-3 flex items-center gap-3 shadow-lg">
        <span className="w-9 h-9 rounded-lg bg-navy-800 flex items-center justify-center text-gold-400">
          <ICrest className="w-5 h-5" />
        </span>
        <div className="leading-tight flex-1 min-w-0">
          <p className="font-display text-lg leading-none">{SCHOOL.short}</p>
          <p className="text-[10px] uppercase tracking-[0.18em] text-navy-300 mt-0.5">{roleLabel}</p>
        </div>
        <Avatar name={userName} color={avatarColor} size={34} />
        <button
          onClick={onExit}
          className="press w-8 h-8 rounded-md bg-navy-800 text-navy-200 flex items-center justify-center"
          aria-label="Cambiar de usuario"
        >
          <ISwitch className="w-4 h-4" />
        </button>
      </header>

      {/* ===== contenido ===== */}
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 py-6 sm:py-9 pb-24 lg:pb-12">{children}</div>
      </main>

      {/* ===== tabs móvil ===== */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t border-line grid" style={{ gridTemplateColumns: `repeat(${mobile.length}, 1fr)` }}>
        {mobile.map((n) => {
          const on = active === n.id;
          return (
            <button
              key={n.id}
              onClick={() => {
                onNav(n.id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-bold transition-colors ${
                on ? "text-navy-800" : "text-ink-400"
              }`}
              aria-current={on ? "page" : undefined}
            >
              <n.Icon className={`w-5 h-5 ${on ? "text-gold-600" : ""}`} />
              {n.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

/* ---------- Encabezado de página ---------- */
export function PageHead({
  title,
  subtitle,
  right,
  onBack,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  right?: ReactNode;
  onBack?: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6">
      <div className="min-w-0">
        {onBack && (
          <button
            onClick={onBack}
            className="press inline-flex items-center gap-1 text-[12px] font-bold text-navy-500 mb-1.5 hover:text-navy-700 transition-colors"
          >
            ← Volver
          </button>
        )}
        <h1 className="font-display text-[1.9rem] sm:text-[2.3rem] leading-tight text-ink-900">{title}</h1>
        {subtitle && <p className="text-[13.5px] text-ink-600 mt-1">{subtitle}</p>}
      </div>
      {right && <div className="shrink-0 flex items-center gap-2">{right}</div>}
    </div>
  );
}

/* ---------- Campana con novedades ---------- */
export function BellButton() {
  const [open, setOpen] = useState(false);
  const { news } = useStore();
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="press w-10 h-10 rounded-full bg-card border border-line flex items-center justify-center text-ink-600 hover:text-navy-800 hover:border-navy-300 transition-colors"
        aria-label="Notificaciones"
      >
        <IBell className="w-5 h-5" />
        {news.length > 0 && <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-gold-500 pulse-gold" />}
      </button>
      {open && (
        <>
          <button className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} aria-label="Cerrar avisos" />
          <div className="pop-in absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-card border border-line rounded-xl shadow-[0_24px_60px_-24px_rgba(7,17,32,0.5)] z-50 overflow-hidden">
            <p className="px-4 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400 border-b border-line">
              Avisos recientes
            </p>
            <ul className="max-h-72 overflow-y-auto no-scrollbar">
              {news.slice(0, 5).map((n) => (
                <li key={n.id} className="px-4 py-3 border-b border-line last:border-0">
                  <p className="text-[13px] font-bold leading-snug">{n.title}</p>
                  <p className="text-[12px] text-ink-600 mt-0.5 line-clamp-2">{n.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- Toasts ---------- */
export function ToastHost() {
  const { toastMsg } = useStore();
  if (!toastMsg) return null;
  return (
    <div className="fixed bottom-20 lg:bottom-8 left-1/2 -translate-x-1/2 z-[90] pointer-events-none px-4">
      <div className="toast-in flex items-center gap-2.5 rounded-full bg-navy-950 text-white text-[13px] font-bold pl-4 pr-5 py-3 shadow-[0_18px_44px_-14px_rgba(7,17,32,0.7)]">
        <span className="w-2 h-2 rounded-full bg-gold-400 shrink-0" />
        <span className="max-w-[70vw] sm:max-w-md truncate">{toastMsg}</span>
      </div>
    </div>
  );
}
