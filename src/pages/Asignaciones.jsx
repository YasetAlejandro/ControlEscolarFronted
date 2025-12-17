import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../api/axios";

export default function Asignaciones() {
  const [asignaciones, setAsignaciones] = useState([]);
  const [grupos, setGrupos] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [docentes, setDocentes] = useState([]);
  const [form, setForm] = useState({
    grupo_id: "",
    materia_id: "",
    docente_id: ""
  });
  const [error, setError] = useState("");

  async function fetchData() {
    const [asg, grp, mat, docs] = await Promise.all([
      api.get("/controlescolar/asignacion"),
      api.get("/grupos"),
      api.get("/materias"),
      api.get("/docentes")
    ]);
    setAsignaciones(asg.data);
    setGrupos(grp.data);
    setMaterias(mat.data);
    setDocentes(docs.data);
  }

  useEffect(() => {
    fetchData().catch(console.error);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/controlescolar/asignacion", form);
      setForm({ grupo_id: "", materia_id: "", docente_id: "" });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Error al crear asignación");
    }
  }

  async function eliminar(id) {
    await api.delete(`/controlescolar/asignacion/${id}`);
    fetchData();
  }

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-4">Asignaciones</h1>

      {error && <p className="text-red-600 mb-2">{error}</p>}

      <form onSubmit={handleSubmit} className="grid grid-cols-4 gap-2 mb-6">
        <select
          className="border p-2"
          value={form.grupo_id}
          onChange={e => setForm({ ...form, grupo_id: e.target.value })}
          required
        >
          <option value="">Selecciona grupo</option>
          {grupos.map(g => (
            <option key={g.id} value={g.id}>
              {g.nombre}
            </option>
          ))}
        </select>

        <select
          className="border p-2"
          value={form.materia_id}
          onChange={e => setForm({ ...form, materia_id: e.target.value })}
          required
        >
          <option value="">Selecciona materia</option>
          {materias.map(m => (
            <option key={m.id} value={m.id}>
              {m.nombre}
            </option>
          ))}
        </select>

        <select
          className="border p-2"
          value={form.docente_id}
          onChange={e => setForm({ ...form, docente_id: e.target.value })}
          required
        >
          <option value="">Selecciona docente</option>
          {docentes.map(d => (
            <option key={d.id} value={d.id}>
              {d.usuario?.nombre || d.id}
            </option>
          ))}
        </select>

        <button className="bg-blue-600 text-white rounded px-4">Asignar</button>
      </form>

      <table className="w-full border">
        <thead className="bg-gray-200">
          <tr>
            <th className="border p-2">Grupo</th>
            <th className="border p-2">Materia</th>
            <th className="border p-2">Docente</th>
            <th className="border p-2">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {asignaciones.map(a => (
            <tr key={a.id}>
              <td className="border p-2">{a.grupo?.nombre}</td>
              <td className="border p-2">{a.materia?.nombre}</td>
              <td className="border p-2">
                {a.docente?.usuario?.nombre || a.docente?.id}
              </td>
              <td className="border p-2">
                <button
                  className="bg-red-600 text-white px-2 py-1 rounded"
                  onClick={() => eliminar(a.id)}
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Layout>
  );
}

