import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import api from "../api/axios";

export default function MaestroAlumnos() {
  const { asignacionId } = useParams();
  const navigate = useNavigate();
  const [alumnos, setAlumnos] = useState([]);
  const [asignacion, setAsignacion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [calificando, setCalificando] = useState(null);
  const [calificacionForm, setCalificacionForm] = useState({ nota: "", observaciones: "" });

  useEffect(() => {
    fetchAlumnos();
  }, [asignacionId]);

  async function fetchAlumnos() {
    setLoading(true);
    try {
      const res = await api.get(`/maestro/asignaciones/${asignacionId}/alumnos`);
      
      setAsignacion(res.data.asignacion);
      // Filtrar duplicados por ID de alumno (por seguridad adicional)
      const alumnosUnicos = res.data.alumnos || [];
      const alumnosFiltrados = alumnosUnicos.filter((alumno, index, self) => 
        index === self.findIndex(a => a.id === alumno.id)
      );
      setAlumnos(alumnosFiltrados);
      
      // Log para depuración
      console.log(`[DEBUG Frontend] Asignación: ${res.data.asignacion?.grupo?.nombre}, Alumnos: ${alumnosFiltrados.length}`);
    } catch (err) {
      console.error("Error al cargar alumnos:", err);
      alert("Error al cargar la lista de alumnos");
    } finally {
      setLoading(false);
    }
  }

  async function handleCalificar(alumno) {
    try {
      // Obtener calificación existente si existe
      const materiaId = asignacion?.materia?.id;
      if (materiaId) {
        const detalleRes = await api.get(`/maestro/materias/${materiaId}/alumnos/${alumno.id}`);
        const detalle = detalleRes.data;
        
        if (detalle.calificaciones && detalle.calificaciones.length > 0) {
          const ultimaCal = detalle.calificaciones[0];
          setCalificacionForm({
            nota: ultimaCal.nota || "",
            observaciones: ultimaCal.observaciones || ""
          });
        } else {
          setCalificacionForm({ nota: "", observaciones: "" });
        }
      } else {
        setCalificacionForm({ nota: "", observaciones: "" });
      }
      
      setCalificando(alumno);
    } catch (err) {
      console.error("Error al obtener detalle:", err);
      setCalificacionForm({ nota: "", observaciones: "" });
      setCalificando(alumno);
    }
  }

  async function guardarCalificacion() {
    if (!calificando || !asignacion?.materia?.id) return;
    
    if (!calificacionForm.nota || calificacionForm.nota < 0 || calificacionForm.nota > 10) {
      alert("La nota debe estar entre 0 y 10");
      return;
    }

    try {
      await api.put(
        `/maestro/materias/${asignacion.materia.id}/alumnos/${calificando.id}/calificacion`,
        {
          nota: parseFloat(calificacionForm.nota),
          observaciones: calificacionForm.observaciones || undefined
        }
      );
      alert("Calificación registrada/actualizada correctamente");
      setCalificando(null);
      setCalificacionForm({ nota: "", observaciones: "" });
      fetchAlumnos();
    } catch (err) {
      console.error("Error al guardar calificación:", err);
      alert(err.response?.data?.message || "Error al guardar la calificación");
    }
  }

  if (loading) {
    return (
      <Layout>
        <p>Cargando lista de alumnos...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <button
            className="text-blue-600 hover:underline"
            onClick={() => navigate("/materias")}
          >
            ← Volver a Mis Materias
          </button>
          <h1 className="text-2xl font-bold">
            Lista de Clase - {asignacion?.materia?.nombre || "Materia"}
            {asignacion?.grupo && ` - Grupo: ${asignacion.grupo.nombre}`}
          </h1>
        </div>

        {alumnos.length === 0 ? (
          <p className="text-gray-500">No hay alumnos inscritos en esta materia.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse border">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2 text-left">Matrícula</th>
                  <th className="border p-2 text-left">Nombre</th>
                  <th className="border p-2 text-left">Email</th>
                  <th className="border p-2">Semestre</th>
                  <th className="border p-2">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {alumnos.map((alumno, idx) => (
                  <tr key={alumno?.id ?? idx}>
                    <td className="border p-2">{alumno?.matricula || "N/A"}</td>
                    <td className="border p-2">
                      {alumno?.usuario?.nombre || "N/A"}
                    </td>
                    <td className="border p-2">
                      {alumno?.usuario?.email || "N/A"}
                    </td>
                    <td className="border p-2 text-center">{alumno?.semestre || "N/A"}</td>
                    <td className="border p-2">
                      <button
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                        onClick={() => handleCalificar(alumno)}
                      >
                        Calificar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {calificando && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">
                Calificar: {calificando.usuario?.nombre || calificando.matricula}
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Nota (0-10) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    className="w-full border p-2 rounded"
                    value={calificacionForm.nota}
                    onChange={e => setCalificacionForm({ ...calificacionForm, nota: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Observaciones
                  </label>
                  <textarea
                    className="w-full border p-2 rounded"
                    rows="4"
                    value={calificacionForm.observaciones}
                    onChange={e => setCalificacionForm({ ...calificacionForm, observaciones: e.target.value })}
                    placeholder="Observaciones sobre la calificación..."
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    className="px-4 py-2 border rounded"
                    onClick={() => {
                      setCalificando(null);
                      setCalificacionForm({ nota: "", observaciones: "" });
                    }}
                  >
                    Cancelar
                  </button>
                  <button
                    className="px-4 py-2 bg-blue-600 text-white rounded"
                    onClick={guardarCalificacion}
                  >
                    Guardar Calificación
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

