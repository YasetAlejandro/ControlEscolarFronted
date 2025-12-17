import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../api/axios";

export default function Inscripciones() {
  const [alumnos, setAlumnos] = useState([]);
  const [grupos, setGrupos] = useState([]);
  const [inscripciones, setInscripciones] = useState([]);
  const [form, setForm] = useState({ alumno_id: "", grupo_id: "" });
  const [error, setError] = useState("");

  async function fetchData() {
    const [al, gr, ins] = await Promise.all([
      api.get("/alumnos"),
      api.get("/grupos"),
      api.get("/alumno-grupo")
    ]);
    setAlumnos(al.data);
    setGrupos(gr.data);
    setInscripciones(ins.data);
  }

  useEffect(() => {
    fetchData().catch(console.error);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/alumno-grupo", form);
      setForm({ alumno_id: "", grupo_id: "" });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Error al inscribir");
    }
  }

  async function eliminar(id) {
    await api.delete(`/alumno-grupo/${id}`);
    fetchData();
  }

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-4">Inscribir alumnos en grupos</h1>
      {error && <p className="text-red-600 mb-2">{error}</p>}

      <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-2 mb-6">
        <select
          className="border p-2"
          value={form.alumno_id}
          onChange={e => setForm({ ...form, alumno_id: e.target.value })}
          required
        >
          <option value="">Selecciona alumno</option>
          {alumnos.map(a => (
            <option key={a.id} value={a.id}>
              {a.usuario?.nombre || a.id}
            </option>
          ))}
        </select>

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

        <button className="bg-blue-600 text-white rounded px-4">Inscribir</button>
      </form>

      <table className="w-full border">
        <thead className="bg-gray-200">
          <tr>
            <th className="border p-2">ID Inscripción</th>
            <th className="border p-2">Alumno</th>
            <th className="border p-2">ID Alumno</th>
            <th className="border p-2">Grupo</th>
            <th className="border p-2">ID Grupo</th>
            <th className="border p-2">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {inscripciones.map(i => (
            <tr key={i.id}>
              <td className="border p-2 text-sm">{i.id}</td>
              <td className="border p-2">
                {i.alumno?.usuario?.nombre || i.alumno_id}
              </td>
              <td className="border p-2 text-sm">{i.alumno_id}</td>
              <td className="border p-2">{i.grupo?.nombre}</td>
              <td className="border p-2 text-sm">{i.grupo_id}</td>
              <td className="border p-2">
                <button
                  className="bg-red-600 text-white px-2 py-1 rounded"
                  onClick={() => eliminar(i.id)}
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


