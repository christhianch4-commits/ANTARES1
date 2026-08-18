import { useMemo, useState, type FormEvent } from "react";
import { ICrest, IGate, IGrades, IPen, IStar } from "../components/Icons";
import { inputCls } from "../components/ui";
import { SCHOOL, type Role } from "../data";
import { useStore } from "../store";

const ROLES: {
  id: Role;
  label: string;
  desc: string;
  user: string;
  pass: string;
  Icon: (p: { className?: string }) => React.ReactNode;
}[] = [
  { id: "estudiante", label: "Estudiante", desc: "Notas, tareas, pase QR", user: "valentina.rios", pass: "antares2026", Icon: IGrades },
  { id: "docente", label: "Docente", desc: "Cursos, listas y tareas", user: "andres.rios", pass: "antares2026", Icon: IPen },
  { id: "porteria", label: "Portería", desc: "Escáner de ingresos", user: "porteria.acceso", pass: "antares2026", Icon: IGate },
  { id: "direccion", label: "Dirección", desc: "Control total del colegio", user: "direccion.general", pass: "antares2026", Icon: IStar },
];

export default function Login({ onLogin }: { onLogin: (r: Role) => void }) {
  const { toast } = useStore();
  const [role, setRole] = useState<Role>("estudiante");
  const [user, setUser] = useState(ROLES[0].user);
  const [pass, setPass] = useState(ROLES[0].pass);
  const [sending, setSending] = useState(false);

  const stars = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        left: `${(i * 37 + 13) % 100}%`,
        top: `${(i * 23 + 7) % 100}%`,
        size: 1 + ((i * 7) % 3),
        delay: (i * 0.37) % 6,
        dur: 2.5 + (i % 5),
      })),
    []
  );

  const pickRole = (r: Role) => {
    setRole(r);
    const cfg = ROLES.find((x) => x.id === r)!;
    setUser(cfg.user);
    setPass(cfg.pass);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    window.setTimeout(() => onLogin(role), 650);
  };

  return (
    <div className="login-ambient min-h-screen text-white relative overflow-hidden">
      <div className="absolute inset-0 login-grid" aria-hidden="true" />
      <div className="absolute inset-0 noise-layer" aria-hidden="true" />
      {stars.map((s, i) => (
        <span
          key={i}
          className="star"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s` }}
        />
      ))}
      <span className="orb absolute w-72 h-72 rounded-full bg-navy-600/30 blur-3xl -left-20 top-1/3" aria-hidden="true" />
      <span className="orb absolute w-80 h-80 rounded-full bg-gold-500/10 blur-3xl right-[-6rem] top-[-4rem]" style={{ animationDelay: "3s" }} aria-hidden="true" />

      {/* constelación */}
      <svg viewBox="0 0 400 240" className="absolute right-[4%] bottom-[8%] w-[380px] max-w-[42vw] opacity-60 hidden md:block" aria-hidden="true">
        <polyline
          points="20,200 70,170 118,182 160,150 205,158 250,120 300,128 345,80 380,88"
          fill="none"
          stroke="#234784"
          strokeWidth="1.4"
          strokeDasharray="3 5"
        />
        {[
          [20, 200], [70, 170], [118, 182], [160, 150], [205, 158], [250, 120], [300, 128], [345, 80],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === 5 ? 4.5 : 2.5} fill={i === 5 ? "#ddba55" : "#86a6da"} />
        ))}
        <circle cx="380" cy="88" r="7" fill="#d2513f" />
        <circle cx="380" cy="88" r="12" fill="none" stroke="#d2513f" strokeOpacity="0.4" />
        <text x="352" y="66" fill="#86a6da" fontSize="11" fontStyle="italic" fontFamily="Instrument Serif, serif">
          Antares
        </text>
      </svg>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 sm:px-8 py-10">
        <div className="w-full max-w-5xl grid lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-14 items-center">
          {/* ===== marca ===== */}
          <div className="screen-enter">
            <div className="inline-flex items-center gap-2 rounded-full border border-navy-600 bg-navy-900/70 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-navy-200">
              <span className="w-1.5 h-1.5 rounded-full bg-gold-400 pulse-gold" />
              Demo interactiva · v2.0
            </div>
            <div className="mt-6 flex items-center gap-4">
              <span className="w-16 h-16 rounded-xl bg-navy-800/80 border border-navy-600 flex items-center justify-center text-gold-400">
                <ICrest className="w-9 h-9" />
              </span>
              <div>
                <h1 className="font-display text-5xl sm:text-6xl leading-none">
                  Colegio <em className="text-gold-400">Antares</em>
                </h1>
                <p className="mt-2 text-[12px] uppercase tracking-[0.3em] text-navy-300">{SCHOOL.motto}</p>
              </div>
            </div>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-navy-200">
              La plataforma escolar que conecta <strong className="text-white">portería, aulas y dirección</strong>:
              control de acceso con QR, notas y tareas en tiempo real, calendario institucional y comunicación
              directa con las familias.
            </p>
            <ul className="mt-7 space-y-3">
              {[
                "Pase digital con QR y PIN dinámico para cada estudiante",
                "Escáner en portería con registro de entradas y novedades",
                "Notas de parciales, tareas y calendario en un solo lugar",
              ].map((f) => (
                <li key={f} className="flex items-start gap-3 text-[14px] text-navy-100">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gold-400 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[12px] text-navy-400">
              © 2026 {SCHOOL.name} · Presentación para el cliente · Datos de demostración
            </p>
          </div>

          {/* ===== tarjeta de acceso ===== */}
          <form onSubmit={submit} className="screen-enter rounded-2xl bg-card text-ink-900 p-6 sm:p-8 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)] border border-navy-700" style={{ animationDelay: "0.12s" }}>
            <h2 className="font-display text-3xl">Iniciar sesión</h2>
            <p className="text-[13px] text-ink-600 mt-1">Elige el perfil para explorar la plataforma.</p>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {ROLES.map((r) => {
                const on = role === r.id;
                return (
                  <button
                    type="button"
                    key={r.id}
                    onClick={() => pickRole(r.id)}
                    className={`press rounded-xl border-2 p-3.5 text-left transition-all duration-300 ${
                      on
                        ? "border-gold-500 bg-gold-100/60 shadow-[0_10px_26px_-14px_rgba(201,155,46,0.8)] -translate-y-0.5"
                        : "border-line bg-mist hover:border-navy-300"
                    }`}
                    aria-pressed={on}
                  >
                    <r.Icon className={`w-5 h-5 ${on ? "text-gold-600" : "text-navy-500"}`} />
                    <span className="mt-1.5 block text-[13.5px] font-bold">{r.label}</span>
                    <span className="block text-[11px] text-ink-400 leading-tight mt-0.5">{r.desc}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400 mb-1.5">Usuario</label>
                <input value={user} onChange={(e) => setUser(e.target.value)} className={inputCls} autoComplete="username" />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400 mb-1.5">Contraseña</label>
                <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} className={inputCls} autoComplete="current-password" />
              </div>
            </div>

            <button
              type="submit"
              disabled={sending}
              className="press mt-5 w-full rounded-xl bg-navy-900 text-white font-bold py-3.5 text-[15px] flex items-center justify-center gap-2 hover:bg-navy-800 transition-all duration-300 disabled:opacity-70 shadow-[0_16px_36px_-14px_rgba(7,17,32,0.8)]"
            >
              {sending ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Verificando…
                </>
              ) : (
                <>Entrar como {ROLES.find((r) => r.id === role)?.label}</>
              )}
            </button>

            <div className="mt-4 flex items-center justify-between text-[12px]">
              <button type="button" onClick={() => toast("En la demo no hace falta: entra con cualquier perfil")} className="text-navy-500 font-bold hover:text-navy-700 transition-colors">
                ¿Olvidaste tu contraseña?
              </button>
              <span className="text-ink-400">Demo: credenciales libres</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
