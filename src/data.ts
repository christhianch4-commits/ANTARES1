export type Role = "estudiante" | "docente" | "direccion" | "porteria";
export type Group = "3A" | "3B";
export type AttendanceStatus = "presente" | "tarde";
export type EventCat = "académico" | "deportivo" | "cultural" | "institucional";
export type NovedadKind = "Tardanza" | "Uniforme" | "Salud" | "Conducta" | "Otro";

export interface Student {
  id: string;
  name: string;
  group: Group;
  code: string;
  guardian: string;
  avatarColor: string;
  week: ("P" | "T" | "A" | "J" | "-")[];
}

export interface Teacher {
  id: string;
  name: string;
  subject: string;
  email: string;
  hours: string;
  bio: string;
  color: string;
}

export interface SubjectInfo {
  id: string;
  name: string;
  teacherId: string;
  color: string;
  bg: string;
  room: string;
  days: string;
  hoursWeek: number;
  progress: number;
  resources: string[];
}

export interface GradeRow {
  subjectId: string;
  p1: number;
  p2: number;
  p3: number | null;
  project: number | null;
  comment: string;
}

export type HomeworkKind = "clase" | "casa";
export interface Homework {
  id: string;
  groupId: Group;
  subjectId: string;
  title: string;
  desc: string;
  due: string;
  kind: HomeworkKind;
  doneBy: string[];
}

export interface ActivityLog {
  id: string;
  groupId: Group;
  subjectId: string;
  date: string;
  title: string;
  detail: string;
}

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  cat: EventCat;
  detail: string;
}

export interface NewsItem {
  id: string;
  title: string;
  body: string;
  tag: "Académico" | "Institucional" | "Cultural" | "Deportivo";
  date: string;
}

export interface Novedad {
  id: string;
  studentId: string;
  kind: NovedadKind;
  note: string;
  at: string;
  by: string;
  status: "pendiente" | "atendida";
}

export interface AttendanceEntry {
  time: string;
  status: AttendanceStatus;
  by: string;
}

/* ---------------- escuela ---------------- */

export const SCHOOL = {
  name: "Colegio Antares",
  short: "Antares",
  motto: "Ad astra · Excelencia desde 1987",
  gateOpen: "07:30",
  gateClose: "08:00",
  term: "2.º Trimestre",
  year: "2025–2026",
};

export const WEEK_DAYS_SHORT = ["L", "M", "X", "J", "V"];

/* ---------------- fechas ---------------- */

const now = new Date();
export const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const TODAY_ISO = toISO(now);

export const addDays = (n: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toISO(d);
};

/* ---------------- docentes ---------------- */

export const TEACHERS: Teacher[] = [
  { id: "t-rios", name: "Prof. Andrés Ríos", subject: "Matemáticas", email: "a.rios@antares.edu", hours: "Lun y mié · 13:00–14:00", bio: "12 años formando pensamiento lógico. Coach del club de ajedrez y de la Olimpiada de Matemáticas.", color: "#2f5aa8" },
  { id: "t-marquez", name: "Prof.ª Laura Márquez", subject: "Lengua y Literatura", email: "l.marquez@antares.edu", hours: "Mar · 13:00–14:00", bio: "Directora del taller de escritura creativa y del club de lectura.", color: "#b23a2c" },
  { id: "t-taylor", name: "Ms. Emily Taylor", subject: "Inglés", email: "e.taylor@antares.edu", hours: "Jue · 13:00–14:00", bio: "Certificación Cambridge. Coordinadora del intercambio con Toronto.", color: "#0f7490" },
  { id: "t-duarte", name: "Prof.ª Sofía Duarte", subject: "Biología", email: "s.duarte@antares.edu", hours: "Mié · 13:00–14:00", bio: "Bióloga de campo; lidera el huerto escolar y la feria de ciencias.", color: "#177a52" },
  { id: "t-salas", name: "Prof. Diego Salas", subject: "Historia", email: "d.salas@antares.edu", hours: "Vie · 13:00–14:00", bio: "Apasionado por el siglo XX y el debate en el aula.", color: "#a97e1c" },
  { id: "t-ibanez", name: "Prof. Marcos Ibáñez", subject: "Física y Química", email: "m.ibanez@antares.edu", hours: "Lun · 13:00–14:00", bio: "Ingeniero de formación; el laboratorio es su segundo hogar.", color: "#3f5aa8" },
  { id: "t-ortega", name: "Prof. Pablo Ortega", subject: "Educación Física", email: "p.ortega@antares.edu", hours: "Mar y jue · 13:00–14:00", bio: "Exseleccionado nacional de vóleibol. Entrena al equipo juvenil.", color: "#c07a28" },
  { id: "t-cano", name: "Prof.ª Irene Cano", subject: "Artes", email: "i.cano@antares.edu", hours: "Jue · 13:00–14:00", bio: "Muralista. Este semestre: acuarela y grabado.", color: "#a04a78" },
];

