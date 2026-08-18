import { useState } from "react";
import type { Role } from "./data";
import { StoreProvider } from "./store";
import Login from "./screens/Login";
import StudentApp from "./screens/StudentApp";
import TeacherApp from "./screens/TeacherApp";
import AdminApp from "./screens/AdminApp";
import PorteriaApp from "./screens/PorteriaApp";

export default function App() {
  return (
    <StoreProvider>
      <Root />
    </StoreProvider>
  );
}

function Root() {
  const [role, setRole] = useState<Role | null>(null);
  if (!role) return <Login onLogin={setRole} />;
  const exit = () => setRole(null);
  if (role === "estudiante") return <StudentApp onExit={exit} />;
  if (role === "docente") return <TeacherApp onExit={exit} />;
  if (role === "direccion") return <AdminApp onExit={exit} />;
  return <PorteriaApp onExit={exit} />;
}
