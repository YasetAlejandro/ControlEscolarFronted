import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../api/axios";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    password: "",
    rol: "ALUMNO",
    matricula: "",
    semestre: ""
  });
  const [editOpen, setEditOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);

  async function fetchUsuarios() {
    const res = await api.get("/usuarios");
    setUsuarios(res.data);
  }

  useEffect(() => {
    fetchUsuarios();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    await api.post("/usuarios", form);
    setForm({ nombre: "", email: "", password: "", rol: "ALUMNO", matricula: "", semestre: "" });
    fetchUsuarios();
  }

  async function eliminar(id) {
    await api.delete(`/usuarios/${id}`);
    fetchUsuarios();
  }

  function openEdit(u) {
    setEditUser({
      id: u.id,
      nombre: u.nombre,
      email: u.email,
      rol: u.rol,
      password: ""
    });
    setEditOpen(true);
  }

  async function guardarEdit(e) {
    e.preventDefault();
    const payload = {
      nombre: editUser.nombre,
      email: editUser.email,
      rol: editUser.rol
    };
    if (editUser.password) payload.password = editUser.password;
    await api.put(`/usuarios/${editUser.id}`, payload);
    setEditOpen(false);
    setEditUser(null);
    fetchUsuarios();
  }

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-4">Usuarios</h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-4 gap-2 mb-6"
      >
        <input
          className="border p-2"
          placeholder="Nombre"
          value={form.nombre}
          onChange={e => setForm({ ...form, nombre: e.target.value })}
        />
        <input
          className="border p-2"
          placeholder="Email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
        />
        <input
          className="border p-2"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
        />
        <select
          className="border p-2"
          value={form.rol}
          onChange={e => setForm({ ...form, rol: e.target.value, matricula: "", semestre: "" })}
        >
          <option>ADMIN</option>
          <option>DOCENTE</option>
          <option>ALUMNO</option>
        </select>

        {form.rol === "ALUMNO" && (
          <>
            <input
              className="border p-2"
              placeholder="Matrícula (opcional, se genera automática)"
              value={form.matricula}
              onChange={e => setForm({ ...form, matricula: e.target.value })}
            />
            <input
              className="border p-2"
              type="number"
              min="1"
              max="12"
              placeholder="Semestre (opcional, default: 1)"
              value={form.semestre}
              onChange={e => setForm({ ...form, semestre: e.target.value })}
            />
          </>
        )}

        <button className={`bg-blue-600 text-white py-2 rounded ${form.rol === "ALUMNO" ? "col-span-2" : "col-span-4"}`}>
          Crear usuario
        </button>
      </form>

      <table className="w-full border">
        <thead className="bg-gray-200">
          <tr>
            <th className="border p-2">ID</th>
            <th className="border p-2">Nombre</th>
            <th className="border p-2">Email</th>
            <th className="border p-2">Rol</th>
            <th className="border p-2">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map(u => (
            <tr key={u.id}>
              <td className="border p-2">{u.id}</td>
              <td className="border p-2">{u.nombre}</td>
              <td className="border p-2">{u.email}</td>
              <td className="border p-2">{u.rol}</td>
              <td className="border p-2 flex gap-2">
                <button
                  className="bg-yellow-500 text-white px-2 py-1 rounded"
                  onClick={() => openEdit(u)}
                >
                  Editar
                </button>
                <button
                  className="bg-red-600 text-white px-2 py-1 rounded"
                  onClick={() => eliminar(u.id)}
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="bg-white p-4 rounded shadow w-96">
            <h2 className="text-lg font-bold mb-3">Editar usuario</h2>
            <form onSubmit={guardarEdit} className="flex flex-col gap-2">
              <input
                className="border p-2"
                placeholder="Nombre"
                value={editUser.nombre}
                onChange={e => setEditUser({ ...editUser, nombre: e.target.value })}
              />
              <input
                className="border p-2"
                placeholder="Email"
                value={editUser.email}
                onChange={e => setEditUser({ ...editUser, email: e.target.value })}
              />
              <select
                className="border p-2"
                value={editUser.rol}
                onChange={e => setEditUser({ ...editUser, rol: e.target.value })}
              >
                <option>ADMIN</option>
                <option>DOCENTE</option>
                <option>ALUMNO</option>
              </select>
              <input
                className="border p-2"
                type="password"
                placeholder="Nuevo password (opcional)"
                value={editUser.password}
                onChange={e => setEditUser({ ...editUser, password: e.target.value })}
              />

              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  className="px-3 py-1 rounded border"
                  onClick={() => { setEditOpen(false); setEditUser(null); }}
                >
                  Cancelar
                </button>
                <button className="px-3 py-1 rounded bg-blue-600 text-white">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