/* ---------------- estudiantes ---------------- */

const week = (a: string): ("P" | "T" | "A" | "J" | "-")[] => a.split("") as ("P" | "T" | "A" | "J" | "-")[];

export const STUDENTS: Student[] = [
  { id: "s1", name: "Valentina Ríos", group: "3B", code: "ANT-2401", guardian: "Carmen Ríos · madre", avatarColor: "#2f5aa8", week: week("PPTP-") },
  { id: "s2", name: "Mateo Guzmán", group: "3B", code: "ANT-2402", guardian: "Luis Guzmán · padre", avatarColor: "#177a52", week: week("PPPJ-") },
  { id: "s3", name: "Camila Ferrer", group: "3B", code: "ANT-2403", guardian: "Ana Ferrer · madre", avatarColor: "#a04a78", week: week("PPPP-") },
  { id: "s4", name: "Diego Navarro", group: "3B", code: "ANT-2404", guardian: "Rosa Navarro · madre", avatarColor: "#c07a28", week: week("PTPP-") },
  { id: "s5", name: "Lucía Peralta", group: "3B", code: "ANT-2405", guardian: "Jorge Peralta · padre", avatarColor: "#6b4fa0", week: week("TPPP-") },
  { id: "s6", name: "Bruno Castillo", group: "3B", code: "ANT-2406", guardian: "Marta Castillo · madre", avatarColor: "#0f7490", week: week("PPAP-") },
  { id: "s7", name: "Renata Vega", group: "3B", code: "ANT-2407", guardian: "Hugo Vega · padre", avatarColor: "#b23a2c", week: week("PPPT-") },
  { id: "s8", name: "Iker Mendoza", group: "3B", code: "ANT-2408", guardian: "Sara Mendoza · madre", avatarColor: "#3f5aa8", week: week("PPPP-") },
  { id: "s9", name: "Julián Ortega", group: "3A", code: "ANT-2301", guardian: "Pilar Ortega · madre", avatarColor: "#2f5aa8", week: week("PPPP-") },
  { id: "s10", name: "Martina Solís", group: "3A", code: "ANT-2302", guardian: "Raúl Solís · padre", avatarColor: "#a04a78", week: week("PPJP-") },
  { id: "s11", name: "Tomás Aguirre", group: "3A", code: "ANT-2303", guardian: "Elena Aguirre · madre", avatarColor: "#177a52", week: week("ATPP-") },
  { id: "s12", name: "Paula Herrera", group: "3A", code: "ANT-2304", guardian: "Iván Herrera · padre", avatarColor: "#c07a28", week: week("PPPP-") },
];

export const GROUP_STUDENTS: Record<Group, string[]> = {
  "3A": ["s9", "s10", "s11", "s12"],
  "3B": ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"],
};

/* ---------------- materias ---------------- */

