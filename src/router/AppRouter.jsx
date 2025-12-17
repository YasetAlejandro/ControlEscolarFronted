import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/login";
import Dashboard from "../pages/dashboard";
import Usuarios from "../pages/Usuarios";
import Grupos from "../pages/Grupos";
import Materias from "../pages/Materias";
import Asignaciones from "../pages/Asignaciones";
import Inscripciones from "../pages/Inscripciones";
import Calificaciones from "../pages/Calificaciones";
import Reportes from "../pages/Reportes";
import MaestroAlumnos from "../pages/MaestroAlumnos";
import ProtectedRoute from "../components/ProtectedRoute";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/usuarios"
          element={
            <ProtectedRoute roles={["ADMIN", "CONTROL_ESCOLAR"]}>
              <Usuarios />
            </ProtectedRoute>
          }
        />

        <Route
          path="/grupos"
          element={
            <ProtectedRoute roles={["ADMIN", "CONTROL_ESCOLAR", "DOCENTE", "MAESTRO"]}>
              <Grupos />
            </ProtectedRoute>
          }
        />

        <Route
          path="/materias"
          element={
            <ProtectedRoute roles={["ADMIN", "CONTROL_ESCOLAR", "DOCENTE", "MAESTRO", "ALUMNO"]}>
              <Materias />
            </ProtectedRoute>
          }
        />

        <Route
          path="/asignaciones"
          element={
            <ProtectedRoute roles={["ADMIN", "CONTROL_ESCOLAR"]}>
              <Asignaciones />
            </ProtectedRoute>
          }
        />

        <Route
          path="/inscripciones"
          element={
            <ProtectedRoute roles={["ADMIN", "CONTROL_ESCOLAR"]}>
              <Inscripciones />
            </ProtectedRoute>
          }
        />

        <Route
          path="/calificaciones"
          element={
            <ProtectedRoute roles={["ADMIN", "CONTROL_ESCOLAR"]}>
              <Calificaciones />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reportes"
          element={
            <ProtectedRoute roles={["ADMIN", "CONTROL_ESCOLAR"]}>
              <Reportes />
            </ProtectedRoute>
          }
        />

        <Route
          path="/maestro/asignaciones/:asignacionId/alumnos"
          element={
            <ProtectedRoute roles={["MAESTRO", "DOCENTE"]}>
              <MaestroAlumnos />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
