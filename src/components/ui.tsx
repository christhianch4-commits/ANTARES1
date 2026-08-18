import type { ReactNode } from "react";
import { initials } from "../hooks";
import { IX } from "./Icons";

/* ---------- Avatar ---------- */
export function Avatar({
  name,
  color = "#2f5aa8",
  size = 40,
  ring = false,
}: {
  name: string;
  color?: string;
  size?: number;
  ring?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full font-display font-bold text-white shrink-0 ${
        ring ? "ring-2 ring-gold-400/80" : ""
      }`}
      style={{ width: size, height: size, background: `linear-gradient(135deg, ${color}, ${color}bb)`, fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

/* ---------- Chip ---------- */
export function Chip({
  children,
  color = "#45566e",
  bg = "#d9e2f0",
  className = "",
}: {
  children: ReactNode;
  color?: string;
  bg?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold leading-none ${className}`}
      style={{ color, background: bg }}
    >
      {children}
    </span>
  );
}

/* ---------- Anillo ---------- */
export function Ring({
  value,
  size = 88,
  strokeW = 8,
  color = "#c99b2e",
  track = "#d9e2f0",
  children,
}: {
  value: number;
  size?: number;
  strokeW?: number;
  color?: string;
  track?: string;
  children?: ReactNode;
}) {
  const r = (size - strokeW) / 2;
  const C = 2 * Math.PI * r;
  return (
    <span className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={strokeW} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - Math.min(100, Math.max(0, value)) / 100)}
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">{children}</span>
    </span>
  );
}

/* ---------- Barra ---------- */
export function Bar({ pct, color = "#2f5aa8", h = 8 }: { pct: number; color?: string; h?: number }) {
  return (
    <span className="block w-full rounded-full bg-line/80 overflow-hidden" style={{ height: h }}>
      <span
        className="bar-grow on block h-full rounded-full"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: color }}
      />
    </span>
  );
}

/* ---------- Toggle ---------- */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className={`relative w-11 h-[26px] rounded-full transition-colors duration-300 shrink-0 ${
        on ? "bg-navy-600" : "bg-line"
      }`}
    >
      <span
        className={`absolute top-0.5 w-[22px] h-[22px] rounded-full bg-white shadow transition-all duration-300 ${
          on ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

/* ---------- Segmentado ---------- */
export function Seg<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex w-full rounded-lg bg-line/70 p-1">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`flex-1 rounded-md px-3 py-2 text-[13px] font-bold transition-all duration-300 ${
            value === o.id ? "bg-card text-navy-800 shadow-sm -translate-y-px" : "text-ink-600 hover:text-ink-900"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Tarjeta ---------- */
export function Card({
  children,
  className = "",
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const base = `rounded-xl bg-card border border-line ${className}`;
  return onClick ? (
    <button onClick={onClick} className={`${base} lift press w-full text-left`}>
      {children}
    </button>
  ) : (
    <div className={base}>{children}</div>
  );
}

/* ---------- Etiqueta de sección ---------- */
export function SectionLabel({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">{children}</h2>
      {right}
    </div>
  );
}

/* ---------- Sheet (panel inferior) ---------- */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center" role="dialog" aria-modal="true">
      <button className="absolute inset-0 bg-navy-950/60 backdrop-blur-[2px]" onClick={onClose} aria-label="Cerrar" />
      <div className="sheet-up relative w-full max-w-xl bg-card rounded-t-2xl max-h-[85vh] overflow-y-auto no-scrollbar shadow-[0_-18px_60px_rgba(7,17,32,0.5)]">
        <div className="sticky top-0 bg-card/95 backdrop-blur px-5 pt-3 pb-2 border-b border-line z-10">
          <span className="mx-auto block w-10 h-1.5 rounded-full bg-line mb-2" />
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl">{title}</h3>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-mist flex items-center justify-center text-ink-600 press hover:text-ink-900"
              aria-label="Cerrar panel"
            >
              <IX className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/* ---------- Estado vacío ---------- */
export function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-line px-6 py-10 text-center">
      <p className="font-display text-xl italic text-ink-400">{text}</p>
    </div>
  );
}

/* ---------- Campo de formulario ---------- */
export const inputCls =
  "w-full rounded-lg border border-line bg-mist px-3.5 py-2.5 text-sm focus:outline-none focus:border-navy-500 focus:ring-2 focus:ring-navy-500/25 transition-shadow";

export const btnPrimary =
  "press inline-flex items-center justify-center gap-2 rounded-lg bg-navy-800 text-navy-50 font-bold text-sm px-4 py-2.5 hover:bg-navy-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

export const btnGold =
  "press inline-flex items-center justify-center gap-2 rounded-lg bg-gold-500 text-navy-950 font-bold text-sm px-4 py-2.5 hover:bg-gold-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
