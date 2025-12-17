import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../api/axios";
import { getUserFromToken } from "../utils/auth";

export default function Materias() {
  const [materias, setMaterias] = useState([]);
  const [form, setForm] = useState({ nombre: "", clave: "", descripcion: "" });
  const user = getUserFromToken();

  async function fetchMaterias() {
    try {
      if (user?.rol === "DOCENTE" || user?.rol === "MAESTRO") {
        const res = await api.get("/maestro/materias");
        // Eliminar duplicados por ID de asignación (medida de seguridad adicional)
        const asignacionesUnicas = new Map();
        res.data.forEach(asignacion => {
          if (asignacion.id && !asignacionesUnicas.has(asignacion.id)) {
            asignacionesUnicas.set(asignacion.id, asignacion);
          }
        });
        const asignacionesArray = Array.from(asignacionesUnicas.values());
        console.log(`[DEBUG Frontend] Asignaciones recibidas: ${res.data.length}, Únicas: ${asignacionesArray.length}`);
        asignacionesArray.forEach(a => {
          console.log(`  - ID: ${a.id}, Materia: ${a.materia?.nombre}, Grupo: ${a.grupo?.nombre}`);
        });
        setMaterias(asignacionesArray);
      } else if (user?.rol === "ALUMNO") {
        const res = await api.get("/alumno/materias");
        // Los datos ya vienen como asignaciones completas con materia, grupo y docente
        setMaterias(res.data || []);
      } else {
        const res = await api.get("/materias");
        setMaterias(res.data);
      }
    } catch (err) {
      console.error("Error al cargar materias:", err);
      setMaterias([]);
    }
  }

  useEffect(() => {
    fetchMaterias().catch(err => console.error(err));
  }, [user?.rol]);

  async function crearMateria(e) {
    e.preventDefault();
    try {
      await api.post("/materias", {
        nombre: form.nombre,
        clave: form.clave,
        codigo: form.clave,
        descripcion: form.descripcion || undefined
      });
      setForm({ nombre: "", clave: "", descripcion: "" });
      fetchMaterias();
    } catch (err) {
      console.error("Error al crear materia:", err);
      alert(err.response?.data?.message || "Error al crear materia");
    }
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">
          {(user?.rol === "DOCENTE" || user?.rol === "MAESTRO")
            ? "Mis materias"
            : user?.rol === "ALUMNO"
              ? "Mis materias"
              : "Materias"}
        </h1>
        <button
          className="text-sm px-3 py-1 rounded border"
          onClick={() => fetchMaterias()}
        >
          Actualizar
        </button>
      </div>

      {(user?.rol === "ADMIN" || user?.rol === "CONTROL_ESCOLAR") && (
        <form
          onSubmit={crearMateria}
          className="grid grid-cols-4 gap-2 mb-6"
        >
          <input
            className="border p-2"
            placeholder="Nombre"
            value={form.nombre}
            onChange={e => setForm({ ...form, nombre: e.target.value })}
            required
          />
          <input
            className="border p-2"
            placeholder="Clave/Código"
            value={form.clave}
            onChange={e => setForm({ ...form, clave: e.target.value })}
            required
          />
          <input
            className="border p-2"
            placeholder="Descripción (opcional)"
            value={form.descripcion}
            onChange={e => setForm({ ...form, descripcion: e.target.value })}
          />
          <button className="bg-blue-600 text-white rounded px-4">
            Crear materia
          </button>
        </form>
      )}

      {(user?.rol === "DOCENTE" || user?.rol === "MAESTRO") ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {materias?.map((asignacion, idx) => {
            const materia = asignacion.materia || asignacion;
            const grupo = asignacion.grupo;
            // Crear identificador único: clave-nombre (ej: "ISOF04-MATEMATICAS")
            const identificador = materia?.clave && materia?.nombre
              ? `${materia.clave}-${materia.nombre.toUpperCase()}`
              : materia?.nombre || "Sin nombre";
            // Crear key única combinando asignacion.id, materia.id y grupo.id
            // Usar una combinación para garantizar unicidad incluso si hay IDs duplicados
            const uniqueKey = `asignacion-${asignacion?.id || 'na'}-m${materia?.id || 'na'}-g${grupo?.id || 'na'}-i${idx}`;
            return (
              <div key={uniqueKey} className="border rounded p-4 shadow">
                <h3 className="font-bold text-lg mb-2">
                  {identificador}
                </h3>
                {grupo && (
                  <p className="text-sm text-gray-600 mb-2">Grupo: {grupo.nombre}</p>
                )}
                <button
                  className="mt-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  onClick={() => window.location.href = `/maestro/asignaciones/${asignacion?.id}/alumnos`}
                >
                  Ver Lista de Clase
                </button>
              </div>
            );
          })}
        </div>
      ) : user?.rol === "ALUMNO" ? (
        <div className="space-y-4">
          {materias && materias.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {materias.map((asignacion, idx) => {
                const materia = asignacion.materia || asignacion;
                const grupo = asignacion.grupo;
                const docente = asignacion.docente;
                const uniqueKey = `materia-${materia?.id || 'na'}-g${grupo?.id || 'na'}-i${idx}`;
                
                return (
                  <div key={uniqueKey} className="border rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-bold text-lg text-blue-700">
                        {materia?.clave && materia?.nombre
                          ? `${materia.clave} - ${materia.nombre}`
                          : materia?.nombre || "Sin nombre"}
                      </h3>
                    </div>
                    
                    <div className="space-y-2 text-sm text-gray-600">
                      {grupo && (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">Grupo:</span>
                          <span>{grupo.nombre}</span>
                        </div>
                      )}
                      
                      {docente?.usuario && (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">Docente:</span>
                          <span>{docente.usuario.nombre}</span>
                        </div>
                      )}
                      
                      {materia?.clave && (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">Clave:</span>
                          <span className="bg-gray-100 px-2 py-1 rounded">{materia.clave}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p className="text-lg">No tienes materias asignadas aún.</p>
              <p className="text-sm mt-2">Contacta a control escolar para inscribirte en grupos.</p>
            </div>
          )}
        </div>
      ) : (
        <ul className="list-disc pl-6">
          {materias?.map((m, idx) => (
            <li key={m?.id ?? idx}>{m?.nombre}</li>
          ))}
        </ul>
      )}
    </Layout>
  );
}
