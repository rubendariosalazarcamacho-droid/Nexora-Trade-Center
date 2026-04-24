import { Link } from "react-router-dom";

export default function HomePage() {
    return (
        <main className="p-6 max-w-4xl mx-auto">
            <section className="text-center my-10">
                <h1 className="text-4xl font-extrabold text-[#5294E2] mb-4">Bienvenido a Nexora</h1>
                <p className="text-gray-600 text-lg">Tu conexión directa con los mejores productos de Cali.</p>
            </section>

            {/* Rejilla de opciones de navegación */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Ir a la Tienda / Bodega */}
                <Link to="/bodega" className="p-6 border-2 border-blue-100 rounded-3xl hover:bg-blue-50 transition-all shadow-sm">
                    <h3 className="text-xl font-bold text-blue-800">📦 Ver Bodega</h3>
                    <p className="text-sm text-gray-500 mt-2">Explora todos los productos disponibles.</p>
                </Link>

                {/* Configurar Perfil */}
                <Link to="/perfil" className="p-6 border-2 border-blue-100 rounded-3xl hover:bg-blue-50 transition-all shadow-sm">
                    <h3 className="text-xl font-bold text-blue-800">👤 Mi Perfil</h3>
                    <p className="text-sm text-gray-500 mt-2">Completa tus datos para vender o proveer.</p>
                </Link>

                {/* Registro */}
                <Link to="/registro" className="p-6 border-2 border-gray-100 rounded-3xl hover:bg-gray-50 transition-all shadow-sm">
                    <h3 className="text-xl font-bold text-gray-800">📝 Crear Cuenta</h3>
                    <p className="text-sm text-gray-500 mt-2">Regístrate para empezar a usar Nexora.</p>
                </Link>

                {/* Login */}
                <Link to="/login" className="p-6 border-2 border-gray-100 rounded-3xl hover:bg-gray-50 transition-all shadow-sm">
                    <h3 className="text-xl font-bold text-gray-800">🔑 Iniciar Sesión</h3>
                    <p className="text-sm text-gray-500 mt-2">Accede a tu cuenta existente.</p>
                </Link>

            </div>
        </main>
    );
}