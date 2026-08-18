import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { IAlert, IClipboard, IGate, IQr, ISearch } from "../components/Icons";
import { PageHead, ToastHost, WebShell } from "../components/Shell";
import { Avatar, Card, Chip, Empty, Seg, SectionLabel, Sheet, btnPrimary, inputCls } from "../components/ui";
import { NOVEDAD_KIND_COLOR, SCHOOL, STUDENTS, TODAY_ISO, type NovedadKind, type Student } from "../data";
import { fmtLongDate, useNow } from "../hooks";
import { useStore } from "../store";
import { EntryLogList, ScannerCard } from "./Gate";

type Tab = "escaner" | "registro" | "novedades" | "credenciales";

const PORTERO = { name: "Carlos Mendoza", meta: "Portería · turno mañana", color: "#d2513f" };

export default function PorteriaApp({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState<Tab>("escaner");

  const go = (id: string) => {
    setTab(id as Tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <WebShell
      roleLabel="Portería"
      roleColor="#d2513f"
      userName={PORTERO.name}
      userMeta={PORTERO.meta}
      avatarColor={PORTERO.color}
      nav={[
        { id: "escaner", label: "Escáner de ingresos", Icon: IGate },
        { id: "registro", label: "Registro del día", Icon: IClipboard },
        { id: "novedades", label: "Novedades", Icon: IAlert },
        { id: "credenciales", label: "Credenciales QR", Icon: IQr },
      ]}
      active={tab}
      onNav={go}
      onExit={onExit}
    >
      {tab === "escaner" && <GateHome go={go} />}
      {tab === "registro" && <RegistroScreen />}
      {tab === "novedades" && <NovedadesScreen />}
      {tab === "credenciales" && <CredencialesScreen />}
      <ToastHost />
    </WebShell>
  );
}

/* ========================= ESCÁNER ========================= */

function GateHome({ go }: { go: (t: string) => void }) {
  const now = useNow(15000);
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
  const pendientes = novedades.filter((n) => n.status === "pendiente").length;

  return (
    <div className="screen-enter">
      <PageHead
        title="Control de acceso"
        subtitle={`${fmtLongDate(now)} · Puerta principal · cierre ${SCHOOL.gateClose}`}
        right={
          <button onClick={() => go("novedades")} className="press hidden sm:flex items-center gap-2 rounded-full bg-danger-100 text-danger text-[13px] font-bold px-4 py-2.5 hover:bg-danger hover:text-white transition-colors">
            <IAlert className="w-4 h-4" /> Reportar novedad
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Card className="p-4 text-center">
          <p className="font-display text-3xl tabular text-navy-800">{STUDENTS.length}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mt-1">Matrícula</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="font-display text-3xl tabular text-ok">{entries.length}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mt-1">En el colegio</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="font-display text-3xl tabular text-warn">{late}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mt-1">Tardanzas</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="font-display text-3xl tabular text-danger">{pendientes}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mt-1">Novedades abiertas</p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-5 items-start">
        <ScannerCard byUser={`${PORTERO.name} · Portería`} />
        <div className="space-y-5">
          <Card className="p-5">
            <SectionLabel>Instrucciones de puerta</SectionLabel>
            <ul className="space-y-2.5 text-[13px] text-ink-600 leading-snug">
              <li className="flex gap-2.5"><span className="w-1.5 h-1.5 rounded-full bg-gold-500 mt-1.5 shrink-0" /> El estudiante muestra su pase desde la app; valida QR y PIN.</li>
              <li className="flex gap-2.5"><span className="w-1.5 h-1.5 rounded-full bg-gold-500 mt-1.5 shrink-0" /> Después de las {SCHOOL.gateClose}, la entrada se marca como <strong>tarde</strong> automáticamente.</li>
              <li className="flex gap-2.5"><span className="w-1.5 h-1.5 rounded-full bg-gold-500 mt-1.5 shrink-0" /> Uniforme incompleto, retiros o incidentes: repórtalos en <strong>Novedades</strong>.</li>
            </ul>
          </Card>
          <Card className="p-5">
            <SectionLabel
              right={
                <button onClick={() => go("registro")} className="text-[12px] font-bold text-navy-500 hover:text-navy-700 transition-colors">
                  Ver todo
                </button>
              }
            >
              Últimas entradas
            </SectionLabel>
            {entries.length === 0 ? (
              <p className="text-[13px] text-ink-400 italic">Sin entradas todavía.</p>
            ) : (
              <ul className="space-y-2.5">
                {[...entries]
                  .sort((a, b) => b.e.time.localeCompare(a.e.time))
                  .slice(0, 5)
                  .map(({ s, e }) => (
                    <li key={s.id} className="flex items-center gap-3">
                      <Avatar name={s.name} color={s.avatarColor} size={30} />
                      <span className="flex-1 text-[13px] font-semibold truncate">{s.name}</span>
                      <span className="text-[12px] tabular text-ink-400">{e.time}</span>
                      <Chip color={e.status === "tarde" ? "#a9720d" : "#177a52"} bg={e.status === "tarde" ? "#f7ecd2" : "#dcf0e6"}>
                        {e.status === "tarde" ? "Tarde" : "OK"}
                      </Chip>
                    </li>
                  ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ========================= REGISTRO ========================= */

function RegistroScreen() {
  const [filter, setFilter] = useState<"todos" | "tarde">("todos");
  return (
    <div className="screen-enter">
      <PageHead title="Registro del día" subtitle="Todas las entradas validadas en portería, en tiempo real" />
      <div className="max-w-md mb-4">
        <Seg
          options={[
            { id: "todos", label: "Todos" },
            { id: "tarde", label: "Solo tardanzas" },
          ]}
          value={filter}
          onChange={setFilter}
        />
      </div>
      <EntryLogList filter={filter} />
    </div>
  );
}

/* ========================= NOVEDADES ========================= */

function NovedadesScreen() {
  const { novedades, addNovedad, toast } = useStore();
  const [studentId, setStudentId] = useState(STUDENTS[0].id);
  const [kind, setKind] = useState<NovedadKind>("Tardanza");
  const [note, setNote] = useState("");

  const submit = () => {
    if (!note.trim()) return;
    addNovedad({ studentId, kind, note: note.trim(), by: `${PORTERO.name} · Portería` });
    toast("Novedad enviada a Dirección");
    setNote("");
  };

  const kinds: NovedadKind[] = ["Tardanza", "Uniforme", "Salud", "Conducta", "Otro"];

  return (
    <div className="screen-enter">
      <PageHead title="Novedades de portería" subtitle="Reporta incidentes; Dirección los revisa al instante" />
      <div className="grid lg:grid-cols-[360px_1fr] gap-5 items-start">
        <Card className="p-5 lg:sticky lg:top-6">
          <SectionLabel>Reportar novedad</SectionLabel>
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400 mb-1.5">Estudiante</label>
              <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className={inputCls}>
                {STUDENTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} · 3.º {s.group.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400 mb-1.5">Tipo</label>
              <div className="flex flex-wrap gap-1.5">
                {kinds.map((k) => (
                  <button
                    key={k}
                    onClick={() => setKind(k)}
                    className={`press rounded-full px-3 py-1.5 text-[12px] font-bold border transition-all duration-200 ${
                      kind === k ? "text-white border-transparent" : "bg-mist border-line text-ink-600 hover:border-navy-300"
                    }`}
                    style={kind === k ? { background: NOVEDAD_KIND_COLOR[k] } : undefined}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400 mb-1.5">Descripción</label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="¿Qué ocurrió?" className={`${inputCls} resize-none`} />
            </div>
            <button onClick={submit} disabled={!note.trim()} className={`${btnPrimary} w-full`}>
              <IAlert className="w-4 h-4" /> Enviar a Dirección
            </button>
          </div>
        </Card>

        <div className="space-y-3">
          {novedades.length === 0 && <Empty text="No hay novedades reportadas." />}
          {novedades.map((n) => {
            const s = STUDENTS.find((x) => x.id === n.studentId);
            return (
              <Card key={n.id} className="p-5">
                <div className="flex items-center gap-2 flex-wrap">
                  <Chip color={NOVEDAD_KIND_COLOR[n.kind]} bg={`${NOVEDAD_KIND_COLOR[n.kind]}1a`}>{n.kind}</Chip>
                  <Chip
                    color={n.status === "pendiente" ? "#c03b2e" : "#177a52"}
                    bg={n.status === "pendiente" ? "#f7e2de" : "#dcf0e6"}
                  >
                    {n.status === "pendiente" ? "Pendiente" : "Atendida"}
                  </Chip>
                  <span className="ml-auto text-[12px] text-ink-400 tabular">
                    {new Date(n.at).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <div className="mt-3 flex items-start gap-3">
                  {s && <Avatar name={s.name} color={s.avatarColor} size={36} />}
                  <div className="min-w-0">
                    <p className="text-sm font-bold">
                      {s?.name} <span className="font-sans text-[11.5px] font-semibold text-ink-400">· 3.º {s?.group.slice(1)}</span>
                    </p>
                    <p className="text-[13px] text-ink-600 mt-0.5 leading-snug">{n.note}</p>
                    <p className="text-[11.5px] text-ink-400 mt-1.5">Reportado por {n.by}</p>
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

/* ========================= CREDENCIALES ========================= */

function CredencialesScreen() {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Student | null>(null);

  const list = STUDENTS.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()) || s.code.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="screen-enter">
      <PageHead title="Credenciales QR" subtitle="Consulta el pase digital de cualquier estudiante" />
      <div className="relative max-w-md mb-4">
        <ISearch className="w-4.5 h-4.5 w-[18px] h-[18px] absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o matrícula…" className={`${inputCls} !pl-10`} />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((s) => (
          <Card key={s.id} onClick={() => setSel(s)} className="p-5 flex items-center gap-3.5">
            <Avatar name={s.name} color={s.avatarColor} size={46} />
            <span className="min-w-0">
              <span className="block text-sm font-bold truncate">{s.name}</span>
              <span className="block text-[12px] text-ink-400 tabular">{s.code} · 3.º {s.group.slice(1)}</span>
            </span>
            <IQr className="w-5 h-5 text-navy-400 ml-auto shrink-0" />
          </Card>
        ))}
      </div>

      <Sheet open={Boolean(sel)} onClose={() => setSel(null)} title="Credencial del estudiante">
        {sel && (
          <div className="text-center">
            <Avatar name={sel.name} color={sel.avatarColor} size={72} />
            <p className="mt-3 font-display text-2xl">{sel.name}</p>
            <p className="text-[13px] text-ink-400">3.º {sel.group.slice(1)} · {sel.code}</p>
            <div className="mt-5 rounded-xl bg-white border-2 border-navy-100 p-4 w-fit mx-auto">
              <QRCodeSVG value={sel.code} size={190} level="M" fgColor="#12294a" bgColor="#ffffff" />
            </div>
            <p className="mt-4 text-[12.5px] text-ink-400">Tutor: {sel.guardian}</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}
