import Layout from "../components/Layout";
import { getUserFromToken } from "../utils/auth";

export default function Dashboard() {
  const user = getUserFromToken();

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-4">
        Panel de {user?.rol}
      </h1>
      <p>Bienvenido al sistema de control escolar.</p>
    </Layout>
  );
}
