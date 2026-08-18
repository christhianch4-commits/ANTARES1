import { useEffect, useMemo, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import CalendarView from "../components/Calendar";
import {
  IArrowR, IBook, IBookOpen, ICalendar, IClipboard, IDownload, IGrades, IHome,
  IMail, IPin, IQr, IRefresh, ISend, ISpark, ISwitch, IUser, IWallet,
} from "../components/Icons";
import { BellButton, PageHead, ToastHost, WebShell } from "../components/Shell";
import { Avatar, Bar, Card, Chip, Empty, Ring, Seg, SectionLabel, Toggle, btnPrimary, inputCls } from "../components/ui";
import {
  CURRENT, GRADES, NEWS_TAG_COLOR, SCHOOL, STUDENTS, SUBJECTS, TODAY_ISO,
  WEEK_3B, WEEK_DAYS_SHORT, finalOf, subjectById, teacherById,
  type GradeRow, type Student, type SubjectInfo,
} from "../data";
import { dueLabel, fmtLongDate, isOverdue, toMin, todayIdx, useNow, useReducedMotion } from "../hooks";
import { useStore } from "../store";

type Tab = "inicio" | "notas" | "tareas" | "materias" | "calendario" | "pase" | "perfil";

export default function StudentApp({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState<Tab>("inicio");
  const me = STUDENTS.find((s) => s.id === CURRENT.studentId)!;
  const { events } = useStore();

  const go = (id: string) => {
    setTab(id as Tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <WebShell
      roleLabel="Estudiante"
      roleColor="#2f5aa8"
      userName={me.name}
      userMeta={`3.º B · ${me.code}`}
      avatarColor={me.avatarColor}
      nav={[
        { id: "inicio", label: "Inicio", Icon: IHome },
        { id: "notas", label: "Mis notas", Icon: IGrades },
        { id: "tareas", label: "Tareas", Icon: IClipboard },
        { id: "materias", label: "Materias", Icon: IBook },
        { id: "calendario", label: "Calendario", Icon: ICalendar },
        { id: "pase", label: "Pase QR", Icon: IQr },
        { id: "perfil", label: "Mi perfil", Icon: IUser },
      ]}
      active={tab}
      onNav={go}
      onExit={onExit}
      mobileIds={["inicio", "notas", "tareas", "pase", "perfil"]}
    >
      {tab === "inicio" && <Home me={me} go={go} />}
      {tab === "notas" && <GradesScreen />}
      {tab === "tareas" && <TasksScreen meId={me.id} />}
      {tab === "materias" && <SubjectsScreen />}
      {tab === "calendario" && (
        <div className="screen-enter">
          <PageHead title="Calendario" subtitle="Actividades y fechas clave del colegio" />
          <CalendarView events={events} />
        </div>
      )}
      {tab === "pase" && <PassScreen me={me} />}
      {tab === "perfil" && <ProfileScreen me={me} onExit={onExit} />}
      <ToastHost />
    </WebShell>
  );
}

/* ========================= INICIO ========================= */

function Home({ me, go }: { me: Student; go: (t: string) => void }) {
  const now = useNow(15000);
  const { events, homeworks, attendance } = useStore();

  const today = WEEK_3B[todayIdx()];
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const pendingHw = homeworks.filter((h) => h.groupId === "3B" && !h.doneBy.includes(me.id)).length;
  const avg = GRADES.reduce((a, g) => a + finalOf(g), 0) / GRADES.length;
  const att = attendance[me.id]?.[TODAY_ISO];
  const upcoming = useMemo(
    () => [...events].filter((e) => e.date >= TODAY_ISO).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4),
    [events]
  );

  const greeting = now.getHours() < 12 ? "Buenos días" : now.getHours() < 19 ? "Buenas tardes" : "Buenas noches";

  return (
    <div className="screen-enter">
      <PageHead
        title={`${greeting}, ${me.name.split(" ")[0]}`}
        subtitle={`${fmtLongDate(now)} · ${SCHOOL.term}`}
        right={
          <>
            <BellButton />
            <button onClick={() => go("pase")} className="press hidden sm:flex items-center gap-2 rounded-full bg-navy-900 text-white text-[13px] font-bold px-4 py-2.5 hover:bg-navy-800 transition-colors">
              <IQr className="w-4 h-4 text-gold-400" /> Mi pase
            </button>
          </>
        }
      />

      <NewsBanner />

      <div className="mt-6 grid lg:grid-cols-3 gap-5 items-start">
        {/* clases de hoy */}
        <Card className="lg:col-span-2 p-5 sm:p-6">
          <SectionLabel
            right={
              <span className="text-[11px] font-bold text-ink-400 tabular">
                {today.day} · {today.blocks.filter((b) => b.subjectId !== "recreo").length} clases
              </span>
            }
          >
            Hoy en clases
          </SectionLabel>
          <div className="space-y-2">
            {today.blocks.map((b, i) => {
              if (b.subjectId === "recreo") {
                return (
                  <div key={i} className="flex items-center gap-3 px-1 py-1">
                    <span className="text-[12px] font-bold tabular text-ink-400 w-14">{b.time}</span>
                    <span className="font-display italic text-lg text-ink-400">Recreo · patio central</span>
                  </div>
                );
              }
              const s = subjectById(b.subjectId);
              const start = toMin(b.time);
              const end = toMin(b.end);
              const status = nowMin >= end ? "past" : nowMin >= start ? "now" : "next";
              return (
                <div key={i} className={`lift flex items-center gap-3.5 rounded-lg border border-line bg-mist/50 px-4 py-3 ${status === "past" ? "opacity-50" : ""}`}>
                  <span className="w-1.5 h-10 rounded-full shrink-0" style={{ background: s.color }} />
                  <span className="text-[12.5px] font-bold tabular text-ink-600 w-14 shrink-0">{b.time}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-bold truncate">{s.name}</span>
                    <span className="block text-[12px] text-ink-400 truncate">
                      {teacherById(s.teacherId).name} · {b.room}
                    </span>
                  </span>
                  {status === "now" && (
                    <Chip color="#177a52" bg="#dcf0e6" className="shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-ok pulse-dot" /> En curso
                    </Chip>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* columna derecha */}
        <div className="space-y-5">
          <Card className="p-5 bg-navy-950 border-navy-800 text-white relative overflow-hidden">
            <span className="absolute -right-10 -top-12 w-40 h-40 rounded-full bg-navy-800/60" aria-hidden="true" />
            <div className="relative flex items-center gap-4">
              <Ring value={avg * 10} size={86} color="#ddba55" track="#1a3763">
                <span className="font-display text-2xl tabular">{avg.toFixed(1).replace(".", ",")}</span>
              </Ring>
              <div>
                <p className="font-display text-xl leading-tight">Promedio general</p>
                <p className="text-[12px] text-navy-300 mt-1">8 materias · {SCHOOL.term.toLowerCase()}</p>
                <button onClick={() => go("notas")} className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-bold text-gold-400 hover:text-gold-300 transition-colors">
                  Ver boletín <IArrowR className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <SectionLabel
              right={
                <button onClick={() => go("tareas")} className="text-[12px] font-bold text-navy-500 hover:text-navy-700 transition-colors">
                  Ver todas
                </button>
              }
            >
              Entregas próximas
            </SectionLabel>
            <p className="font-display text-4xl tabular text-navy-800">{pendingHw}</p>
            <p className="text-[12.5px] text-ink-600 mt-1">
              {pendingHw === 0 ? "Todo al día. ¡Bien hecho!" : "tareas pendientes por entregar"}
            </p>
            <div className="mt-3">
              <Bar pct={pendingHw === 0 ? 100 : Math.max(12, 100 - pendingHw * 18)} color={pendingHw > 3 ? "#c03b2e" : "#177a52"} h={6} />
            </div>
            <p className="mt-3 text-[12px] text-ink-400">
              Entrada de hoy:{" "}
              <strong className={att ? "text-ink-900" : "text-ink-400"}>
                {att ? `${att.time} · ${att.status === "tarde" ? "tarde" : "a tiempo"}` : "aún sin registrar"}
              </strong>
            </p>
          </Card>

          <Card className="p-5">
            <SectionLabel
              right={
                <button onClick={() => go("calendario")} className="flex items-center gap-1 text-[12px] font-bold text-navy-500 hover:text-navy-700 transition-colors">
                  <ICalendar className="w-3.5 h-3.5" /> Calendario
                </button>
              }
            >
              Próximamente
            </SectionLabel>
            <ul className="space-y-2.5">
              {upcoming.map((e) => (
                <li key={e.id} className="flex items-center gap-3">
                  <DateChip iso={e.date} />
                  <span className="min-w-0">
                    <span className="block text-[13px] font-bold leading-snug truncate">{e.title}</span>
                    <span className="block text-[11.5px] text-ink-400 truncate">{e.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {/* materias */}
      <div className="mt-8">
        <SectionLabel
          right={
            <button onClick={() => go("materias")} className="flex items-center gap-1 text-[12px] font-bold text-navy-500 hover:text-navy-700 transition-colors">
              Ver todas <IArrowR className="w-3.5 h-3.5" />
            </button>
          }
        >
          Mis materias
        </SectionLabel>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SUBJECTS.slice(0, 4).map((s) => {
            const g = GRADES.find((x) => x.subjectId === s.id);
            return (
              <Card key={s.id} onClick={() => go("materias")} className="p-4">
                <span className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: s.bg, color: s.color }}>
                  <IBook className="w-5 h-5" />
                </span>
                <p className="mt-2.5 text-sm font-bold leading-tight">{s.name}</p>
                <p className="text-[12px] text-ink-400 mt-0.5">{s.hoursWeek} h/sem · {teacherById(s.teacherId).name.split(" ")[1]}</p>
                {g && (
                  <p className="mt-2 font-display text-2xl tabular" style={{ color: s.color }}>
                    {finalOf(g).toFixed(1).replace(".", ",")}
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function DateChip({ iso }: { iso: string }) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return (
    <span className="w-12 shrink-0 rounded-lg bg-navy-50 border border-navy-100 py-1.5 text-center">
      <span className="block text-[9px] font-bold uppercase tracking-widest text-navy-500">
        {dt.toLocaleDateString("es-ES", { month: "short" }).replace(".", "")}
      </span>
      <span className="block font-display text-lg leading-none tabular text-navy-800">{d}</span>
    </span>
  );
}

/* ========================= BANNER DE NOTICIAS ========================= */

function NewsBanner() {
  const { news } = useStore();
  const reduced = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = news.length;

  useEffect(() => {
    if (reduced || paused || n <= 1) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % n), 6000);
    return () => window.clearInterval(id);
  }, [reduced, paused, n]);

  if (!n) return null;
  const item = news[idx % n];
  const color = NEWS_TAG_COLOR[item.tag];

  return (
    <div
      className="relative rounded-xl bg-navy-950 text-white overflow-hidden select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        if (touchX.current !== null) {
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (dx > 40) setIdx((i) => (i - 1 + n) % n);
          if (dx < -40) setIdx((i) => (i + 1) % n);
        }
        touchX.current = null;
        setPaused(false);
      }}
    >
      <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: color }} aria-hidden="true" />
      <span className="absolute -right-14 -top-16 w-52 h-52 rounded-full bg-navy-800/50" aria-hidden="true" />
      <div className="px-5 sm:px-7 pt-5 pb-4 relative grid sm:grid-cols-[1fr_auto] gap-4 items-center">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-1 rounded-full" style={{ background: `${color}33`, color: "#ead08a" }}>
              {item.tag}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-navy-300">Noticias de la semana</span>
          </div>
          <div key={idx} className="screen-enter mt-2">
            <p className="font-display text-2xl sm:text-[1.7rem] leading-snug">{item.title}</p>
            <p className="mt-1 text-[13px] text-navy-200 leading-snug max-w-2xl">{item.body}</p>
          </div>
        </div>
        <div className="flex sm:flex-col items-center gap-2">
          <div className="flex items-center gap-1.5">
            <button onClick={() => setIdx((i) => (i - 1 + n) % n)} className="press w-8 h-8 rounded-full bg-navy-800 flex items-center justify-center text-navy-200 hover:text-white transition-colors" aria-label="Noticia anterior">
              <span className="rotate-90 sm:rotate-0"><IArrowR className="w-4 h-4 rotate-180" /></span>
            </button>
            <button onClick={() => setIdx((i) => (i + 1) % n)} className="press w-8 h-8 rounded-full bg-navy-800 flex items-center justify-center text-navy-200 hover:text-white transition-colors" aria-label="Noticia siguiente">
              <IArrowR className="w-4 h-4" />
            </button>
          </div>
          <div className="flex gap-1.5">
            {news.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${i === idx % n ? "w-5 bg-gold-400" : "w-1.5 bg-navy-600"}`}
                aria-label={`Ir a la noticia ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
      {!reduced && <span className="absolute bottom-0 left-0 h-0.5 bg-gold-400/70 banner-progress" key={`p-${idx}`} aria-hidden="true" />}
    </div>
  );
}

/* ========================= PASE QR ========================= */

function PassScreen({ me }: { me: Student }) {
  const now = useNow(1000);
  const { attendance } = useStore();
  const att = attendance[me.id]?.[TODAY_ISO];
  const pin = String(Math.floor(now.getTime() / 30000) % 10000).padStart(4, "0");
  const secsLeft = 30 - (Math.floor(now.getTime() / 1000) % 30);

  return (
    <div className="screen-enter">
      <PageHead title="Mi pase digital" subtitle="Presenta este código en la portería para registrar tu entrada" />
      <div className="grid lg:grid-cols-[minmax(0,440px)_1fr] gap-5 items-start">
        <div className="pop-in relative rounded-2xl bg-navy-950 text-white overflow-hidden">
          <span className="absolute inset-x-0 top-0 h-1.5 bg-gold-500" aria-hidden="true" />
          <span className="absolute -left-14 -bottom-20 w-56 h-56 rounded-full bg-navy-800/60" aria-hidden="true" />
          <div className="relative p-7">
            <div className="flex items-center gap-3.5">
              <Avatar name={me.name} color="#c99b2e" size={54} ring />
              <div>
                <p className="font-display text-2xl leading-tight">{me.name}</p>
                <p className="text-[12.5px] text-navy-200">3.º B · Matrícula {me.code}</p>
              </div>
            </div>
            <div className="mt-6 rounded-xl bg-white p-4 w-fit mx-auto shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]">
              <QRCodeSVG value={me.code} size={210} level="M" fgColor="#12294a" bgColor="#ffffff" />
            </div>
            <div className="mt-5 flex items-center justify-center gap-3">
              <span className="text-[10px] uppercase tracking-[0.18em] text-navy-300 font-bold">PIN dinámico</span>
              <span className="font-display text-3xl tracking-[0.3em] text-gold-400 tabular">{pin}</span>
              <span className="flex items-center gap-1.5 text-[11px] text-navy-300 tabular">
                <IRefresh className="w-3.5 h-3.5" /> {secsLeft}s
              </span>
            </div>
            <div className="mx-auto mt-2.5 h-1 w-44 rounded-full bg-navy-700 overflow-hidden">
              <span className="block h-full bg-gold-400 transition-all duration-1000 ease-linear" style={{ width: `${(secsLeft / 30) * 100}%` }} />
            </div>
            <p className="mt-6 text-center text-[12.5px] text-navy-200">
              {att ? (
                <>
                  Ya registraste entrada hoy a las <strong className="text-white">{att.time}</strong>
                  {att.status === "tarde" ? " (tarde)" : " (a tiempo)"}.
                </>
              ) : (
                <>Puerta abre {SCHOOL.gateOpen} · cierre {SCHOOL.gateClose}. Después cuenta como tarde.</>
              )}
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <Card className="p-5 flex items-start gap-4">
            <span className="w-11 h-11 rounded-lg bg-ok-100 text-ok flex items-center justify-center shrink-0">
              <ISpark className="w-5 h-5" />
            </span>
            <div>
              <p className="text-sm font-bold">Personal e intransferible</p>
              <p className="text-[13px] text-ink-600 mt-1 leading-snug">
                El escáner de portería valida el QR y el PIN contra la base del colegio en tiempo real. El PIN rota
                cada 30 segundos por seguridad.
              </p>
            </div>
          </Card>
          <Card className="p-5">
            <SectionLabel>Mi historial de entradas</SectionLabel>
            <ul className="space-y-2">
              {me.week.map((d, i) => (
                <li key={i} className="flex items-center gap-3 text-[13px]">
                  <span className="w-8 text-ink-400 font-bold">{WEEK_DAYS_SHORT[i]}</span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      d === "P" ? "bg-ok-100 text-ok" : d === "T" ? "bg-warn-100 text-warn" : d === "A" ? "bg-danger-100 text-danger" : "bg-mist text-ink-400 border border-dashed border-line"
                    }`}
                  >
                    {d === "P" ? "Presente · 07:48" : d === "T" ? "Tarde · 08:12" : d === "A" ? "Ausente" : "Próximo día"}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ========================= NOTAS ========================= */

function GradesScreen() {
  const avg = GRADES.reduce((a, g) => a + finalOf(g), 0) / GRADES.length;
  const sorted = [...GRADES].sort((a, b) => finalOf(b) - finalOf(a));
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];

  return (
    <div className="screen-enter">
      <PageHead title="Mis notas" subtitle={`${SCHOOL.term} · calificaciones sobre 10`} />
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <Card className="p-5 flex items-center gap-4">
          <Ring value={avg * 10} size={80} color="#c99b2e">
            <span className="font-display text-xl tabular leading-none">{avg.toFixed(1).replace(".", ",")}</span>
          </Ring>
          <div>
            <p className="text-sm font-bold">Promedio general</p>
            <p className="text-[12px] text-ink-400 mt-0.5">8 materias</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4" >
          <span className="w-12 h-12 rounded-lg flex items-center justify-center font-display text-2xl" style={{ background: subjectById(best.subjectId).bg, color: subjectById(best.subjectId).color }}>
            {finalOf(best).toFixed(1).replace(".", ",")}
          </span>
          <div>
            <p className="text-sm font-bold">Mejor nota</p>
            <p className="text-[12px] text-ink-400 mt-0.5">{subjectById(best.subjectId).name}</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4">
          <span className="w-12 h-12 rounded-lg flex items-center justify-center font-display text-2xl bg-danger-100 text-danger">
            {finalOf(worst).toFixed(1).replace(".", ",")}
          </span>
          <div>
            <p className="text-sm font-bold">Por reforzar</p>
            <p className="text-[12px] text-ink-400 mt-0.5">{subjectById(worst.subjectId).name}</p>
          </div>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {sorted.map((g, i) => (
          <GradeCard key={g.subjectId} g={g} rank={i + 1} />
        ))}
      </div>
      <p className="mt-5 text-center text-[12px] text-ink-400">P3 se calificará al cierre del trimestre · escala 0–10</p>
    </div>
  );
}

function GradeCard({ g, rank }: { g: GradeRow; rank: number }) {
  const s = subjectById(g.subjectId);
  const t = teacherById(s.teacherId);
  const fin = finalOf(g);
  return (
    <Card className="p-5 relative overflow-hidden">
      <span className="absolute left-0 inset-y-0 w-1.5" style={{ background: s.color }} aria-hidden="true" />
      <div className="flex items-center gap-3.5 pl-2">
        <span className="w-9 h-9 rounded-lg flex items-center justify-center font-display text-lg shrink-0" style={{ background: s.bg, color: s.color }}>
          {rank}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold truncate">{s.name}</p>
          <p className="text-[12px] text-ink-400 truncate">{t.name}</p>
        </div>
        <span className="font-display text-3xl tabular" style={{ color: fin >= 8.5 ? "#177a52" : fin >= 7 ? "#2b4b86" : "#c03b2e" }}>
          {fin.toFixed(1).replace(".", ",")}
        </span>
      </div>
      <div className="mt-3.5 pl-2 grid grid-cols-4 gap-2">
        {[
          { l: "P1", v: g.p1 },
          { l: "P2", v: g.p2 },
          { l: "P3", v: g.p3 },
          { l: "Proy.", v: g.project },
        ].map((p) => (
          <span key={p.l} className="rounded-lg bg-mist py-2 text-center">
            <span className="block text-[9px] font-bold uppercase tracking-wider text-ink-400">{p.l}</span>
            <span className="block text-[13.5px] font-bold tabular" style={{ color: p.v === null ? "#7e8ca6" : s.color }}>
              {p.v === null ? "—" : p.v.toFixed(1).replace(".", ",")}
            </span>
          </span>
        ))}
      </div>
      <p className="mt-3.5 pl-2 font-display italic text-[15px] text-ink-600 leading-snug">«{g.comment}»</p>
      <div className="mt-3 pl-2">
        <Bar pct={fin * 10} color={s.color} h={6} />
      </div>
    </Card>
  );
}

/* ========================= TAREAS ========================= */

function TasksScreen({ meId }: { meId: string }) {
  const { homeworks, toggleDelivered, toast } = useStore();
  const [filter, setFilter] = useState<"todas" | "clase" | "casa">("todas");

  const mine = useMemo(
    () =>
      homeworks
        .filter((h) => h.groupId === "3B")
        .filter((h) => filter === "todas" || h.kind === filter)
        .sort((a, b) => Number(a.doneBy.includes(meId)) - Number(b.doneBy.includes(meId)) || a.due.localeCompare(b.due)),
    [homeworks, filter, meId]
  );

  const pending = mine.filter((h) => !h.doneBy.includes(meId)).length;

  return (
    <div className="screen-enter">
      <PageHead title="Tareas" subtitle={`${pending} pendientes · ${mine.length - pending} entregadas`} />
      <div className="grid lg:grid-cols-[300px_1fr] gap-5 items-start">
        <div className="lg:sticky lg:top-6 space-y-4">
          <Seg
            options={[
              { id: "todas", label: "Todas" },
              { id: "clase", label: "En clase" },
              { id: "casa", label: "Para casa" },
            ]}
            value={filter}
            onChange={setFilter}
          />
          <Card className="p-5">
            <SectionLabel>Progreso de entregas</SectionLabel>
            <div className="flex items-center gap-4">
              <Ring value={mine.length ? ((mine.length - pending) / mine.length) * 100 : 0} size={72} color="#177a52">
                <span className="font-display text-lg tabular">{mine.length ? Math.round(((mine.length - pending) / mine.length) * 100) : 0}%</span>
              </Ring>
              <p className="text-[13px] text-ink-600 leading-snug">
                {pending === 0 ? "Todo entregado. ¡A descansar!" : `Te faltan ${pending} entrega${pending === 1 ? "" : "s"} esta semana.`}
              </p>
            </div>
          </Card>
        </div>

        <div className="space-y-3">
          {mine.length === 0 && <Empty text="No hay tareas en esta sección." />}
          {mine.map((h) => {
            const s = subjectById(h.subjectId);
            const done = h.doneBy.includes(meId);
            const late = !done && isOverdue(h.due);
            return (
              <Card key={h.id} className={`p-4.5 p-5 ${done ? "opacity-65" : ""}`}>
                <div className="flex items-start gap-3.5">
                  <button
                    onClick={() => {
                      toggleDelivered(h.id, meId);
                      toast(done ? "Entrega retirada" : "¡Tarea entregada! Bien hecho.");
                    }}
                    aria-label={done ? "Marcar como pendiente" : "Marcar como entregada"}
                    className={`press mt-0.5 w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-300 ${
                      done ? "bg-ok border-ok" : "border-line hover:border-ok"
                    }`}
                  >
                    {done && (
                      <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path className="check-path" d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-[15px] font-bold leading-snug ${done ? "line-through decoration-2 decoration-ok/50" : ""}`}>{h.title}</p>
                    <p className="text-[12.5px] text-ink-400 mt-1 leading-snug">{h.desc}</p>
                    <div className="mt-3 flex items-center gap-2 flex-wrap">
                      <Chip color={s.color} bg={s.bg}>{s.name}</Chip>
                      <Chip color={h.kind === "clase" ? "#2b4b86" : "#a97e1c"} bg={h.kind === "clase" ? "#e2e9f5" : "#f8ecd4"}>
                        {h.kind === "clase" ? "En clase" : "Para casa"}
                      </Chip>
                      <Chip color={late ? "#c03b2e" : done ? "#177a52" : "#45566e"} bg={late ? "#f7e2de" : done ? "#dcf0e6" : "#d9e2f0"}>
                        {done ? "Entregada" : late ? `Venció · ${dueLabel(h.due)}` : `Vence · ${dueLabel(h.due)}`}
                      </Chip>
                      <span className="ml-auto">
                        <ISend className={`w-4 h-4 ${done ? "text-ok" : "text-ink-400"}`} />
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ========================= MATERIAS ========================= */

function SubjectsScreen() {
  const [sel, setSel] = useState<SubjectInfo | null>(null);
  const { toast } = useStore();

  if (sel) {
    const t = teacherById(sel.teacherId);
    const g = GRADES.find((x) => x.subjectId === sel.id);
    return (
      <div className="screen-enter">
        <PageHead title={sel.name} subtitle={`${sel.hoursWeek} h semanales · ${sel.room} · Grupo 3.º B`} onBack={() => setSel(null)} />
        <div className="grid lg:grid-cols-3 gap-5 items-start">
          <div className="pop-in rounded-xl p-6 text-white relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${sel.color}, ${sel.color}bb)` }}>
            <span className="absolute -right-10 -top-12 w-40 h-40 rounded-full bg-white/10" aria-hidden="true" />
            <p className="text-[11px] uppercase tracking-[0.18em] font-bold opacity-80">Avance del programa</p>
            <p className="font-display text-5xl tabular mt-1">{sel.progress}%</p>
            <div className="mt-3 h-1.5 rounded-full bg-white/25 overflow-hidden max-w-56">
              <span className="block h-full bg-white rounded-full bar-grow on" style={{ width: `${sel.progress}%` }} />
            </div>
            {g && (
              <p className="mt-4 text-sm opacity-90">
                Tu promedio actual: <strong className="font-display text-2xl tabular">{finalOf(g).toFixed(1).replace(".", ",")}</strong>
              </p>
            )}
            <p className="mt-4 text-[12.5px] opacity-80">{sel.days}</p>
          </div>

          <Card className="p-5">
            <SectionLabel>Tu docente</SectionLabel>
            <div className="flex items-center gap-3.5">
              <Avatar name={t.name} color={sel.color} size={54} />
              <div className="min-w-0">
                <p className="font-display text-xl leading-tight">{t.name}</p>
                <p className="text-[12.5px] text-ink-400">{t.email}</p>
                <p className="text-[12.5px] text-ink-400">Atención: {t.hours}</p>
              </div>
            </div>
            <p className="mt-3.5 text-[13px] text-ink-600 leading-snug">{t.bio}</p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button onClick={() => toast(`Correo redactado a ${t.email}`)} className={`${btnPrimary} !py-2.5 !text-[13px]`}>
                <IMail className="w-4 h-4" /> Escribir
              </button>
              <button onClick={() => toast(`Agendando tutoría con ${t.name}`)} className="press rounded-lg bg-mist border border-line font-bold text-[13px] py-2.5 flex items-center justify-center gap-2 hover:bg-line/60 transition-colors">
                <IPin className="w-4 h-4" /> Tutoría
              </button>
            </div>
          </Card>

          <Card className="p-5">
            <SectionLabel>Recursos del curso</SectionLabel>
            <div className="space-y-2.5">
              {sel.resources.map((r) => (
                <button key={r} onClick={() => toast(`Descargando «${r}»`)} className="press w-full flex items-center gap-3 rounded-lg border border-line bg-mist/60 px-3.5 py-2.5 text-[13px] font-bold text-ink-600 hover:border-navy-300 hover:text-navy-800 transition-colors">
                  <IDownload className="w-4 h-4 shrink-0" /> <span className="truncate">{r}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="screen-enter">
      <PageHead title="Mis materias" subtitle="8 asignaturas · 3.º B · toca una materia para ver el detalle" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SUBJECTS.map((s) => {
          const t = teacherById(s.teacherId);
          const g = GRADES.find((x) => x.subjectId === s.id);
          return (
            <Card key={s.id} onClick={() => setSel(s)} className="p-5">
              <div className="flex items-start justify-between">
                <span className="w-11 h-11 rounded-lg flex items-center justify-center" style={{ background: s.bg, color: s.color }}>
                  <IBook className="w-5 h-5" />
                </span>
                {g && (
                  <span className="font-display text-2xl tabular" style={{ color: s.color }}>
                    {finalOf(g).toFixed(1).replace(".", ",")}
                  </span>
                )}
              </div>
              <p className="mt-3 text-[15px] font-bold">{s.name}</p>
              <p className="text-[12.5px] text-ink-400">{t.name}</p>
              <p className="text-[12px] text-ink-400 mt-0.5">{s.days}</p>
              <div className="mt-3 flex items-center gap-2.5">
                <Bar pct={s.progress} color={s.color} h={5} />
                <span className="text-[11px] font-bold tabular text-ink-400 shrink-0">{s.progress}%</span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ========================= PERFIL ========================= */

function ProfileScreen({ me, onExit }: { me: Student; onExit: () => void }) {
  const { toast } = useStore();
  const [notif, setNotif] = useState(true);
  const [pin2fa, setPin2fa] = useState(true);
  const [transporte, setTransporte] = useState(false);
  const pct = Math.round((me.week.filter((d) => d === "P").length / Math.max(1, me.week.filter((d) => d !== "-").length)) * 100);

  return (
    <div className="screen-enter">
      <PageHead title="Mi perfil" subtitle="Datos personales, servicios y preferencias" />
      <div className="grid lg:grid-cols-3 gap-5 items-start">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <Avatar name={me.name} color={me.avatarColor} size={68} />
            <div>
              <p className="font-display text-2xl leading-tight">{me.name}</p>
              <p className="text-[13px] text-ink-400">3.º B · {me.code}</p>
              <p className="text-[12.5px] text-ink-400">Tutora: {me.guardian}</p>
            </div>
          </div>
          <div className="mt-5">
            <SectionLabel>Asistencia de la semana</SectionLabel>
            <div className="flex items-center gap-4">
              <Ring value={pct} size={72} color={pct === 100 ? "#177a52" : "#c99b2e"}>
                <span className="font-display text-lg tabular">{pct}%</span>
              </Ring>
              <div className="flex-1 flex justify-between">
                {me.week.map((d, i) => (
                  <span key={i} className="flex flex-col items-center gap-1.5">
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-bold ${
                        d === "P" ? "bg-ok-100 text-ok" : d === "T" ? "bg-warn-100 text-warn" : d === "A" ? "bg-danger-100 text-danger" : "bg-mist text-ink-400 border border-dashed border-line"
                      }`}
                    >
                      {d === "-" ? "·" : d}
                    </span>
                    <span className="text-[10px] font-bold text-ink-400">{WEEK_DAYS_SHORT[i]}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button onClick={() => toast("Boletín PDF descargado")} className="press rounded-lg border border-line bg-mist py-2.5 font-bold text-[13px] flex items-center justify-center gap-2 hover:border-navy-300 transition-colors">
              <IDownload className="w-4 h-4" /> Boletín PDF
            </button>
            <button onClick={onExit} className="press rounded-lg bg-navy-900 text-white py-2.5 font-bold text-[13px] flex items-center justify-center gap-2 hover:bg-navy-800 transition-colors">
              <ISwitch className="w-4 h-4" /> Cambiar perfil
            </button>
          </div>
        </Card>

        <Card className="p-6">
          <SectionLabel>Monedero · comedor y tienda</SectionLabel>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2.5">
              <IWallet className="w-5 h-5 text-gold-600" />
              <span className="font-display text-3xl tabular">$240.00</span>
            </span>
            <button onClick={() => toast("Solicitud de recarga enviada a tu tutora")} className="press rounded-full bg-gold-100 text-gold-600 font-bold text-[12px] px-4 py-2 hover:bg-gold-300/50 transition-colors">
              Recargar
            </button>
          </div>
          <p className="mt-2 text-[12px] text-ink-400">Último movimiento: menú del día · $65.00</p>

          <div className="mt-6">
            <SectionLabel>Biblioteca</SectionLabel>
            {[
              { b: "Crónica de una muerte anunciada", due: "vence en 4 días" },
              { b: "Breve historia del siglo XX", due: "vence en 11 días" },
            ].map((l) => (
              <div key={l.b} className="flex items-center gap-3 py-2.5 border-b border-line last:border-0">
                <IBookOpen className="w-5 h-5 text-plum shrink-0" />
                <span className="flex-1 min-w-0">
                  <span className="block text-[13px] font-bold truncate">{l.b}</span>
                  <span className="block text-[11.5px] text-ink-400">{l.due}</span>
                </span>
                <button onClick={() => toast(`Préstamo renovado: ${l.b}`)} className="press text-[12px] font-bold text-navy-700 bg-navy-50 rounded-full px-3 py-1.5 hover:bg-navy-100 transition-colors">
                  Renovar
                </button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <SectionLabel>Preferencias</SectionLabel>
          {[
            { label: "Notificaciones push", on: notif, set: () => setNotif(!notif) },
            { label: "PIN dinámico en el pase", on: pin2fa, set: () => setPin2fa(!pin2fa) },
            { label: "Aviso de transporte escolar", on: transporte, set: () => setTransporte(!transporte) },
          ].map((p) => (
            <div key={p.label} className="flex items-center justify-between gap-3">
              <span className="text-[13.5px] font-semibold">{p.label}</span>
              <Toggle on={p.on} onChange={p.set} label={p.label} />
            </div>
          ))}
          <p className="text-[12px] text-ink-400 leading-snug border-t border-line pt-4">
            ¿Algún dato incorrecto? Escríbenos a <strong className="text-navy-600">soporte@antares.edu</strong> y lo
            corregimos en el día.
          </p>
        </Card>
      </div>
    </div>
  );
}
