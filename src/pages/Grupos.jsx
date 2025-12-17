import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../api/axios";
import { getUserFromToken } from "../utils/auth";

export default function Grupos() {
  const [grupos, setGrupos] = useState([]);
  const [form, setForm] = useState({
    nombre: "",
    semestre: "",
    ciclo_escolar: ""
  });
  const user = getUserFromToken();

  async function fetchGrupos() {
    try {
      if (user?.rol === "DOCENTE" || user?.rol === "MAESTRO") {
        const res = await api.get("/maestro/materias");
        const gruposDoc = res.data.map(a => a.grupo).filter(Boolean);
        setGrupos(gruposDoc);
      } else {
        const res = await api.get("/grupos");
        setGrupos(res.data);
      }
    } catch (err) {
      console.error("Error al cargar grupos:", err);
      setGrupos([]);
    }
  }

  useEffect(() => {
    fetchGrupos().catch(err => console.error(err));
  }, [user?.rol]);

  async function crearGrupo(e) {
    e.preventDefault();
    await api.post("/grupos", {
      nombre: form.nombre,
      semestre: Number(form.semestre),
      ciclo_escolar: form.ciclo_escolar
    });
    setForm({ nombre: "", semestre: "", ciclo_escolar: "" });
    fetchGrupos();
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">
          {(user?.rol === "DOCENTE" || user?.rol === "MAESTRO") ? "Mis grupos" : "Grupos"}
        </h1>
        <button
          className="text-sm px-3 py-1 rounded border"
          onClick={() => fetchGrupos()}
        >
          Actualizar
        </button>
      </div>

      {(user?.rol === "ADMIN" || user?.rol === "CONTROL_ESCOLAR") && (
        <form
          onSubmit={crearGrupo}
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
            type="number"
            placeholder="Semestre"
            value={form.semestre}
            onChange={e => setForm({ ...form, semestre: e.target.value })}
            required
          />
          <input
            className="border p-2"
            placeholder="Ciclo escolar"
            value={form.ciclo_escolar}
            onChange={e => setForm({ ...form, ciclo_escolar: e.target.value })}
            required
          />
          <button className="bg-blue-600 text-white rounded px-4">
            Crear grupo
          </button>
        </form>
      )}

      <ul className="list-disc pl-6">
        {grupos?.map((g, idx) => (
          <li key={g?.id ?? idx}>
            {g?.nombre} {g?.ciclo_escolar ? `– ${g.ciclo_escolar}` : ""}
          </li>
        ))}
      </ul>
    </Layout>
  );
}
