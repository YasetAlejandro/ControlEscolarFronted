import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import axios from "../api/axios";

export default function Calificaciones() {
  const [calificaciones, setCalificaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ nota: "", observaciones: "" });

  useEffect(() => {
    fetchCalificaciones();
  }, []);

  const fetchCalificaciones = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/controlescolar/calificaciones");
      setCalificaciones(res.data || []);
    } catch (err) {
      console.error("Error al cargar calificaciones:", err);
      alert("Error al cargar las calificaciones");
    } finally {
      setLoading(false);
    }
  };

  const handleInactivar = async (materiaId, alumnoId) => {
    if (!confirm("¿Está seguro de inactivar esta calificación? (Soft Delete)")) {
      return;
    }
    try {
      await axios.delete(`/controlescolar/calificaciones/${materiaId}/${alumnoId}`);
      alert("Calificación inactivada correctamente");
      fetchCalificaciones();
    } catch (err) {
      console.error("Error al inactivar:", err);
      alert("Error al inactivar la calificación");
    }
  };

  const handleEditar = (cal) => {
    setEditing(cal);
    setEditForm({
      nota: cal.nota || "",
      observaciones: cal.observaciones || ""
    });
  };

  const handleGuardarEdicion = async () => {
    if (!editing) return;
    
    if (editForm.nota && (editForm.nota < 0 || editForm.nota > 10)) {
      alert("La nota debe estar entre 0 y 10");
      return;
    }

    try {
      await axios.patch(
        `/controlescolar/calificaciones/${editing.materia_id}/${editing.alumno_id}`,
        {
          nota: editForm.nota || undefined,
          observaciones: editForm.observaciones || undefined
        }
      );
      alert("Calificación actualizada correctamente");
      setEditing(null);
      fetchCalificaciones();
    } catch (err) {
      console.error("Error al actualizar:", err);
      alert("Error al actualizar la calificación");
    }
  };

  const calificacionesActivas = calificaciones.filter(c => c.estatus === 1);
  const calificacionesInactivas = calificaciones.filter(c => c.estatus === 0);

  return (
    <Layout>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Gestión de Calificaciones</h1>
          <button
            className="text-sm px-3 py-1 rounded border bg-blue-600 text-white"
            onClick={fetchCalificaciones}
          >
            Actualizar
          </button>
        </div>

        {loading ? (
          <p>Cargando calificaciones...</p>
        ) : (
          <>
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3">Calificaciones Activas ({calificacionesActivas.length})</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse border">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border p-2 text-left">Alumno</th>
                      <th className="border p-2 text-left">Matrícula</th>
                      <th className="border p-2 text-left">Materia</th>
                      <th className="border p-2">Nota</th>
                      <th className="border p-2 text-left">Observaciones</th>
                      <th className="border p-2">Fecha</th>
                      <th className="border p-2">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calificacionesActivas.map((cal, idx) => (
                      <tr key={idx}>
                        <td className="border p-2">
                          {cal.alumno?.usuario?.nombre || "N/A"}
                        </td>
                        <td className="border p-2">{cal.alumno?.matricula || "N/A"}</td>
                        <td className="border p-2">{cal.materia?.nombre || "N/A"}</td>
                        <td className="border p-2 text-center font-bold">{cal.nota}</td>
                        <td className="border p-2">{cal.observaciones || "Sin observaciones"}</td>
                        <td className="border p-2 text-center text-sm">
                          {new Date(cal.created_at).toLocaleDateString()}
                        </td>
                        <td className="border p-2">
                          <div className="flex gap-2">
                            <button
                              className="text-blue-600 hover:underline text-sm"
                              onClick={() => handleEditar(cal)}
                            >
                              Editar
                            </button>
                            <button
                              className="text-red-600 hover:underline text-sm"
                              onClick={() => handleInactivar(cal.materia_id, cal.alumno_id)}
                            >
                              Inactivar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {calificacionesInactivas.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-3 text-gray-600">
                  Calificaciones Inactivas ({calificacionesInactivas.length})
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse border">
                    <thead>
                      <tr className="bg-gray-200">
                        <th className="border p-2 text-left">Alumno</th>
                        <th className="border p-2 text-left">Materia</th>
                        <th className="border p-2">Nota</th>
                        <th className="border p-2">Fecha</th>
                        <th className="border p-2">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {calificacionesInactivas.map((cal, idx) => (
                        <tr key={idx} className="opacity-60">
                          <td className="border p-2">
                            {cal.alumno?.usuario?.nombre || "N/A"}
                          </td>
                          <td className="border p-2">{cal.materia?.nombre || "N/A"}</td>
                          <td className="border p-2 text-center">{cal.nota}</td>
                          <td className="border p-2 text-center text-sm">
                            {new Date(cal.created_at).toLocaleDateString()}
                          </td>
                          <td className="border p-2 text-center">
                            <span className="text-red-600">Inactiva</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {editing && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded shadow-lg max-w-md w-full">
                  <h2 className="text-xl font-bold mb-4">Editar Calificación</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Alumno: {editing.alumno?.usuario?.nombre || "N/A"}
                      </label>
                      <label className="block text-sm font-medium mb-1">
                        Materia: {editing.materia?.nombre || "N/A"}
                      </label>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Nota (0-10)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        className="w-full border p-2 rounded"
                        value={editForm.nota}
                        onChange={e => setEditForm({ ...editForm, nota: e.target.value })}
                        placeholder="Dejar vacío para no modificar"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Observaciones</label>
                      <textarea
                        className="w-full border p-2 rounded"
                        rows="3"
                        value={editForm.observaciones}
                        onChange={e => setEditForm({ ...editForm, observaciones: e.target.value })}
                        placeholder="Observaciones administrativas"
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button
                        className="px-4 py-2 border rounded"
                        onClick={() => setEditing(null)}
                      >
                        Cancelar
                      </button>
                      <button
                        className="px-4 py-2 bg-blue-600 text-white rounded"
                        onClick={handleGuardarEdicion}
                      >
                        Guardar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}


