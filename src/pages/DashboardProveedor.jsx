import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { useNavigate, Link } from "react-router-dom";

export default function DashboardProveedor() {

    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [empresa, setEmpresa] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        obtenerDatos();
    }, []);

    async function obtenerDatos() {

        // 1. Obtener usuario logueado
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            navigate("/login");
            return;
        }

        setUser(user);

        // 2. Obtener datos del perfil (nombre empresa)
        const { data, error } = await supabase
            .from("profiles")
            .select("Nombre_empresa")
            .eq("id", user.id)
            .single();

        if (error) {
            console.error(error);
            return;
        }

        setEmpresa(data.Nombre_empresa);
        setLoading(false);
    }

    async function cerrarSesion() {
        await supabase.auth.signOut();
        navigate("/");
    }

    if (loading) return <p className="p-6">Cargando...</p>;

    return (
        <main className="p-6">

            {/* HEADER */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-[#5294E2]">
                    {empresa}
                </h1>

                <Link
                    to="/perfil" className="bg-gray-200 px-4 py-2 rounded-xl font-semibold hover:bg-gray-300" >
                    Editar perfil
                </Link>

                <button
                    onClick={cerrarSesion}
                    className="bg-red-500 text-white px-4 py-2 rounded-xl"
                >
                    Cerrar sesión
                </button>
            </div>

            {/* ACCIONES */}
            <div className="mb-6">
                <button className="bg-[#5294E2] text-white px-6 py-3 rounded-2xl font-bold">
                    + Crear producto
                </button>
            </div>

            {/* LISTA DE PRODUCTOS (placeholder por ahora) */}
            <div className="bg-white p-6 rounded-2xl shadow">
                <p className="text-gray-500">
                    Aquí aparecerán tus productos...
                </p>
            </div>

        </main>
    );
}