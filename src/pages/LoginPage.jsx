import { useState } from "react"
import { supabase } from "../services/supabase"
import { useNavigate, Link } from "react-router-dom"

export default function LoginPage() {
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [form, setForm] = useState({
        email: "",
        password: ""
    })

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        })
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setLoading(true)

        // Aquí es donde Supabase busca en esa tabla "oculta" de auth
        const { data, error } = await supabase.auth.signInWithPassword({
            email: form.email,
            password: form.password
        })

        setLoading(false)

        if (error) {
            alert("Error al iniciar sesión: Verifica tu correo y contraseña.")
            console.error(error.message)
            return
        }

        if (data.user) {

            // 1. Consultar el rol en profiles
            const { data: profile, error } = await supabase
                .from("profiles")
                .select("Rol")
                .eq("id", data.user.id)
                .single();

            if (error) {
                console.error(error);
                alert("Error obteniendo el perfil");
                return;
            }

            // 2. Redirigir según rol
            if (profile.Rol === "proveedor") {
                navigate("/dashboard-proveedor");
            } else if (profile.Rol === "vendedor") {
                // futuro
                navigate("/home");
            } else {
                // fallback
                navigate("/home");
            }
        }

    }

    return (
        <main className="min-h-screen bg-white">
            <div className="flex justify-center">
                <img className="mt-[50px] w-[120px]" src="/images/user2.svg" alt="icono usuario" />
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col items-center p-12 gap-4 max-w-md mx-auto">
                <h2 className="text-2xl font-bold text-[#5294E2] mb-2">Iniciar Sesión</h2>

                <input
                    name="email"
                    value={form.email}
                    className="w-full h-[50px] border-2 border-[#5294E2] pl-4 rounded-2xl bg-gray-100 focus:outline-none"
                    type="email"
                    onChange={handleChange}
                    placeholder="Tu correo electrónico"
                    required
                />

                <input
                    name="password"
                    value={form.password}
                    className="w-full h-[50px] border-2 border-[#5294E2] pl-4 rounded-2xl bg-gray-50 focus:outline-none"
                    type="password"
                    onChange={handleChange}
                    placeholder="Tu contraseña"
                    required
                />

                <button
                    disabled={loading}
                    className="w-full h-[50px] bg-[#5294E2] rounded-3xl text-white font-bold mt-8 hover:bg-[#417bc2] transition-colors disabled:opacity-50"
                    type="submit"
                >
                    {loading ? "Entrando..." : "Entrar"}
                </button>

                <p className="mt-4 text-sm text-gray-500">
                    ¿No tienes cuenta? <Link to="/registro" className="text-[#5294E2] font-bold">Regístrate aquí</Link>
                </p>
            </form>
        </main>
    )
}