export const SUBJECTS: SubjectInfo[] = [
  { id: "mate", name: "Matemáticas", teacherId: "t-rios", color: "#2f5aa8", bg: "#e3ebf7", room: "Aula 204", days: "Lun · Mar · Mié · Jue · Vie", hoursWeek: 5, progress: 62, resources: ["Guía 6 · Ecuaciones.pdf", "Formulario de álgebra.pdf", "Reto semanal 12.pdf"] },
  { id: "lengua", name: "Lengua y Literatura", teacherId: "t-marquez", color: "#b23a2c", bg: "#f7e6e2", room: "Aula 204", days: "Lun · Mar · Mié · Vie", hoursWeek: 4, progress: 58, resources: ["Plan lector T2.pdf", "Guía de ensayo.pdf"] },
  { id: "ingles", name: "Inglés", teacherId: "t-taylor", color: "#0f7490", bg: "#ddeef3", room: "Aula 118", days: "Lun · Mar · Jue · Vie", hoursWeek: 4, progress: 66, resources: ["Unit 5 workbook.pdf", "Listening track 14.mp3"] },
  { id: "bio", name: "Biología", teacherId: "t-duarte", color: "#177a52", bg: "#ddefe7", room: "Lab. Ciencias", days: "Lun · Mié · Jue", hoursWeek: 3, progress: 54, resources: ["Atlas de la célula.pdf", "Guía de prácticas.pdf"] },
  { id: "historia", name: "Historia", teacherId: "t-salas", color: "#a97e1c", bg: "#f3ecd9", room: "Aula 210", days: "Lun · Mié · Jue", hoursWeek: 3, progress: 48, resources: ["Línea del tiempo s. XX.pdf"] },
  { id: "fisica", name: "Física y Química", teacherId: "t-ibanez", color: "#3f5aa8", bg: "#e5e9f7", room: "Lab. Ciencias", days: "Mar · Mié · Vie", hoursWeek: 3, progress: 45, resources: ["Tablas de cinemática.pdf", "Seguridad en lab.pdf"] },
  { id: "edfisica", name: "Educación Física", teacherId: "t-ortega", color: "#c07a28", bg: "#f7ecd9", room: "Gimnasio", days: "Lun · Vie", hoursWeek: 2, progress: 70, resources: ["Calendario de torneos.pdf"] },
  { id: "artes", name: "Artes", teacherId: "t-cano", color: "#a04a78", bg: "#f5e3ee", room: "Taller de Arte", days: "Mar · Jue", hoursWeek: 2, progress: 60, resources: ["Dossier de acuarela.pdf"] },
];

export const subjectById = (id: string): SubjectInfo => SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[0];
export const teacherById = (id: string): Teacher => TEACHERS.find((t) => t.id === id) ?? TEACHERS[0];

/* ---------------- notas ---------------- */

export const GRADES: GradeRow[] = [
  { subjectId: "mate", p1: 7.8, p2: 8.2, p3: null, project: 8.5, comment: "Gran avance en álgebra. Sigue así, Valentina." },
  { subjectId: "lengua", p1: 8.5, p2: 8.8, p3: null, project: 9.0, comment: "Ensayos con voz propia. Excelente plan lector." },
  { subjectId: "ingles", p1: 8.9, p2: 9.1, p3: null, project: 9.2, comment: "Outstanding speaking progress this term!" },
  { subjectId: "bio", p1: 9.0, p2: 9.4, p3: null, project: 9.5, comment: "Brilla en las prácticas de laboratorio." },
  { subjectId: "historia", p1: 7.2, p2: 7.5, p3: null, project: 7.8, comment: "Repasar el bloque del siglo XX antes del cierre." },
  { subjectId: "fisica", p1: 6.2, p2: 6.9, p3: null, project: 7.4, comment: "Mejora visible; reforzar cinemática en casa." },
  { subjectId: "edfisica", p1: 9.5, p2: 9.6, p3: null, project: null, comment: "Actitud y constancia ejemplares." },
  { subjectId: "artes", p1: 9.1, p2: 9.5, p3: null, project: 9.6, comment: "Su acuarela se exhibirá en la gala de primavera." },
];

export const finalOf = (g: GradeRow): number => {
  const base = g.p3 !== null ? (g.p1 + g.p2 + g.p3) / 3 : (g.p1 + g.p2) / 2;
  return base * 0.75 + (g.project ?? base) * 0.25;
};

/* ---------------- horario ---------------- */

export interface ClassBlock { time: string; end: string; subjectId: string; room: string }
export interface DayPlan { day: string; blocks: ClassBlock[] }

const B = (time: string, end: string, subjectId: string, room: string): ClassBlock => ({ time, end, subjectId, room });

