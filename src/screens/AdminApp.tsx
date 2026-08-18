import { useState } from "react";
import CalendarView from "../components/Calendar";
import { IAlert, IBell, ICalendar, IGrades, IUsers } from "../components/Icons";
import { PageHead, ToastHost, WebShell } from "../components/Shell";
import { useStore } from "../store";
import { DirectoryPanel, NewsPanel, NovedadesPanel, StatsPanel } from "./AdminPanels";

type Tab = "datos" | "novedades" | "calendario" | "noticias" | "alumnos";

export default function AdminApp({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState<Tab>("datos");
  const { addEvent, removeEvent, events, novedades } = useStore();
  const pendientes = novedades.filter((n) => n.status === "pendiente").length;

  const go = (id: string) => {
    setTab(id as Tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <WebShell
      roleLabel="Dirección"
      roleColor="#c99b2e"
      userName="Lic. Mariana Vega"
      userMeta="Dirección general"
      avatarColor="#a97e1c"
      nav={[
        { id: "datos", label: "Panel de datos", Icon: IGrades },
        { id: "novedades", label: `Novedades${pendientes ? ` · ${pendientes}` : ""}`, Icon: IAlert },
        { id: "calendario", label: "Calendario", Icon: ICalendar },
        { id: "noticias", label: "Noticias", Icon: IBell },
        { id: "alumnos", label: "Alumnos", Icon: IUsers },
      ]}
      active={tab}
      onNav={go}
      onExit={onExit}
    >
      {tab === "datos" && <StatsPanel />}
      {tab === "novedades" && <NovedadesPanel />}
      {tab === "calendario" && (
        <div className="screen-enter">
          <PageHead
            title="Calendario institucional"
            subtitle="Publica actividades: se reflejan al instante en la app de estudiantes y docentes"
          />
          <CalendarView events={events} editable onAdd={addEvent} onRemove={removeEvent} />
        </div>
      )}
      {tab === "noticias" && <NewsPanel />}
      {tab === "alumnos" && <DirectoryPanel />}
      <ToastHost />
    </WebShell>
  );
}
