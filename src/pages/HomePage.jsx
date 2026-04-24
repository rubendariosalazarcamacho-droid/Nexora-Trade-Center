import { Link } from "react-router-dom";

export default function HomePage() {
    return (
        <main className="min-h-screen flex flex-col justify-center items-center text-center px-6 bg-gray-50">

            {/* HERO */}
            <section className="max-w-3xl">
                <h1 className="text-5xl font-extrabold text-[#5294E2] mb-6">
                    Nexora
                </h1>

                <p className="text-xl text-gray-700 mb-4">
                    El centro comercial digital donde proveedores y vendedores se conectan.
                </p>

                <p className="text-gray-500 mb-10">
                    Publica productos, crea tu tienda y empieza a vender sin complicaciones.
                </p>

                {/* CTA */}
                <div className="flex flex-col md:flex-row gap-4 justify-center">

                    <Link 
                        to="/registro"
                        className="bg-[#5294E2] text-white px-8 py-4 rounded-2xl font-bold hover:bg-[#417bc2] transition"
                    >
                        Quiero ser proveedor
                    </Link>

                    <Link 
                        to="/registro"
                        className="border-2 border-[#5294E2] text-[#5294E2] px-8 py-4 rounded-2xl font-bold hover:bg-blue-50 transition"
                    >
                        Quiero ser vendedor
                    </Link>

                </div>
            </section>

        </main>
    );
}