export const WEEK_3B: DayPlan[] = [
  { day: "Lunes", blocks: [B("08:00", "08:55", "mate", "Aula 204"), B("08:55", "09:50", "lengua", "Aula 204"), B("09:50", "10:10", "recreo", "Patio"), B("10:10", "11:05", "ingles", "Aula 118"), B("11:05", "12:00", "historia", "Aula 210"), B("12:00", "12:55", "bio", "Lab. Ciencias"), B("12:55", "13:50", "edfisica", "Gimnasio")] },
  { day: "Martes", blocks: [B("08:00", "08:55", "fisica", "Lab. Ciencias"), B("08:55", "09:50", "mate", "Aula 204"), B("09:50", "10:10", "recreo", "Patio"), B("10:10", "11:05", "artes", "Taller de Arte"), B("11:05", "12:00", "lengua", "Aula 204"), B("12:00", "12:55", "ingles", "Aula 118"), B("12:55", "13:50", "mate", "Aula 204")] },
  { day: "Miércoles", blocks: [B("08:00", "08:55", "bio", "Lab. Ciencias"), B("08:55", "09:50", "historia", "Aula 210"), B("09:50", "10:10", "recreo", "Patio"), B("10:10", "11:05", "mate", "Aula 204"), B("11:05", "12:00", "fisica", "Lab. Ciencias"), B("12:00", "12:55", "lengua", "Aula 204"), B("12:55", "13:50", "bio", "Lab. Ciencias")] },
  { day: "Jueves", blocks: [B("08:00", "08:55", "ingles", "Aula 118"), B("08:55", "09:50", "bio", "Lab. Ciencias"), B("09:50", "10:10", "recreo", "Patio"), B("10:10", "11:05", "historia", "Aula 210"), B("11:05", "12:00", "mate", "Aula 204"), B("12:00", "12:55", "artes", "Taller de Arte"), B("12:55", "13:50", "fisica", "Lab. Ciencias")] },
  { day: "Viernes", blocks: [B("08:00", "08:55", "lengua", "Aula 204"), B("08:55", "09:50", "fisica", "Lab. Ciencias"), B("09:50", "10:10", "recreo", "Patio"), B("10:10", "11:05", "ingles", "Aula 118"), B("11:05", "12:00", "edfisica", "Gimnasio"), B("12:00", "12:55", "mate", "Aula 204"), B("12:55", "13:50", "historia", "Aula 210")] },
];

export interface TeacherSlot { day: string; time: string; end: string; group: Group; room: string }

export const TEACHER_SCHEDULE: TeacherSlot[] = [
  { day: "Lunes", time: "08:00", end: "08:55", group: "3B", room: "Aula 204" },
  { day: "Lunes", time: "11:05", end: "12:00", group: "3A", room: "Aula 203" },
  { day: "Martes", time: "08:55", end: "09:50", group: "3B", room: "Aula 204" },
  { day: "Miércoles", time: "10:10", end: "11:05", group: "3B", room: "Aula 204" },
  { day: "Miércoles", time: "12:55", end: "13:50", group: "3A", room: "Aula 203" },
  { day: "Jueves", time: "11:05", end: "12:00", group: "3B", room: "Aula 204" },
  { day: "Viernes", time: "12:00", end: "12:55", group: "3B", room: "Aula 204" },
];

/* ---------------- semillas dinámicas ---------------- */

export const CURRENT = { studentId: "s1", teacherId: "t-rios" };

export const SEED_HOMEWORKS: Homework[] = [
  { id: "hw1", groupId: "3B", subjectId: "mate", title: "Guía 6 · Ecuaciones lineales (ej. 1–14)", desc: "Resolver con procedimiento completo. Se revisa en clase.", due: addDays(1), kind: "casa", doneBy: ["s3"] },
  { id: "hw2", groupId: "3B", subjectId: "mate", title: "Reto semanal 12 · Sistema de ecuaciones", desc: "Opcional: suma puntos extra para el parcial 3.", due: addDays(3), kind: "clase", doneBy: ["s3", "s8"] },
  { id: "hw3", groupId: "3B", subjectId: "lengua", title: "Ensayo: «La ciudad y los perros»", desc: "Dos páginas, tesis clara. Entrega por plataforma.", due: addDays(3), kind: "casa", doneBy: ["s3"] },
  { id: "hw4", groupId: "3B", subjectId: "bio", title: "Lámina rotulada de la célula vegetal", desc: "Traerla lista para la práctica del jueves.", due: addDays(2), kind: "clase", doneBy: ["s1", "s3"] },
  { id: "hw5", groupId: "3B", subjectId: "ingles", title: "Worksheet · past perfect vs. past simple", desc: "Pages 42–43, sections A and B.", due: addDays(1), kind: "casa", doneBy: ["s1", "s3", "s8"] },
  { id: "hw6", groupId: "3B", subjectId: "historia", title: "Mapa conceptual de la Guerra Fría", desc: "Incluir al menos 12 conceptos y 4 fechas clave.", due: addDays(4), kind: "casa", doneBy: [] },
  { id: "hw7", groupId: "3A", subjectId: "mate", title: "Guía 6 · Ecuaciones lineales (ej. 1–10)", desc: "Resolver con procedimiento completo.", due: addDays(2), kind: "casa", doneBy: ["s9"] },
];

