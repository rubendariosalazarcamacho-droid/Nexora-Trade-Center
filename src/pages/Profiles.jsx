import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import { useNavigate } from "react-router-dom";

export default function Profiles() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);

    const [form, setForm] = useState({
        Nombre_completo: "",
        Telefono: "",
        Ciudad: "",
        Rol: "",
        Nombre_empresa: ""
    });

    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) navigate("/login");
        };
        checkUser();
    }, [navigate]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                alert("No hay sesión activa");
                navigate("/login");
                return;
            }

            let logoUrl = "";

            // 🔥 SI hay imagen nueva
            if (file) {

                // 📌 1. LISTAR TODOS LOS ARCHIVOS DEL USUARIO
                const { data: files, error: listError } = await supabase.storage
                    .from('logos')
                    .list(user.id);

                if (listError) {
                    console.error(listError);
                    throw new Error("Error listando archivos");
                }

                // 📌 2. ELIMINAR TODOS LOS ARCHIVOS (clave 🔥)
                if (files && files.length > 0) {
                    const pathsToDelete = files.map(f => `${user.id}/${f.name}`);

                    const { error: deleteError } = await supabase.storage
                        .from('logos')
                        .remove(pathsToDelete);

                    if (deleteError) {
                        console.error(deleteError);
                        throw new Error("Error eliminando logos anteriores");
                    }
                }

                // 📌 3. SUBIR NUEVO LOGO
                const fileExt = file.name.split('.').pop();
                const fileName = `logo.${fileExt}`;
                const filePath = `${user.id}/${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('logos')
                    .upload(filePath, file);

                if (uploadError) {
                    console.error(uploadError);
                    throw new Error("Error subiendo imagen");
                }

                // 📌 4. OBTENER URL
                const { data: { publicUrl } } = supabase.storage
                    .from('logos')
                    .getPublicUrl(filePath);

                // 📌 5. EVITAR CACHE
                logoUrl = `${publicUrl}?t=${Date.now()}`;
            }

            // 📌 ACTUALIZAR PERFIL
            const { error: updateError } = await supabase
                .from("profiles")
                .update({
                    Nombre_completo: form.Nombre_completo,
                    Telefono: form.Telefono,
                    Ciudad: form.Ciudad,
                    Rol: form.Rol,
                    Nombre_empresa: form.Nombre_empresa,
                    ...(logoUrl && { Logo: logoUrl })
                })
                .eq("id", user.id);

            if (updateError) {
                console.error(updateError);
                throw new Error("Error guardando perfil");
            }

            alert("Perfil actualizado correctamente");
            navigate("/home");

        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-lg max-w-md w-full flex flex-col gap-4">
                <h2 className="text-2xl font-bold text-[#5294E2] mb-2 text-center">Configura tu perfil</h2>

                <div className="flex flex-col items-center gap-2 mb-4">
                    <label className="cursor-pointer flex flex-col items-center">
                        <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-full flex items-center justify-center overflow-hidden bg-gray-50 hover:bg-gray-100 transition-colors">
                            {preview ? (
                                <img src={preview} alt="Vista previa" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-xs text-gray-400 text-center px-2">Sube el logo de tu tienda</span>
                            )}
                        </div>
                        <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                        <span className="text-xs text-[#5294E2] mt-2 font-medium">Cambiar imagen</span>
                    </label>
                </div>

                <input name="Nombre_completo" onChange={handleChange} placeholder="Nombre completo" className="w-full border p-3 rounded-xl" required />

                <div className="grid grid-cols-2 gap-2">
                    <input name="Telefono" onChange={handleChange} placeholder="Teléfono" className="border p-3 rounded-xl" />
                    <input name="Ciudad" onChange={handleChange} placeholder="Ciudad" className="border p-3 rounded-xl" />
                </div>

                <input name="Nombre_empresa" onChange={handleChange} placeholder="Nombre de tu tienda" className="w-full border p-3 rounded-xl" required />

                <div className="mt-4 flex flex-col gap-3">
                    <p className="text-sm font-semibold text-gray-600">Elige tu rol:</p>

                    <label className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer">
                        <input type="radio" name="Rol" value="proveedor" onChange={handleChange} required />
                        <span className="text-sm">Proveedor</span>
                    </label>

                    <label className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer">
                        <input type="radio" name="Rol" value="vendedor" onChange={handleChange} />
                        <span className="text-sm">Vendedor</span>
                    </label>
                </div>

                <button
                    disabled={loading}
                    type="submit"
                    className="mt-6 w-full bg-[#5294E2] text-white py-4 rounded-2xl font-bold"
                >
                    {loading ? "Guardando..." : "Guardar perfil"}
                </button>
            </form>
        </div>
    );
}