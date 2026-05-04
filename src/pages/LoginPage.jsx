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

        // 1. Intento de inicio de sesión en Auth de Supabase
        const { data, error: authError } = await supabase.auth.signInWithPassword({
            email: form.email,
            password: form.password
        })

        if (authError) {
            setLoading(false)
            alert("Error al iniciar sesión: Verifica tu correo y contraseña.")
            console.error(authError.message)
            return
        }

        // 2. Si el usuario existe, buscamos su información en la tabla 'profiles'
        if (data.user) {
            const { data: profile, error: profileError } = await supabase
                .from("profiles")
                .select("Rol")
                .eq("id", data.user.id)
                .single();

            setLoading(false)

            /**
             * LÓGICA DE REDIRECCIÓN:
             * Si hay un error (ej: el perfil no existe aún), 
             * o si el perfil existe pero no tiene un Rol asignado,
             * lo enviamos a la página de perfil.
             */
            if (profileError || !profile || !profile.Rol) {
                console.log("Usuario sin perfil completo. Redirigiendo a /perfil...");
                navigate("/perfil");
                return;
            }

            // 3. Si tiene perfil y Rol, lo enviamos a su Dashboard correspondiente
            if (profile.Rol === "proveedor") {
                navigate("/dashboard-proveedor");
            } else if (profile.Rol === "vendedor") {
                // Aquí puedes cambiarlo a /dashboard-vendedor cuando lo tengas listo
                navigate("/home");
            } else {
                // Fallback por si acaso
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