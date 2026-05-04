import { useState } from "react"
import { supabase } from "../services/supabase"
import { useNavigate } from "react-router-dom" // Añadido

export default function SignUp() {
    const navigate = useNavigate() // Inicializado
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
        
        const { data, error } = await supabase.auth.signUp({
            email: form.email,
            password: form.password
        })

        if (error) {
            alert("No se pudo completar el registro: " + error.message)
            return
        }

        if (data.user) {
            alert("Registro exitoso. Ahora completa tu perfil para continuar.")
            // Redirigir inmediatamente a completar perfil
            navigate("/perfil") 
        }
    }   

    return (
        <main>
            <div className="flex justify-center">
                <img className="mt-[50px] w-[120px]" src="/images/user2.svg" alt="icono usuario" />
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col items-center p-12 gap-4 max-w-md mx-auto">
                <h2 className="text-2xl font-bold text-[#5294E2] mb-2">Crear Cuenta</h2>
                <input name="email" value={form.email} className="w-full h-[50px] border-2 border-[#5294E2] pl-4 rounded-2xl bg-gray-100" type="email" onChange={handleChange} placeholder="email" required />
                <input name="password" value={form.password} className="w-full h-[50px] border-2 border-[#5294E2] pl-4 rounded-2xl bg-gray-50" type="password" onChange={handleChange} placeholder="password" required />
                <button className="w-full h-[50px] bg-[#5294E2] rounded-3xl text-white font-bold mt-8" type="submit">Registrarse</button>
            </form>
        </main>
    )
}