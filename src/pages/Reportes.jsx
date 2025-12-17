import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import axios from "../api/axios";

export default function Reportes() {
  const [reporte, setReporte] = useState(null);
  const [materias, setMaterias] = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [filtros, setFiltros] = useState({
    tipo: "global", // global, materia, alumno
    materiaId: "",
    alumnoId: ""
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMaterias();
    fetchAlumnos();
  }, []);

  useEffect(() => {
    if (filtros.tipo === "global" || (filtros.tipo === "materia" && filtros.materiaId) || (filtros.tipo === "alumno" && filtros.alumnoId)) {
      fetchReporte();
    }
  }, [filtros]);

  const fetchMaterias = async () => {
    try {
      const res = await axios.get("/materias");
      setMaterias(res.data || []);
    } catch (err) {
      console.error("Error al cargar materias:", err);
    }
  };

  const fetchAlumnos = async () => {
    try {
      const res = await axios.get("/alumnos");
      setAlumnos(res.data || []);
    } catch (err) {
      console.error("Error al cargar alumnos:", err);
    }
  };

  const fetchReporte = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filtros.materiaId) params.append("materiaId", filtros.materiaId);
      if (filtros.alumnoId) params.append("alumnoId", filtros.alumnoId);

      const res = await axios.get(`/controlescolar/reportes/calificaciones?${params}`);
      setReporte(res.data);
    } catch (err) {
      console.error("Error al cargar reporte:", err);
      alert("Error al cargar el reporte");
    } finally {
      setLoading(false);
    }
  };

  const handleFiltroChange = (field, value) => {
    setFiltros(prev => {
      const newFiltros = { ...prev, [field]: value };
      // Resetear filtros específicos cuando cambia el tipo
      if (field === "tipo") {
        newFiltros.materiaId = "";
        newFiltros.alumnoId = "";
      }
      return newFiltros;
    });
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-4">Reportes de Calificaciones</h1>

        <div className="bg-white p-4 rounded shadow mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Tipo de Vista</label>
              <select
                className="w-full border p-2 rounded"
                value={filtros.tipo}
                onChange={e => handleFiltroChange("tipo", e.target.value)}
              >
                <option value="global">Vista Global</option>
                <option value="materia">Por Materia</option>
                <option value="alumno">Historial por Alumno</option>
              </select>
            </div>

            {filtros.tipo === "materia" && (
              <div>
                <label className="block text-sm font-medium mb-2">Materia</label>
                <select
                  className="w-full border p-2 rounded"
                  value={filtros.materiaId}
                  onChange={e => handleFiltroChange("materiaId", e.target.value)}
                >
                  <option value="">Seleccione una materia</option>
                  {materias.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.nombre} ({m.clave})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {filtros.tipo === "alumno" && (
              <div>
                <label className="block text-sm font-medium mb-2">Alumno</label>
                <select
                  className="w-full border p-2 rounded"
                  value={filtros.alumnoId}
                  onChange={e => handleFiltroChange("alumnoId", e.target.value)}
                >
                  <option value="">Seleccione un alumno</option>
                  {alumnos.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.usuario?.nombre || a.matricula} - {a.matricula}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <p>Cargando reporte...</p>
        ) : reporte ? (
          <div className="bg-white p-6 rounded shadow">
            {reporte.tipo === "vista_global" && (
              <div>
                <h2 className="text-xl font-bold mb-4">
                  Vista Global - Total: {reporte.total_calificaciones} calificaciones
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse border">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border p-2 text-left">Alumno</th>
                        <th className="border p-2 text-left">Matrícula</th>
                        <th className="border p-2">Promedio General</th>
                        <th className="border p-2">Total Materias</th>
                        <th className="border p-2">Detalles</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reporte.alumnos.map((item, idx) => (
                        <tr key={idx}>
                          <td className="border p-2">
                            {item.alumno?.usuario?.nombre || "N/A"}
                          </td>
                          <td className="border p-2">{item.alumno?.matricula || "N/A"}</td>
                          <td className="border p-2 text-center font-bold">
                            {item.promedio_general.toFixed(2)}
                          </td>
                          <td className="border p-2 text-center">{item.total_materias}</td>
                          <td className="border p-2">
                            <details>
                              <summary className="cursor-pointer text-blue-600">Ver calificaciones</summary>
                              <ul className="mt-2 space-y-1">
                                {item.calificaciones.map((cal, cIdx) => (
                                  <li key={cIdx} className="text-sm">
                                    {cal.materia?.nombre}: {cal.nota} - {cal.observaciones || "Sin observaciones"}
                                  </li>
                                ))}
                              </ul>
                            </details>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {reporte.tipo === "por_materia" && (
              <div>
                <h2 className="text-xl font-bold mb-4">
                  Calificaciones - {reporte.materia?.nombre || "N/A"}
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse border">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border p-2 text-left">Alumno</th>
                        <th className="border p-2 text-left">Matrícula</th>
                        <th className="border p-2">Promedio</th>
                        <th className="border p-2">Detalles</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reporte.alumnos.map((item, idx) => (
                        <tr key={idx}>
                          <td className="border p-2">
                            {item.alumno?.usuario?.nombre || "N/A"}
                          </td>
                          <td className="border p-2">{item.alumno?.matricula || "N/A"}</td>
                          <td className="border p-2 text-center font-bold">
                            {item.promedio.toFixed(2)}
                          </td>
                          <td className="border p-2">
                            <details>
                              <summary className="cursor-pointer text-blue-600">Ver calificaciones</summary>
                              <ul className="mt-2 space-y-1">
                                {item.calificaciones.map((cal, cIdx) => (
                                  <li key={cIdx} className="text-sm">
                                    Nota: {cal.nota} - {cal.observaciones || "Sin observaciones"} ({new Date(cal.fecha).toLocaleDateString()})
                                  </li>
                                ))}
                              </ul>
                            </details>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {reporte.tipo === "historial_alumno" && (
              <div>
                <h2 className="text-xl font-bold mb-4">
                  Historial Completo - Promedio: {reporte.promedio.toFixed(2)}
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse border">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border p-2 text-left">Materia</th>
                        <th className="border p-2">Nota</th>
                        <th className="border p-2 text-left">Observaciones</th>
                        <th className="border p-2">Fecha</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reporte.calificaciones.map((cal, idx) => (
                        <tr key={idx}>
                          <td className="border p-2">{cal.materia?.nombre || "N/A"}</td>
                          <td className="border p-2 text-center font-bold">{cal.nota}</td>
                          <td className="border p-2">{cal.observaciones || "Sin observaciones"}</td>
                          <td className="border p-2 text-center">
                            {new Date(cal.fecha).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-gray-500">Seleccione un tipo de vista para ver el reporte</p>
        )}
      </div>
    </Layout>
  );
}


