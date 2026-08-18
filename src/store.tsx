import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  SEED_EVENTS, SEED_HOMEWORKS, SEED_LOGS, SEED_NEWS, SEED_NOVEDADES, TODAY_ISO,
  type ActivityLog, type AttendanceEntry, type AttendanceStatus, type EventCat,
  type Homework, type NewsItem, type Novedad, type NovedadKind, type SchoolEvent,
} from "./data";

interface AppState {
  attendance: Record<string, Record<string, AttendanceEntry>>;
  homeworks: Homework[];
  logs: ActivityLog[];
  events: SchoolEvent[];
  news: NewsItem[];
  novedades: Novedad[];
}

const STORAGE_KEY = "antares-app-v1";

const seed = (): AppState => ({
  attendance: {},
  homeworks: SEED_HOMEWORKS,
  logs: SEED_LOGS,
  events: SEED_EVENTS,
  news: SEED_NEWS,
  novedades: SEED_NOVEDADES,
});

const load = (): AppState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as AppState;
      if (p && Array.isArray(p.homeworks)) return { ...seed(), ...p };
    }
  } catch {
    /* sin persistencia */
  }
  return seed();
};

interface StoreApi extends AppState {
  toastMsg: string | null;
  recordAttendance: (studentId: string, status: AttendanceStatus, by: string) => void;
  toggleDelivered: (hwId: string, studentId: string) => void;
  addLog: (l: Omit<ActivityLog, "id">) => void;
  addHomework: (h: Omit<Homework, "id" | "doneBy">) => void;
  addEvent: (e: { title: string; date: string; cat: EventCat; detail: string }) => void;
  removeEvent: (id: string) => void;
  publishNews: (n: { title: string; body: string; tag: NewsItem["tag"] }) => void;
  removeNews: (id: string) => void;
  addNovedad: (n: { studentId: string; kind: NovedadKind; note: string; by: string }) => void;
  resolveNovedad: (id: string) => void;
  toast: (msg: string) => void;
}

const Ctx = createContext<StoreApi | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* sin persistencia */
    }
  }, [state]);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2800);
  }, []);

  const api = useMemo<StoreApi>(
    () => ({
      ...state,
      toastMsg,
      toast,
      recordAttendance: (studentId, status, by) =>
        setState((s) => {
          const day = s.attendance[studentId] ?? {};
          if (day[TODAY_ISO]) return s;
          const time = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
          return {
            ...s,
            attendance: { ...s.attendance, [studentId]: { ...day, [TODAY_ISO]: { time, status, by } } },
          };
        }),
      toggleDelivered: (hwId, studentId) =>
        setState((s) => ({
          ...s,
          homeworks: s.homeworks.map((h) =>
            h.id === hwId
              ? {
                  ...h,
                  doneBy: h.doneBy.includes(studentId)
                    ? h.doneBy.filter((x) => x !== studentId)
                    : [...h.doneBy, studentId],
                }
              : h
          ),
        })),
      addLog: (l) =>
        setState((s) => ({ ...s, logs: [{ ...l, id: `log-${Date.now()}` }, ...s.logs] })),
      addHomework: (h) =>
        setState((s) => ({ ...s, homeworks: [{ ...h, id: `hw-${Date.now()}`, doneBy: [] }, ...s.homeworks] })),
      addEvent: (e) =>
        setState((s) => ({ ...s, events: [...s.events, { ...e, id: `ev-${Date.now()}` }] })),
      removeEvent: (id) =>
        setState((s) => ({ ...s, events: s.events.filter((e) => e.id !== id) })),
      publishNews: (n) =>
        setState((s) => ({
          ...s,
          news: [{ ...n, id: `nw-${Date.now()}`, date: "justo ahora" }, ...s.news],
        })),
      removeNews: (id) => setState((s) => ({ ...s, news: s.news.filter((x) => x.id !== id) })),
      addNovedad: (n) =>
        setState((s) => ({
          ...s,
          novedades: [
            { ...n, id: `nv-${Date.now()}`, at: new Date().toISOString(), status: "pendiente" as const },
            ...s.novedades,
          ],
        })),
      resolveNovedad: (id) =>
        setState((s) => ({
          ...s,
          novedades: s.novedades.map((n) => (n.id === id ? { ...n, status: "atendida" as const } : n)),
        })),
    }),
    [state, toast]
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore(): StoreApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore fuera de StoreProvider");
  return ctx;
}
