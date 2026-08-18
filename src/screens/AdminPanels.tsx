import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { IAlert, IBell, ICheck, ISearch, ITrash } from "../components/Icons";
import { PageHead } from "../components/Shell";
import { Avatar, Bar, Card, Chip, Empty, Seg, SectionLabel, Sheet, btnPrimary, inputCls } from "../components/ui";
import {
  GRADES, GROUP_STUDENTS, NEWS_TAG_COLOR, NOVEDAD_KIND_COLOR, SCHOOL, STUDENTS, SUBJECTS,
  TODAY_ISO, WEEK_DAYS_SHORT, finalOf,
  type NewsItem, type Student,
} from "../data";
import { useStore } from "../store";
import { EntryLogList } from "./Gate";

/* ========================= ESTADÍSTICAS ========================= */

export function StatsPanel() {
  const { attendance, novedades } = useStore();

  const entries = useMemo(
    () =>
      STUDENTS.flatMap((s) => {
        const e = attendance[s.id]?.[TODAY_ISO];
        return e ? [{ s, e }] : [];
      }),
    [attendance]
  );
  const late = entries.filter((x) => x.e.status === "tarde").length;
  const pctToday = Math.round((entries.length / STUDENTS.length) * 100);

  // asistencia semanal simulada por grupo (basada en las semanas de referencia)
  const weekData = WEEK_DAYS_SHORT.map((d, i) => {
    const present = STUDENTS.filter((s) => s.week[i] === "P" || s.week[i] === "T").length;
    return { d, present, pct: Math.round((present / STUDENTS.length) * 100) };
  });

  const groupPct = (["3A", "3B"] as const).map((g) => {
    const ids = GROUP_STUDENTS[g];
    const ok = ids
      .map((id) => STUDENTS.find((s) => s.id === id)!)
      .filter((s) => s.week.filter((x) => x === "P" || x === "T").length >= 3).length;
    return { g, pct: Math.round((ok / ids.length) * 100) };
  });

  const alertas = STUDENTS.filter((s) => {
    const bad = s.week.filter((x) => x === "A" || x === "T").length;
    return bad >= 1 && s.week.some((x) => x === "A");
  });
  const pendientes = novedades.filter((n) => n.status === "pendiente").length;

  return (
    <div className="screen-enter">
      <PageHead title="Panel de dirección" subtitle={`${SCHOOL.name} · ${SCHOOL.term} ${SCHOOL.year} · datos en vivo de portería`} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Card className="p-5">
          <p className="font-display text-4xl tabular text-navy-800">{STUDENTS.length}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mt-1">Estudiantes activos</p>
        </Card>
        <Card className="p-5">
          <p className="font-display text-4xl tabular text-ok">{entries.length}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mt-1">En el colegio ahora</p>
        </Card>
        <Card className="p-5">
          <p className="font-display text-4xl tabular text-warn">{late}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mt-1">Tardanzas de hoy</p>
        </Card>
        <Card className="p-5">
          <p className="font-display text-4xl tabular text-danger">{pendientes}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mt-1">Novedades por atender</p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-5 items-start mb-5">
        <Card className="p-5 lg:col-span-2">
          <SectionLabel
            right={<span className="text-[11px] font-bold text-ink-400">Asistencia media {pctToday}%</span>}
          >
            Asistencia de la semana
          </SectionLabel>
          <div className="flex items-end gap-3 h-40 pt-4">
            {weekData.map((w, i) => (
              <div key={w.d} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-bold tabular text-ink-600">{w.pct}%</span>
                <div className="w-full max-w-14 rounded-t-lg bg-line/60 h-full flex items-end overflow-hidden">
                  <div
                    className="w-full rounded-t-lg bar-grow on origin-bottom transition-transform"
                    style={{
                      height: `${w.pct}%`,
                      background: i === (new Date().getDay() + 6) % 7 ? "#c99b2e" : "#2f5aa8",
                      transform: "scaleY(1)",
                      transformOrigin: "bottom",
                    }}
                  />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-400">{w.d}</span>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <SectionLabel>Asistencia por grupo</SectionLabel>
            {groupPct.map((x) => (
              <div key={x.g} className="mb-3 last:mb-0">
                <div className="flex justify-between text-[12.5px] font-bold mb-1.5">
                  <span>3.º {x.g.slice(1)}</span>
                  <span className="tabular text-ink-600">{x.pct}%</span>
                </div>
                <Bar pct={x.pct} color={x.g === "3B" ? "#2f5aa8" : "#0f7490"} h={8} />
              </div>
            ))}
          </Card>
          <Card className="p-5">
            <SectionLabel>Alertas de asistencia</SectionLabel>
            {alertas.length === 0 ? (
              <p className="text-[13px] text-ink-400 italic">Sin alertas esta semana.</p>
            ) : (
              <ul className="space-y-2.5">
                {alertas.map((s) => (
                  <li key={s.id} className="flex items-center gap-3">
                    <Avatar name={s.name} color={s.avatarColor} size={30} />
                    <span className="flex-1 min-w-0">
                      <span className="block text-[13px] font-bold truncate">{s.name}</span>
                      <span className="block text-[11px] text-ink-400">3.º {s.group.slice(1)}</span>
                    </span>
                    <Chip color="#c03b2e" bg="#f7e2de">
                      {s.week.filter((x) => x === "A" || x === "T").length} incidencia(s)
                    </Chip>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <SectionLabel>Entradas registradas en portería · hoy</SectionLabel>
      <EntryLogList />
    </div>
  );
}

/* ========================= NOVEDADES ========================= */

export function NovedadesPanel() {
  const { novedades, resolveNovedad, toast } = useStore();
  const [filter, setFilter] = useState<"todas" | "pendiente" | "atendida">("todas");

  const list = novedades.filter((n) => filter === "todas" || n.status === filter);

  return (
    <div className="screen-enter">
      <PageHead
        title="Novedades de portería"
        subtitle="Reportes del personal de acceso; marca cada caso como atendido"
      />
      <div className="max-w-md mb-4">
        <Seg
          options={[
            { id: "todas", label: "Todas" },
            { id: "pendiente", label: "Pendientes" },
            { id: "atendida", label: "Atendidas" },
          ]}
          value={filter}
          onChange={setFilter}
        />
      </div>
      {list.length === 0 ? (
        <Empty text="No hay novedades en esta categoría." />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {list.map((n) => {
            const s = STUDENTS.find((x) => x.id === n.studentId);
            return (
              <Card key={n.id} className="p-5">
                <div className="flex items-center gap-2 flex-wrap">
                  <Chip color={NOVEDAD_KIND_COLOR[n.kind]} bg={`${NOVEDAD_KIND_COLOR[n.kind]}1a`}>{n.kind}</Chip>
                  <Chip color={n.status === "pendiente" ? "#c03b2e" : "#177a52"} bg={n.status === "pendiente" ? "#f7e2de" : "#dcf0e6"}>
                    {n.status === "pendiente" ? "Pendiente" : "Atendida"}
                  </Chip>
                  <span className="ml-auto text-[12px] text-ink-400 tabular">
                    {new Date(n.at).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <div className="mt-3 flex items-start gap-3">
                  {s && <Avatar name={s.name} color={s.avatarColor} size={38} />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">
                      {s?.name} <span className="font-sans text-[11.5px] font-semibold text-ink-400">· 3.º {s?.group.slice(1)}</span>
                    </p>
                    <p className="text-[13px] text-ink-600 mt-0.5 leading-snug">{n.note}</p>
                    <p className="text-[11.5px] text-ink-400 mt-1.5">{n.by}</p>
                  </div>
                </div>
                {n.status === "pendiente" && (
                  <button
                    onClick={() => {
                      resolveNovedad(n.id);
                      toast("Novedad marcada como atendida");
                    }}
                    className={`${btnPrimary} mt-4 w-full !bg-ok hover:!bg-[#12603f]`}
                  >
                    <ICheck className="w-4 h-4" /> Marcar atendida
                  </button>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ========================= NOTICIAS ========================= */

export function NewsPanel() {
  const { news, publishNews, removeNews, toast } = useStore();
  const [tag, setTag] = useState<NewsItem["tag"]>("Institucional");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const submit = () => {
    if (!title.trim() || !body.trim()) return;
    publishNews({ title: title.trim(), body: body.trim(), tag });
    toast("Noticia publicada · ya aparece en el banner de los estudiantes");
    setTitle("");
    setBody("");
  };

  const tags: NewsItem["tag"][] = ["Institucional", "Académico", "Cultural", "Deportivo"];

  return (
    <div className="screen-enter">
      <PageHead title="Noticias de la semana" subtitle="Lo que publiques aquí rota en el banner del inicio estudiantil" />
      <div className="grid lg:grid-cols-[380px_1fr] gap-5 items-start">
        <Card className="p-5 lg:sticky lg:top-6">
          <SectionLabel>Publicar noticia</SectionLabel>
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400 mb-1.5">Categoría</label>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTag(t)}
                    className={`press rounded-full px-3 py-1.5 text-[12px] font-bold border transition-all duration-200 ${
                      tag === t ? "text-white border-transparent" : "bg-mist border-line text-ink-600 hover:border-navy-300"
                    }`}
                    style={tag === t ? { background: NEWS_TAG_COLOR[t] } : undefined}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titular" className={inputCls} />
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} placeholder="Texto breve para el banner…" className={`${inputCls} resize-none`} />
            <button onClick={submit} disabled={!title.trim() || !body.trim()} className={`${btnPrimary} w-full`}>
              <IBell className="w-4 h-4" /> Publicar ahora
            </button>
          </div>
        </Card>

        <div className="space-y-3">
          {news.map((n) => (
            <Card key={n.id} className="p-5">
              <div className="flex items-center gap-2">
                <Chip color={NEWS_TAG_COLOR[n.tag]} bg={`${NEWS_TAG_COLOR[n.tag]}1a`}>{n.tag}</Chip>
                <span className="text-[12px] text-ink-400">{n.date}</span>
                <button
                  onClick={() => {
                    removeNews(n.id);
                    toast("Noticia retirada del banner");
                  }}
                  className="press ml-auto w-8 h-8 rounded-md flex items-center justify-center text-ink-400 hover:bg-danger-100 hover:text-danger transition-colors"
                  aria-label="Eliminar noticia"
                >
                  <ITrash className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-2 text-[15px] font-bold">{n.title}</p>
              <p className="text-[13px] text-ink-600 mt-1 leading-snug">{n.body}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ========================= DIRECTORIO ========================= */

export function DirectoryPanel() {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Student | null>(null);

  const list = STUDENTS.filter(
    (s) => s.name.toLowerCase().includes(q.toLowerCase()) || s.code.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="screen-enter">
      <PageHead title="Directorio de estudiantes" subtitle={`${STUDENTS.length} estudiantes · 3.º A y 3.º B`} />
      <div className="relative max-w-md mb-4">
        <ISearch className="w-[18px] h-[18px] absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o matrícula…" className={`${inputCls} !pl-10`} />
      </div>

      <Card className="overflow-hidden">
        <div className="hidden sm:grid grid-cols-[1fr_110px_70px_150px_120px] gap-3 px-5 py-3 bg-navy-950 text-navy-200 text-[10px] font-bold uppercase tracking-[0.16em]">
          <span>Estudiante</span>
          <span>Matrícula</span>
          <span>Grupo</span>
          <span>Tutor</span>
          <span>Semana</span>
        </div>
        <ul className="divide-y divide-line">
          {list.map((s) => (
            <li key={s.id}>
              <button
                onClick={() => setSel(s)}
                className="w-full grid sm:grid-cols-[1fr_110px_70px_150px_120px] gap-3 items-center px-5 py-3 text-left hover:bg-mist/70 transition-colors"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Avatar name={s.name} color={s.avatarColor} size={36} />
                  <span className="text-sm font-bold truncate">{s.name}</span>
                </span>
                <span className="text-[12.5px] tabular text-ink-600">{s.code}</span>
                <span className="text-[12.5px] font-bold text-ink-600">3.º {s.group.slice(1)}</span>
                <span className="text-[12.5px] text-ink-400 truncate">{s.guardian}</span>
                <span className="flex gap-1">
                  {s.week.map((d, i) => (
                    <span
                      key={i}
                      className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center ${
                        d === "P" ? "bg-ok-100 text-ok" : d === "T" ? "bg-warn-100 text-warn" : d === "A" ? "bg-danger-100 text-danger" : d === "J" ? "bg-info-100 text-info" : "bg-mist text-ink-400 border border-dashed border-line"
                      }`}
                    >
                      {d === "-" ? "·" : d}
                    </span>
                  ))}
                </span>
              </button>
            </li>
          ))}
          {list.length === 0 && (
            <li className="px-5 py-8 text-center font-display italic text-lg text-ink-400">Sin resultados.</li>
          )}
        </ul>
      </Card>

      <Sheet open={Boolean(sel)} onClose={() => setSel(null)} title="Expediente del estudiante">
        {sel && <StudentFile s={sel} />}
      </Sheet>
    </div>
  );
}

function StudentFile({ s }: { s: Student }) {
  const grades = GRADES.filter((g) => SUBJECTS.some((x) => x.id === g.subjectId));
  const avg = grades.reduce((a, g) => a + finalOf(g), 0) / grades.length;

  return (
    <div>
      <div className="flex items-center gap-4">
        <Avatar name={s.name} color={s.avatarColor} size={64} />
        <div>
          <p className="font-display text-2xl leading-tight">{s.name}</p>
          <p className="text-[13px] text-ink-400">3.º {s.group.slice(1)} · {s.code}</p>
          <p className="text-[12.5px] text-ink-400">{s.guardian}</p>
        </div>
        <Chip color="#a97e1c" bg="#f8efce" className="ml-auto">Prom. {avg.toFixed(1).replace(".", ",")}</Chip>
      </div>

      <div className="mt-5 rounded-xl bg-white border-2 border-navy-100 p-4 w-fit mx-auto">
        <QRCodeSVG value={s.code} size={170} level="M" fgColor="#12294a" bgColor="#ffffff" />
        <p className="text-center text-[11px] font-bold uppercase tracking-widest text-ink-400 mt-2">Pase de acceso</p>
      </div>

      <div className="mt-5">
        <SectionLabel>Asistencia de la semana</SectionLabel>
        <div className="flex justify-between">
          {s.week.map((d, i) => (
            <span key={i} className="flex flex-col items-center gap-1.5">
              <span
                className={`w-10 h-10 rounded-full flex items-center justify-center text-[12px] font-bold ${
                  d === "P" ? "bg-ok-100 text-ok" : d === "T" ? "bg-warn-100 text-warn" : d === "A" ? "bg-danger-100 text-danger" : d === "J" ? "bg-info-100 text-info" : "bg-mist text-ink-400 border border-dashed border-line"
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
  );
}