export const SEED_LOGS: ActivityLog[] = [
  { id: "al1", groupId: "3B", subjectId: "mate", date: TODAY_ISO, title: "Ecuaciones con denominadores", detail: "Explicación en pizarra + práctica guiada (ej. 1–6). Cierre con reto relámpago." },
  { id: "al2", groupId: "3B", subjectId: "mate", date: addDays(-1), title: "Repaso: sistemas 2×2", detail: "Método de sustitución. Dudas resueltas en parejas." },
  { id: "al3", groupId: "3A", subjectId: "mate", date: addDays(-1), title: "Introducción a ecuaciones lineales", detail: "Concepto de igualdad y despeje. Guía 6 asignada." },
];

export const SEED_EVENTS: SchoolEvent[] = [
  { id: "ev1", title: "Feria de Ciencias", date: addDays(6), cat: "académico", detail: "Gimnasio · 09:00–13:00 · todos los grupos" },
  { id: "ev2", title: "Parcial de Física y Química", date: addDays(4), cat: "académico", detail: "3.º B · Aula 204 · 08:00" },
  { id: "ev3", title: "Interclases de fútbol · semifinal", date: addDays(3), cat: "deportivo", detail: "Cancha norte · 15:30" },
  { id: "ev4", title: "Gala de primavera · Artes", date: addDays(9), cat: "cultural", detail: "Auditorio · 18:00 · familias invitadas" },
  { id: "ev5", title: "Junta de padres 3.º B", date: addDays(5), cat: "institucional", detail: "Aula 204 · 17:00" },
  { id: "ev6", title: "Simulacro de evacuación", date: addDays(1), cat: "institucional", detail: "Todo el colegio · 10:00" },
  { id: "ev7", title: "Olimpiada de Matemáticas · fase interna", date: addDays(8), cat: "académico", detail: "Biblioteca · 13:00" },
  { id: "ev8", title: "Torneo relámpago de ajedrez", date: addDays(2), cat: "deportivo", detail: "Salón 112 · recreo" },
];

export const SEED_NEWS: NewsItem[] = [
  { id: "nw1", title: "Semana de la Ciencia", body: "Del lunes al viernes, experimentos en vivo en el patio central y feria de proyectos el viernes.", tag: "Académico", date: "hoy" },
  { id: "nw2", title: "Intercambio a Toronto 2026", body: "Abiertas las postulaciones para el intercambio de verano. Cupo limitado a 18 estudiantes.", tag: "Institucional", date: "ayer" },
  { id: "nw3", title: "Gala de primavera", body: "El taller de Artes presentará la muestra anual de acuarela. Las invitaciones se entregan en tutoría.", tag: "Cultural", date: "hace 2 días" },
  { id: "nw4", title: "Semifinales de interclases", body: "3.º B enfrenta a 2.º A en fútbol este jueves. ¡Todos a la cancha norte a las 15:30!", tag: "Deportivo", date: "hace 3 días" },
];

export const SEED_NOVEDADES: Novedad[] = [
  { id: "nv1", studentId: "s6", kind: "Uniforme", note: "Llegó sin la chaqueta del uniforme deportivo.", at: `${TODAY_ISO}T07:52:00`, by: "Carlos Mendoza · Portería", status: "pendiente" },
  { id: "nv2", studentId: "s11", kind: "Salud", note: "Se retiró a enfermería por dolor de cabeza a las 10:15.", at: `${addDays(-1)}T10:15:00`, by: "Carlos Mendoza · Portería", status: "atendida" },
];

/* ---------------- colores por categoría ---------------- */

export const NEWS_TAG_COLOR: Record<NewsItem["tag"], string> = {
  Académico: "#2f5aa8",
  Institucional: "#a97e1c",
  Cultural: "#a04a78",
  Deportivo: "#177a52",
};

export const EVENT_CAT_COLOR: Record<EventCat, string> = {
  académico: "#2f5aa8",
  deportivo: "#177a52",
  cultural: "#a04a78",
  institucional: "#a97e1c",
};

export const NOVEDAD_KIND_COLOR: Record<NovedadKind, string> = {
  Tardanza: "#a97e1c",
  Uniforme: "#2f5aa8",
  Salud: "#c03b2e",
  Conducta: "#6b4fa0",
  Otro: "#45566e",
};
