import { Link } from "react-router-dom";
import { getUserFromToken } from "../utils/auth";

export default function Sidebar() {
  const user = getUserFromToken();

  return (
    <aside className="w-64 bg-gray-800 text-white min-h-screen p-4">
      <h2 className="text-xl font-bold mb-6">Control Escolar</h2>

      <nav className="flex flex-col gap-3">
        <Link to="/dashboard" className="hover:bg-gray-700 p-2 rounded">
          Dashboard
        </Link>

        {(user?.rol === "ADMIN" || user?.rol === "CONTROL_ESCOLAR") && (
          <>
            <Link to="/usuarios" className="hover:bg-gray-700 p-2 rounded">
              Usuarios
            </Link>
            <Link to="/grupos" className="hover:bg-gray-700 p-2 rounded">
              Grupos
            </Link>
            <Link to="/materias" className="hover:bg-gray-700 p-2 rounded">
              Materias
            </Link>
            <Link to="/asignaciones" className="hover:bg-gray-700 p-2 rounded">
              Asignaciones
            </Link>
            <Link to="/inscripciones" className="hover:bg-gray-700 p-2 rounded">
              Inscripciones
            </Link>
            <Link to="/calificaciones" className="hover:bg-gray-700 p-2 rounded">
              Calificaciones
            </Link>
            <Link to="/reportes" className="hover:bg-gray-700 p-2 rounded">
              Reportes
            </Link>
          </>
        )}

        {(user?.rol === "DOCENTE" || user?.rol === "MAESTRO") && (
          <>
            <Link to="/grupos" className="hover:bg-gray-700 p-2 rounded">
              Mis grupos
            </Link>
            <Link to="/materias" className="hover:bg-gray-700 p-2 rounded">
              Mis materias
            </Link>
          </>
        )}

        {user?.rol === "ALUMNO" && (
          <Link to="/materias" className="hover:bg-gray-700 p-2 rounded">
            Mis materias
          </Link>
        )}
      </nav>
    </aside>
  );
}
