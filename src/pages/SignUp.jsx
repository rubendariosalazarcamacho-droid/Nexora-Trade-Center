import { useState } from "react"
import { supabase } from "../services/supabase"

export default function SignUp() {

    const [form, setForm] = useState(
        {
            email: "",
            password: ""
        }
    )

    function handleChange(e) {
        console.log("nombre del input: " + e.target.name)
        console.log("valor del input: " + e.target.value)

        setForm({
            ...form,
            [e.target.name]: e.target.value  // debe llevar corchetes por obligación, va y busca si existe el name en "form" y le asigna el valor, sino no se ponen corchetes crea otra propiedad

        })

    }

    async function handleSubmit(e) {
        e.preventDefault()
        
        const { data, error } = await supabase.auth.signUp({
            email: form.email,
            password: form.password
        })

        console.log(data)

        // Mensaje genérico para no dar pistas a terceros
        if (error) {
            alert("No se pudo completar el registro. Por favor, verifica los datos o intenta más tarde.")
            console.error("Detalle técnico (solo para ti):", error.message)
            return
        }

        if (data) {
            alert("Si los datos son correctos, recibirás un correo de confirmación en breve.")
            setForm({ email: "", password: "" })
        }
    }  

    
   
    return (
        <main>
            <div className="flex justify-center"><img className="mt-[50px] w-[120px] " src="/images/user2.svg" alt="icono usuario" /></div>
            <form onSubmit={handleSubmit} className="flex flex-col items-center p-12 gap-4">
                <input name="email" value={form.email} className="w-full h-[50px] border-2 border-[#5294E2] pl-4 rounded-2xl bg-gray-100" type="email" onChange={handleChange} placeholder="email" />
                <input name="password" value={form.password} className="w-full h-[50px] border-2 border-[#5294E2] pl-4 rounded-2xl bg-gray-50" type="password" onChange={handleChange} placeholder="password" />
                <button className="w-full h-[50px] bg-[#5294E2] pl-4 rounded-3xl text-white font-bold mt-8" type="submit">Registrarse</button>
            </form>
        </main>
    )
}