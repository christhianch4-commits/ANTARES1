import { useEffect, useMemo, useRef, useState } from "react";
import jsQR from "jsqr";
import { ICheck, IClock, IQr, IX } from "../components/Icons";
import { Avatar, Chip, Empty } from "../components/ui";
import { SCHOOL, STUDENTS, TODAY_ISO } from "../data";
import { useStore } from "../store";

interface ScanResult {
  ok: boolean;
  name?: string;
  group?: string;
  msg: string;
  late?: boolean;
}

/** Tarjeta de escaneo QR con cámara real (jsQR) + accesos de demostración. */
export function ScannerCard({ byUser }: { byUser: string }) {
  const { recordAttendance, attendance, toast } = useStore();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);
  const [camState, setCamState] = useState<"idle" | "on" | "denied">("idle");
  const [last, setLast] = useState<ScanResult | null>(null);

  const isLate = () => {
    const n = new Date();
    const [h, m] = SCHOOL.gateClose.split(":").map(Number);
    return n.getHours() * 60 + n.getMinutes() > h * 60 + m;
  };

  const register = (code: string) => {
    const s = STUDENTS.find((x) => x.code === code);
    if (!s) {
      setLast({ ok: false, msg: `Código «${code}» no reconocido` });
      return;
    }
    if (attendance[s.id]?.[TODAY_ISO]) {
      setLast({ ok: false, name: s.name, group: s.group, msg: "Ya registró entrada hoy" });
      return;
    }
    const late = isLate();
    recordAttendance(s.id, late ? "tarde" : "presente", byUser);
    setLast({
      ok: true,
      name: s.name,
      group: s.group,
      late,
      msg: late
        ? `Entrada registrada · tarde (después de ${SCHOOL.gateClose})`
        : "Entrada registrada · a tiempo",
    });
  };

  const tick = () => {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (v && c && v.readyState === v.HAVE_ENOUGH_DATA) {
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(v, 0, 0, c.width, c.height);
        const img = ctx.getImageData(0, 0, c.width, c.height);
        const qr = jsQR(img.data, img.width, img.height);
        if (qr?.data) {
          register(qr.data.trim());
          rafRef.current = window.setTimeout(tick, 1600) as unknown as number;
          return;
        }
      }
    }
    rafRef.current = requestAnimationFrame(tick);
  };

  const startCam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      setCamState("on");
      window.setTimeout(() => {
        const v = videoRef.current;
        if (v) {
          v.srcObject = stream;
          v.play().catch(() => undefined);
        }
        rafRef.current = requestAnimationFrame(tick);
      }, 80);
    } catch {
      setCamState("denied");
    }
  };

  const stopCam = () => {
    cancelAnimationFrame(rafRef.current);
    window.clearTimeout(rafRef.current);
    const v = videoRef.current;
    if (v?.srcObject) {
      (v.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      v.srcObject = null;
    }
    setCamState("idle");
  };

  useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current);
      window.clearTimeout(rafRef.current);
      const v = videoRef.current;
      if (v?.srcObject) (v.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
    },
    []
  );

  const entries = useMemo(
    () =>
      STUDENTS.flatMap((s) => {
        const e = attendance[s.id]?.[TODAY_ISO];
        return e ? [{ s, e }] : [];
      }).sort((a, b) => b.e.time.localeCompare(a.e.time)),
    [attendance]
  );

  return (
    <div className="rounded-xl overflow-hidden border border-line bg-card">
      <div className="relative aspect-[4/3] bg-navy-950">
        <video ref={videoRef} playsInline muted className={`absolute inset-0 w-full h-full object-cover ${camState === "on" ? "" : "hidden"}`} />
        <canvas ref={canvasRef} className="hidden" />
        {camState !== "on" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-navy-200 px-8 text-center">
            <span className="w-16 h-16 rounded-xl bg-navy-800 flex items-center justify-center text-gold-400 mb-4">
              <IQr className="w-8 h-8" />
            </span>
            <p className="font-display text-2xl text-white">Lector de pases</p>
            <p className="text-[13px] mt-1.5 max-w-xs">
              {camState === "denied"
                ? "No se pudo acceder a la cámara. Usa los accesos de demostración de abajo."
                : "Enciende la cámara para escanear el QR del pase estudiantil."}
            </p>
          </div>
        )}
        {camState === "on" && (
          <>
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute left-1/2 top-1/2 w-[62%] max-w-[280px] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-gold-400/90 shadow-[0_0_0_9999px_rgba(7,17,32,0.55)]" />
              <div className="scanline absolute left-1/2 -translate-x-1/2 w-[58%] max-w-[260px] h-0.5 bg-gold-400 rounded-full" />
              {Array.from({ length: 4 }).map((_, i) => (
                <span
                  key={i}
                  className={`absolute w-6 h-6 border-gold-400 ${
                    ["top-3 left-3 border-t-4 border-l-4 rounded-tl-lg", "top-3 right-3 border-t-4 border-r-4 rounded-tr-lg", "bottom-3 left-3 border-b-4 border-l-4 rounded-bl-lg", "bottom-3 right-3 border-b-4 border-r-4 rounded-br-lg"][i]
                  }`}
                />
              ))}
            </div>
            <span className="absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-navy-950/80 px-3 py-1 text-[11px] font-bold text-gold-300 uppercase tracking-widest">
              Escaneando…
            </span>
          </>
        )}

        {last && (
          <div
            className={`pop-in absolute inset-x-3 bottom-3 rounded-xl p-4 text-white shadow-xl ${
              last.ok ? (last.late ? "bg-warn" : "bg-ok") : "bg-danger"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                {last.ok ? <ICheck className="w-5 h-5" /> : <IX className="w-5 h-5" />}
              </span>
              <div className="min-w-0">
                <p className="font-bold leading-tight">
                  {last.name ?? "Pase inválido"}
                  {last.group && <span className="ml-2 text-[12px] font-semibold opacity-80">3.º {last.group.slice(1)}</span>}
                </p>
                <p className="text-[12.5px] opacity-90 mt-0.5">{last.msg}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="text-[13px] text-ink-600">
            <p className="font-bold text-ink-900">Puerta principal · {SCHOOL.gateOpen} a {SCHOOL.gateClose}</p>
            <p>Después de las {SCHOOL.gateClose} la entrada cuenta como <strong>tarde</strong>.</p>
          </div>
          {camState === "on" ? (
            <button onClick={stopCam} className="press rounded-lg bg-danger-100 text-danger font-bold text-[13px] px-4 py-2.5 hover:bg-danger hover:text-white transition-colors">
              Detener cámara
            </button>
          ) : (
            <button onClick={startCam} className="press rounded-lg bg-navy-900 text-white font-bold text-[13px] px-4 py-2.5 hover:bg-navy-800 transition-colors">
              Encender cámara
            </button>
          )}
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400 mb-2">
            Simulación · sin cámara
          </p>
          <div className="flex flex-wrap gap-2">
            {STUDENTS.slice(0, 4).map((s) => {
              const done = Boolean(attendance[s.id]?.[TODAY_ISO]);
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    register(s.code);
                    toast(done ? `${s.name.split(" ")[0]} ya había entrado hoy` : `Entrada de ${s.name.split(" ")[0]} registrada`);
                  }}
                  className="press flex items-center gap-2 rounded-full border border-line bg-mist pl-1.5 pr-3.5 py-1.5 text-[12.5px] font-bold hover:border-navy-300 hover:bg-navy-50 transition-colors"
                >
                  <Avatar name={s.name} color={s.avatarColor} size={24} />
                  {s.name.split(" ")[0]} · {s.code}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-line">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400 mb-2">
            Últimos accesos · {entries.length} hoy
          </p>
          {entries.length === 0 ? (
            <p className="text-[13px] text-ink-400 italic">Aún no hay entradas registradas hoy.</p>
          ) : (
            <ul className="space-y-2">
              {entries.slice(0, 4).map(({ s, e }) => (
                <li key={s.id} className="flex items-center gap-3">
                  <Avatar name={s.name} color={s.avatarColor} size={30} />
                  <span className="flex-1 text-[13px] font-semibold truncate">{s.name}</span>
                  <Chip color={e.status === "tarde" ? "#a9720d" : "#177a52"} bg={e.status === "tarde" ? "#f7ecd2" : "#dcf0e6"}>
                    {e.status === "tarde" ? "Tarde" : "A tiempo"} · {e.time}
                  </Chip>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/** Registro completo de entradas del día (solo lectura). */
export function EntryLogList({ filter = "todos" }: { filter?: "todos" | "tarde" }) {
  const { attendance } = useStore();
  const entries = useMemo(
    () =>
      STUDENTS.flatMap((s) => {
        const e = attendance[s.id]?.[TODAY_ISO];
        return e ? [{ s, e }] : [];
      })
        .filter((x) => (filter === "tarde" ? x.e.status === "tarde" : true))
        .sort((a, b) => b.e.time.localeCompare(a.e.time)),
    [attendance, filter]
  );

  if (entries.length === 0) return <Empty text={filter === "tarde" ? "Sin tardanzas registradas hoy." : "Aún no hay entradas registradas hoy."} />;

  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-card overflow-hidden">
      {entries.map(({ s, e }) => (
        <li key={s.id} className="px-4 py-3 flex items-center gap-3 hover:bg-mist/60 transition-colors">
          <IClock className="w-4 h-4 text-ink-400 shrink-0" />
          <span className="w-12 text-[12.5px] font-bold tabular text-ink-600 shrink-0">{e.time}</span>
          <Avatar name={s.name} color={s.avatarColor} size={30} />
          <span className="flex-1 min-w-0">
            <span className="block text-[13px] font-bold truncate">{s.name}</span>
            <span className="block text-[11px] text-ink-400">3.º {s.group.slice(1)} · {s.code}</span>
          </span>
          <Chip color={e.status === "tarde" ? "#a9720d" : "#177a52"} bg={e.status === "tarde" ? "#f7ecd2" : "#dcf0e6"}>
            {e.status === "tarde" ? "Tarde" : "A tiempo"}
          </Chip>
        </li>
      ))}
    </ul>
  );
}
