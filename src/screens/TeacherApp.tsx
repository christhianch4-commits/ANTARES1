import { useMemo, useState } from "react";
import {
  IBook, ICalendar, IClipboard, IPen, ISend, IUsers,
} from "../components/Icons";
import { PageHead, ToastHost, WebShell } from "../components/Shell";
import { Avatar, Bar, Card, Chip, Empty, Seg, SectionLabel, btnPrimary, inputCls } from "../components/ui";
import {
  CURRENT, GRADES, GROUP_STUDENTS, STUDENTS, TEACHER_SCHEDULE, TEACHERS, TODAY_ISO,
  WEEK_DAYS_SHORT, finalOf, subjectById,
  type Group, type HomeworkKind, type Student,
} from "../data";
import { dueLabel, fmtISOShort, fmtLongDate, isOverdue, useNow } from "../hooks";
import { useStore } from "../store";

type Tab = "cursos" | "bitacora" | "tareas" | "agenda" | "perfil";

export default function TeacherApp({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState<Tab>("cursos");
  const me = TEACHERS.find((t) => t.id === CURRENT.teacherId)!;

  const go = (id: string) => {
    setTab(id as Tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <WebShell
      roleLabel="Docente"
      roleColor="#177a52"
      userName={me.name}
      userMeta="Matemáticas · 3.º A y 3.º B"
      avatarColor={me.color}
      nav={[
        { id: "cursos", label: "Mis cursos", Icon: IBook },
        { id: "bitacora", label: "Bitácora del día", Icon: IClipboard },
        { id: "tareas", label: "Tareas", Icon: ISend },
        { id: "agenda", label: "Mi agenda", Icon: ICalendar },
        { id: "perfil", label: "Perfil", Icon: IUsers },
      ]}
      active={tab}
      onNav={go}
      onExit={onExit}
      mobileIds={["cursos", "bitacora", "tareas", "agenda", "perfil"]}
    >
      {tab === "cursos" && <CoursesScreen />}
      {tab === "bitacora" && <LogScreen />}
      {tab === "tareas" && <TeacherTasksScreen />}
      {tab === "agenda" && <AgendaScreen />}
      {tab === "perfil" && <TeacherProfile onExit={onExit} />}
      <ToastHost />
    </WebShell>
  );
}

/* ========================= CURSOS ========================= */

function CoursesScreen() {
  const [group, setGroup] = useState<Group>("3B");
  const { attendance, recordAttendance, toast } = useStore();
  const now = useNow(30000);
  const me = TEACHERS.find((t) => t.id === CURRENT.teacherId)!;

  const students = GROUP_STUDENTS[group].map((id) => STUDENTS.find((s) => s.id === id)!) as Student[];
  const slotsToday = TEACHER_SCHEDULE.filter((s) => s.group === group && s.day === ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"][(new Date().getDay() + 6) % 7]);

  const avgGroup = students.reduce((a, s) => a + (GRADES.find((g) => g.subjectId === "mate") ? finalOf(GRADES.find((g) => g.subjectId === "mate")!) : 0), 0) / students.length;
  const presentToday = students.filter((s) => attendance[s.id]?.[TODAY_ISO]).length;

  const setAtt = (s: Student, status: "presente" | "tarde") => {
    recordAttendance(s.id, status, me.name);
    toast(`${s.name.split(" ")[0]} registrado como ${status === "tarde" ? "tarde" : "presente"}`);
  };

  return (
    <div className="screen-enter">
      <PageHead title="Mis cursos" subtitle={`${me.subject} · ${fmtLongDate(now)}`} />
      <div className="grid sm:grid-cols-2 gap-4 mb-5">
        {(["3A", "3B"] as Group[]).map((g) => (
          <button
            key={g}
            onClick={() => setGroup(g)}
            className={`press lift rounded-xl border-2 p-5 text-left transition-all duration-300 ${
              group === g ? "border-gold-500 bg-gold-100/50 shadow-[0_12px_28px_-16px_rgba(201,155,46,0.7)]" : "border-line bg-card hover:border-navy-300"
            }`}
            aria-pressed={group === g}
          >
            <div className="flex items-center justify-between">
              <p className="font-display text-2xl">3.º {g.slice(1)}</p>
              <Chip color="#2f5aa8" bg="#e3ebf7">{GROUP_STUDENTS[g].length} estudiantes</Chip>
            </div>
            <p className="text-[12.5px] text-ink-400 mt-1">
              {g === "3B" ? "Aula 204 · Lun a Vie" : "Aula 203 · Lun y Mié"}
            </p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        <Card className="p-4 text-center">
          <p className="font-display text-3xl tabular text-navy-800">{presentToday}/{students.length}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mt-1">En el colegio hoy</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="font-display text-3xl tabular text-navy-800">8,1</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mt-1">Promedio del grupo</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="font-display text-3xl tabular text-navy-800">{slotsToday.length}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mt-1">Clases hoy</p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-line bg-navy-950 text-white flex items-center justify-between flex-wrap gap-2">
          <p className="font-display text-xl">Lista de 3.º {group.slice(1)} · pase de lista</p>
          <p className="text-[12px] text-navy-300">Los registros de portería aparecen automáticamente</p>
        </div>
        <ul className="divide-y divide-line">
          {students.map((s) => {
            const att = attendance[s.id]?.[TODAY_ISO];
            const g = GRADES.find((x) => x.subjectId === "mate");
            return (
              <li key={s.id} className="px-5 py-3.5 flex items-center gap-3.5 hover:bg-mist/60 transition-colors">
                <Avatar name={s.name} color={s.avatarColor} size={40} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{s.name}</p>
                  <p className="text-[11.5px] text-ink-400">{s.code} · {s.guardian}</p>
                </div>
                <span className="hidden sm:flex flex-col items-center mr-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-ink-400">Mate</span>
                  <span className="font-display text-lg tabular text-navy-800">{g ? finalOf(g).toFixed(1).replace(".", ",") : "—"}</span>
                </span>
                {att ? (
                  <Chip color={att.status === "tarde" ? "#a9720d" : "#177a52"} bg={att.status === "tarde" ? "#f7ecd2" : "#dcf0e6"} className="shrink-0">
                    {att.status === "tarde" ? "Tarde" : "Presente"} · {att.time}
                  </Chip>
                ) : (
                  <span className="flex gap-1.5 shrink-0">
                    <button onClick={() => setAtt(s, "presente")} className="press rounded-lg bg-ok-100 text-ok font-bold text-[12px] px-3 py-2 hover:bg-ok hover:text-white transition-colors">
                      P
                    </button>
                    <button onClick={() => setAtt(s, "tarde")} className="press rounded-lg bg-warn-100 text-warn font-bold text-[12px] px-3 py-2 hover:bg-warn hover:text-white transition-colors">
                      T
                    </button>
                    <button onClick={() => toast(`${s.name.split(" ")[0]} marcado ausente (notificado a dirección)`)} className="press rounded-lg bg-danger-100 text-danger font-bold text-[12px] px-3 py-2 hover:bg-danger hover:text-white transition-colors">
                      A
                    </button>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
      <p className="mt-3 text-[12px] text-ink-400">
        Semana de referencia: {students[0]?.week.map((d, i) => `${WEEK_DAYS_SHORT[i]}:${d}`).join(" · ")}
      </p>
    </div>
  );
}

/* ========================= BITÁCORA ========================= */

function LogScreen() {
  const { logs, addLog, toast } = useStore();
  const [group, setGroup] = useState<Group>("3B");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");

  const submit = () => {
    if (!title.trim()) return;
    addLog({ groupId: group, subjectId: "mate", date: TODAY_ISO, title: title.trim(), detail: detail.trim() || "Actividad registrada en clase." });
    toast("Actividad registrada en la bitácora");
    setTitle("");
    setDetail("");
  };

  return (
    <div className="screen-enter">
      <PageHead title="Bitácora del día" subtitle="Registra lo trabajado en cada grupo; queda visible para dirección" />
      <div className="grid lg:grid-cols-[360px_1fr] gap-5 items-start">
        <Card className="p-5 lg:sticky lg:top-6">
          <SectionLabel>Nueva actividad</SectionLabel>
          <div className="space-y-3">
            <Seg
              options={[
                { id: "3A", label: "3.º A" },
                { id: "3B", label: "3.º B" },
              ]}
              value={group}
              onChange={setGroup}
            />
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tema de la clase" className={inputCls} />
            <textarea
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Detalle: ejercicios, acuerdos, material…"
              rows={3}
              className={`${inputCls} resize-none`}
            />
            <button onClick={submit} disabled={!title.trim()} className={`${btnPrimary} w-full`}>
              <IPen className="w-4 h-4" /> Registrar actividad
            </button>
          </div>
        </Card>

        <div className="space-y-3">
          {logs.length === 0 && <Empty text="Aún no hay actividades registradas." />}
          {logs.map((l) => {
            const s = subjectById(l.subjectId);
            return (
              <Card key={l.id} className="p-5">
                <div className="flex items-center gap-2 flex-wrap">
                  <Chip color={s.color} bg={s.bg}>{s.name}</Chip>
                  <Chip color="#2f5aa8" bg="#e3ebf7">3.º {l.groupId.slice(1)}</Chip>
                  <span className="ml-auto text-[12px] font-bold text-ink-400 tabular">{l.date === TODAY_ISO ? "Hoy" : fmtISOShort(l.date)}</span>
                </div>
                <p className="mt-2.5 text-[15px] font-bold">{l.title}</p>
                <p className="text-[13px] text-ink-600 mt-1 leading-snug">{l.detail}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ========================= TAREAS ========================= */

function TeacherTasksScreen() {
  const { homeworks, addHomework, toast } = useStore();
  const [group, setGroup] = useState<Group>("3B");
  const [kind, setKind] = useState<HomeworkKind>("casa");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [due, setDue] = useState(TODAY_ISO);

  const mine = useMemo(() => homeworks.filter((h) => h.subjectId === "mate").sort((a, b) => b.due.localeCompare(a.due)), [homeworks]);

  const submit = () => {
    if (!title.trim()) return;
    addHomework({ groupId: group, subjectId: "mate", title: title.trim(), desc: desc.trim() || "Asignada desde la app docente.", due, kind });
    toast(`Tarea enviada a 3.º ${group.slice(1)} · aparece al instante en la app de los estudiantes`);
    setTitle("");
    setDesc("");
  };

  return (
    <div className="screen-enter">
      <PageHead title="Tareas asignadas" subtitle="Envía trabajo para clase o para casa y sigue las entregas" />
      <div className="grid lg:grid-cols-[360px_1fr] gap-5 items-start">
        <Card className="p-5 lg:sticky lg:top-6">
          <SectionLabel>Enviar nueva tarea</SectionLabel>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <Seg
                options={[
                  { id: "3A", label: "3.º A" },
                  { id: "3B", label: "3.º B" },
                ]}
                value={group}
                onChange={setGroup}
              />
              <Seg
                options={[
                  { id: "clase", label: "Clase" },
                  { id: "casa", label: "Casa" },
                ]}
                value={kind}
                onChange={setKind}
              />
            </div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título de la tarea" className={inputCls} />
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Indicaciones para los estudiantes" rows={3} className={`${inputCls} resize-none`} />
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400 mb-1.5">Fecha de entrega</label>
              <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={inputCls} />
            </div>
            <button onClick={submit} disabled={!title.trim()} className={`${btnPrimary} w-full`}>
              <ISend className="w-4 h-4" /> Enviar a 3.º {group.slice(1)}
            </button>
          </div>
        </Card>

        <div className="space-y-3">
          {mine.length === 0 && <Empty text="Todavía no has asignado tareas." />}
          {mine.map((h) => {
            const total = GROUP_STUDENTS[h.groupId].length;
            const done = h.doneBy.length;
            const pct = total ? (done / total) * 100 : 0;
            const late = isOverdue(h.due) && done < total;
            return (
              <Card key={h.id} className="p-5">
                <div className="flex items-center gap-2 flex-wrap">
                  <Chip color="#2f5aa8" bg="#e3ebf7">3.º {h.groupId.slice(1)}</Chip>
                  <Chip color={h.kind === "clase" ? "#177a52" : "#a97e1c"} bg={h.kind === "clase" ? "#dcf0e6" : "#f8ecd4"}>
                    {h.kind === "clase" ? "En clase" : "Para casa"}
                  </Chip>
                  <Chip color={late ? "#c03b2e" : "#45566e"} bg={late ? "#f7e2de" : "#d9e2f0"}>
                    {late ? "Vencida" : `Vence · ${dueLabel(h.due)}`}
                  </Chip>
                </div>
                <p className="mt-2.5 text-[15px] font-bold">{h.title}</p>
                <p className="text-[13px] text-ink-600 mt-1 leading-snug">{h.desc}</p>
                <div className="mt-3.5 flex items-center gap-3">
                  <Bar pct={pct} color={pct === 100 ? "#177a52" : "#2f5aa8"} h={7} />
                  <span className="text-[12.5px] font-bold tabular text-ink-600 shrink-0">
                    {done}/{total} entregas
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ========================= AGENDA ========================= */

function AgendaScreen() {
  const now = useNow(60000);
  const days = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];
  const today = days[(now.getDay() + 6) % 7];

  return (
    <div className="screen-enter">
      <PageHead title="Mi agenda semanal" subtitle="Horario de clases de Matemáticas · 3.º A y 3.º B" />
      <Card className="overflow-hidden">
        <ul className="divide-y divide-line">
          {days.map((d) => {
            const slots = TEACHER_SCHEDULE.filter((s) => s.day === d);
            const isToday = d === today;
            return (
              <li key={d} className={`px-5 py-4 flex items-center gap-4 ${isToday ? "bg-gold-100/40" : ""}`}>
                <span className={`w-24 shrink-0 font-display text-lg ${isToday ? "text-gold-600" : "text-ink-900"}`}>
                  {d}
                  {isToday && <span className="block text-[10px] font-sans font-bold uppercase tracking-wider text-gold-600">Hoy</span>}
                </span>
                {slots.length === 0 ? (
                  <span className="font-display italic text-lg text-ink-400">Sin clases programadas</span>
                ) : (
                  <div className="flex gap-2.5 flex-wrap">
                    {slots.map((s, i) => (
                      <span key={i} className="rounded-lg border border-line bg-mist/70 px-3.5 py-2">
                        <span className="block text-[12px] font-bold tabular text-navy-800">
                          {s.time} – {s.end}
                        </span>
                        <span className="block text-[11px] text-ink-400">
                          3.º {s.group.slice(1)} · {s.room}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}

/* ========================= PERFIL ========================= */

function TeacherProfile({ onExit }: { onExit: () => void }) {
  const me = TEACHERS.find((t) => t.id === CURRENT.teacherId)!;
  const { toast } = useStore();

  return (
    <div className="screen-enter">
      <PageHead title="Mi perfil" subtitle="Información docente y accesos" />
      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <Avatar name={me.name} color={me.color} size={64} />
            <div>
              <p className="font-display text-2xl leading-tight">{me.name}</p>
              <p className="text-[13px] text-ink-400">{me.subject}</p>
            </div>
          </div>
          <p className="mt-4 text-[13.5px] text-ink-600 leading-snug">{me.bio}</p>
          <p className="mt-4 text-[12.5px] text-ink-400">
            {me.email}
            <br />
            Horas de atención: {me.hours}
          </p>
        </Card>
        <Card className="p-6">
          <SectionLabel>Mis grupos</SectionLabel>
          {(["3A", "3B"] as Group[]).map((g) => (
            <div key={g} className="flex items-center justify-between py-2.5 border-b border-line last:border-0">
              <span className="text-sm font-bold">3.º {g.slice(1)} · Matemáticas</span>
              <Chip color="#2f5aa8" bg="#e3ebf7">{GROUP_STUDENTS[g].length} estudiantes</Chip>
            </div>
          ))}
        </Card>
        <Card className="p-6">
          <SectionLabel>Acciones rápidas</SectionLabel>
          <div className="space-y-2.5">
            <button onClick={() => toast("Reporte de calificaciones generado")} className="press w-full rounded-lg border border-line bg-mist/60 px-4 py-3 text-[13px] font-bold hover:border-navy-300 transition-colors">
              Generar reporte de calificaciones
            </button>
            <button onClick={() => toast("Mensaje enviado a las familias de 3.º B")} className="press w-full rounded-lg border border-line bg-mist/60 px-4 py-3 text-[13px] font-bold hover:border-navy-300 transition-colors">
              Mensaje a familias
            </button>
            <button onClick={onExit} className="press w-full rounded-lg bg-navy-900 text-white px-4 py-3 text-[13px] font-bold hover:bg-navy-800 transition-colors">
              Cerrar sesión
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
