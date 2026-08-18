import { useMemo, useState } from "react";
import { EVENT_CAT_COLOR, toISO, type EventCat, type SchoolEvent } from "../data";
import { fmtISOShort } from "../hooks";
import { IChevL, IChevR, ITrash } from "./Icons";
import { btnPrimary, Chip, Empty, inputCls } from "./ui";

const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
const DOW = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export const CATS: { id: EventCat; label: string }[] = [
  { id: "académico", label: "Académico" },
  { id: "deportivo", label: "Deportivo" },
  { id: "cultural", label: "Cultural" },
  { id: "institucional", label: "Institucional" },
];

export default function CalendarView({
  events,
  editable = false,
  onAdd,
  onRemove,
}: {
  events: SchoolEvent[];
  editable?: boolean;
  onAdd?: (e: { title: string; date: string; cat: EventCat; detail: string }) => void;
  onRemove?: (id: string) => void;
}) {
  const today = new Date();
  const todayISO = toISO(today);
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(todayISO);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [cat, setCat] = useState<EventCat>("académico");
  const [detail, setDetail] = useState("");

  const byDate = useMemo(() => {
    const m = new Map<string, SchoolEvent[]>();
    for (const e of events) {
      const list = m.get(e.date) ?? [];
      list.push(e);
      m.set(e.date, list);
    }
    return m;
  }, [events]);

  const cells = useMemo(() => {
    const first = new Date(cursor);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const arr: (string | null)[] = [];
    for (let i = 0; i < offset; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(toISO(new Date(cursor.getFullYear(), cursor.getMonth(), d)));
    while (arr.length % 7 !== 0) arr.push(null);
    return arr;
  }, [cursor]);

  const dayEvents = byDate.get(selected) ?? [];
  const [sy, sm, sd] = selected.split("-").map(Number);
  const selectedDate = new Date(sy, sm - 1, sd);

  const submit = () => {
    if (!title.trim() || !onAdd) return;
    onAdd({ title: title.trim(), date: selected, cat, detail: detail.trim() || "Actividad institucional" });
    setTitle("");
    setDetail("");
    setAdding(false);
  };

  return (
    <div className="grid lg:grid-cols-[1fr_330px] gap-5 items-start">
      {/* ===== cuadrícula del mes ===== */}
      <div className="rounded-xl bg-card border border-line overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-line bg-navy-950 text-white">
          <div>
            <p className="font-display text-2xl leading-none">
              {MONTHS[cursor.getMonth()]} <span className="text-navy-300">{cursor.getFullYear()}</span>
            </p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-navy-300 mt-1">
              {events.filter((e) => e.date.startsWith(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`)).length} actividades este mes
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                const d = new Date();
                setCursor(new Date(d.getFullYear(), d.getMonth(), 1));
                setSelected(toISO(d));
              }}
              className="press rounded-lg bg-navy-800 px-3 py-2 text-[12px] font-bold text-navy-100 hover:bg-navy-700 transition-colors"
            >
              Hoy
            </button>
            <button
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
              className="press w-9 h-9 rounded-lg bg-navy-800 flex items-center justify-center text-navy-100 hover:bg-navy-700 transition-colors"
              aria-label="Mes anterior"
            >
              <IChevL className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
              className="press w-9 h-9 rounded-lg bg-navy-800 flex items-center justify-center text-navy-100 hover:bg-navy-700 transition-colors"
              aria-label="Mes siguiente"
            >
              <IChevR className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b border-line bg-navy-50">
          {DOW.map((d, i) => (
            <span key={d} className={`px-2 py-2 text-[10px] font-bold uppercase tracking-widest text-ink-400 text-center ${i >= 5 ? "bg-navy-100/50" : ""}`}>
              {d}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {cells.map((iso, i) => {
            if (!iso) return <span key={`x${i}`} className="min-h-[86px] lg:min-h-[108px] border-b border-r border-line/70 bg-navy-50/40" />;
            const evs = byDate.get(iso) ?? [];
            const isToday = iso === todayISO;
            const isSel = iso === selected;
            const dow = i % 7;
            return (
              <button
                key={iso}
                onClick={() => {
                  setSelected(iso);
                  setAdding(false);
                }}
                className={`relative min-h-[86px] lg:min-h-[108px] border-b border-r border-line/70 p-1.5 text-left align-top transition-all duration-200 ${
                  dow >= 5 ? "bg-navy-50/60" : "bg-card"
                } ${isSel ? "ring-2 ring-inset ring-navy-500 bg-navy-50" : "hover:bg-navy-50/80"}`}
              >
                <span
                  className={`inline-flex items-center justify-center w-6.5 h-6.5 w-[26px] h-[26px] rounded-full text-[12px] font-bold tabular ${
                    isToday ? "bg-gold-500 text-navy-950" : "text-ink-600"
                  }`}
                >
                  {Number(iso.slice(8))}
                </span>
                <span className="mt-1 space-y-1 hidden sm:block">
                  {evs.slice(0, 2).map((e) => (
                    <span
                      key={e.id}
                      className="block rounded px-1.5 py-0.5 text-[10px] font-bold truncate leading-tight"
                      style={{ background: `${EVENT_CAT_COLOR[e.cat]}1f`, color: EVENT_CAT_COLOR[e.cat] }}
                    >
                      {e.title}
                    </span>
                  ))}
                  {evs.length > 2 && (
                    <span className="block text-[10px] font-bold text-ink-400 pl-1">+{evs.length - 2} más</span>
                  )}
                </span>
                <span className="mt-1 flex gap-1 sm:hidden">
                  {evs.slice(0, 4).map((e) => (
                    <span key={e.id} className="w-1.5 h-1.5 rounded-full" style={{ background: EVENT_CAT_COLOR[e.cat] }} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 px-5 py-3 flex-wrap">
          {CATS.map((c) => (
            <span key={c.id} className="flex items-center gap-1.5 text-[10px] font-bold text-ink-600 uppercase tracking-wide">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: EVENT_CAT_COLOR[c.id] }} />
              {c.label}
            </span>
          ))}
        </div>
      </div>

      {/* ===== panel del día ===== */}
      <div className="rounded-xl bg-card border border-line p-5 lg:sticky lg:top-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="font-display text-2xl leading-tight">
              {selectedDate.toLocaleDateString("es-ES", { weekday: "long", day: "numeric" })}
            </p>
            <p className="text-[12px] text-ink-400">{fmtISOShort(selected)} · {dayEvents.length} actividad(es)</p>
          </div>
          {editable && (
            <button
              onClick={() => setAdding((a) => !a)}
              className="press rounded-lg bg-navy-800 text-navy-50 text-[12px] font-bold px-3 py-2 hover:bg-navy-700 transition-colors"
            >
              {adding ? "Cancelar" : "+ Añadir"}
            </button>
          )}
        </div>

        {adding && editable && (
          <div className="pop-in rounded-xl border-2 border-dashed border-navy-300 bg-navy-50 p-4 mb-4 space-y-2.5">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nombre de la actividad" className={inputCls} />
            <select value={cat} onChange={(e) => setCat(e.target.value as EventCat)} className={inputCls}>
              {CATS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <input value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Lugar y hora (opcional)" className={inputCls} />
            <button onClick={submit} disabled={!title.trim()} className={`${btnPrimary} w-full`}>
              Publicar en el calendario
            </button>
          </div>
        )}

        {dayEvents.length === 0 && !adding ? (
          <Empty text="Sin actividades este día." />
        ) : (
          <ul className="space-y-2.5">
            {dayEvents.map((e) => (
              <li key={e.id} className="pop-in flex items-start gap-3 rounded-lg border border-line bg-mist/60 px-3.5 py-3">
                <span className="w-1.5 self-stretch rounded-full shrink-0" style={{ background: EVENT_CAT_COLOR[e.cat] }} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-bold leading-snug">{e.title}</p>
                  <p className="text-[12px] text-ink-400 mt-0.5">{e.detail}</p>
                  <Chip color={EVENT_CAT_COLOR[e.cat]} bg={`${EVENT_CAT_COLOR[e.cat]}1a`} className="mt-2">
                    {e.cat}
                  </Chip>
                </div>
                {editable && onRemove && (
                  <button
                    onClick={() => onRemove(e.id)}
                    className="press w-8 h-8 rounded-md flex items-center justify-center text-ink-400 hover:bg-danger-100 hover:text-danger shrink-0"
                    aria-label="Eliminar actividad"
                  >
                    <ITrash className="w-4 h-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
