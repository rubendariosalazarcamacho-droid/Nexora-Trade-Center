import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { useNavigate, Link } from "react-router-dom";
import ModalCrearProducto from "../components/ModalCrearProducto";
import ModalEditarProducto from "../components/ModalEditarProducto";

export default function DashboardProveedor() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [empresa, setEmpresa] = useState("");
    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openModal, setOpenModal] = useState(false);
    const [openEditModal, setOpenEditModal] = useState(false);
    const [productoAEditar, setProductoAEditar] = useState(null);//guarda el producto a editar

    useEffect(() => {
        obtenerDatos();
    }, []);

    async function obtenerDatos() {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            navigate("/login");
            return;
        }

        setUser(user);

        const [profileRes, productosRes] = await Promise.all([
            supabase.from("profiles").select("Nombre_empresa").eq("id", user.id).single(),
            supabase.from("productos").select("*").eq("id_user", user.id)
        ]);

        if (profileRes.error) {
            console.error("Error perfil:", profileRes.error);
        } else {
            setEmpresa(profileRes.data.Nombre_empresa);
        }

        if (productosRes.error) {
            console.error("Error productos:", productosRes.error);
        } else {
            setProductos(productosRes.data || []);
        }

        setLoading(false);
    }

    async function cerrarSesion() {
        await supabase.auth.signOut();
        navigate("/");
    }

    if (loading) return <p className="p-6">Cargando...</p>;

    return (
        <main className="p-6 bg-gray-50 min-h-screen">

            {/* HEADER */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-[#5294E2]">
                    {empresa || "Mi Panel"}
                </h1>

                <div className="flex gap-4">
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
            </div>

            {/* ACCIONES */}
            <div className="mb-6">
                <button
                    onClick={() => setOpenModal(true)}
                    className="bg-[#5294E2] text-white px-6 py-3 rounded-xl font-bold"
                >
                    + Crear producto
                </button>
            </div>

            {/* LISTA DE PRODUCTOS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {productos.length > 0 ? (
                    productos.map((prod) => {
                        // LÓGICA DE COMISIÓN (2% sobre la ganancia)
                        // Ganancia = P. Mercado - P. Base (precio)
                        const gananciaVendedor = (prod.precio_mercado || 0) - (prod.precio || 0);
                        const comisionNexora = gananciaVendedor > 0 ? (gananciaVendedor * 0.05) : 0;

                        return (
                            <div key={prod.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col hover:shadow-md transition-shadow">

                                {/* IMAGEN */}
                                <div className="w-full h-44 overflow-hidden rounded-xl mb-4 bg-gray-50">
                                    <img
                                        src={prod.imagen}
                                        alt={prod.nombre}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "https://placehold.co/400x300?text=Sin+Imagen";
                                        }}
                                    />
                                </div>

                                <div className="flex flex-col flex-grow">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-lg font-bold text-gray-800 leading-tight uppercase">
                                            {prod.nombre}
                                        </h3>
                                        <span className={`text-[10px] px-2 py-1 rounded-lg font-bold ${prod.stock > 5 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                            Stock: {prod.stock}
                                        </span>
                                    </div>

                                    {/* DESGLOSE DE PRECIOS */}
                                    <div className="space-y-1 mt-2 mb-4 bg-gray-50 p-3 rounded-xl border border-gray-100">
                                        <div className="flex justify-between text-xs text-gray-500">
                                            <span>Precio Base:</span>
                                            {/* CAMBIADO A prod.precio para que coincida con tu DB */}
                                            <span className="font-semibold text-gray-700">${prod.precio}</span>
                                        </div>
                                        <div className="flex justify-between text-xs text-gray-500">
                                            <span>Comisión Nexora (%):</span>
                                            {/* VALOR CALCULADO DINÁMICAMENTE */}
                                            <span className="font-semibold text-gray-700">${comisionNexora.toFixed(0)}</span>
                                        </div>
                                        <hr className="border-gray-200 my-1" />
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs font-bold text-[#5294E2]">P. Sugerido:</span>
                                            <span className="text-lg font-black text-[#5294E2]">${prod.precio_mercado}</span>
                                        </div>
                                    </div>

                                    {/* BOTONES DE ACCIÓN */}
                                    <div className="flex gap-2 mt-auto">
                                        <button
                                            className="flex-1 bg-gray-100 text-gray-600 p-2 rounded-xl hover:bg-blue-50 hover:text-[#5294E2] transition-colors flex justify-center items-center gap-2 font-semibold text-sm"
                                            onClick={() => {
                                                setProductoAEditar(prod);
                                                setOpenEditModal(true);
                                            }}
                                        >
                                            ✏️ Editar
                                        </button>
                                        <button
                                            className="bg-gray-100 text-gray-400 p-2 rounded-xl hover:bg-red-50 hover:text-red-500 transition-colors"
                                            onClick={() => alert("Aquí llamaremos a la función de eliminar")}
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-gray-100">
                        <p className="text-gray-400 italic">No tienes productos publicados todavía.</p>
                    </div>
                )}
            </div>

            <ModalCrearProducto
                isOpen={openModal}
                onClose={() => {
                    setOpenModal(false);
                    obtenerDatos();
                }}
            />

            <ModalEditarProducto
                isOpen={openEditModal}
                onClose={() => setOpenEditModal(false)}
                producto={productoAEditar}
                onUpdate={obtenerDatos} // Refresca la lista tras editar
            />

        </main>
    );
}