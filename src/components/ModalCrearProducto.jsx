import { useState } from "react";
import { supabase } from "../services/supabase";

export default function ModalCrearProducto({ isOpen, onClose, onUpdate }) {
    const categorias = [
        "General", "Tecnología", "Hogar", "Ferretería",
        "Ropa y accesorios", "Salud y belleza", "Deportes",
        "Juguetes", "Automotriz", "Alimentos"
    ];

    const [form, setForm] = useState({
        nombre: "",
        categoria: "",
        descripcion: "",
        precio: "",
        precio_mercado: "",
        stock: ""
    });

    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // 1. Obtener usuario
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                alert("Debes iniciar sesión");
                return;
            }

            // 2. CREAR PRODUCTO
            // Se usa el nombre de columna correcto: id_producto
            const { data, error } = await supabase
                .from("productos")
                .insert([
                    {
                        nombre: form.nombre,
                        categoria: form.categoria,
                        descripcion: form.descripcion,
                        precio: parseFloat(form.precio),
                        precio_mercado: parseFloat(form.precio_mercado) || 0,
                        stock: parseInt(form.stock) || 0,
                        id_user: user.id
                    }
                ])
                .select()
                .single();

            if (error) throw error;

            const producto = data;
            let imageUrl = "";

            // 3. SUBIR IMAGEN
            if (file) {
                const fileExt = file.name.split(".").pop();
                // Usamos producto.id_producto que es el nombre real de tu columna
                const filePath = `${producto.id_producto}/imagen.${fileExt}`;

                const { error: uploadError } = await supabase.storage
                    .from("productos")
                    .upload(filePath, file, {
                        upsert: true
                    });

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from("productos")
                    .getPublicUrl(filePath);

                imageUrl = publicUrl;
            }

            // 4. ACTUALIZAR PRODUCTO CON IMAGEN
            // CORRECCIÓN CLAVE: Se usa .eq("id_producto", ...) en lugar de .eq("id", ...)
            if (imageUrl) {
                const { error: updateError } = await supabase
                    .from("productos")
                    .update({ imagen: imageUrl })
                    .eq("id_producto", producto.id_producto); 
                
                if (updateError) throw updateError;
            }

            alert("Producto creado correctamente");
            if (onUpdate) onUpdate();
            onClose();

        } catch (error) {
            console.error("Error detallado:", error);
            alert("Error: " + (error.message || "No se pudo crear el producto"));
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md overflow-y-auto max-h-[95vh]">
                <h2 className="text-2xl font-bold mb-6 text-[#5294E2]">Crear nuevo producto</h2>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <input name="nombre" placeholder="Nombre" onChange={handleChange} className="border p-3 rounded-xl outline-none" required />
                    
                    <select name="categoria" onChange={handleChange} className="border p-3 rounded-xl outline-none" required>
                        <option value="">Selecciona categoría</option>
                        {categorias.map((cat, index) => <option key={index} value={cat}>{cat}</option>)}
                    </select>

                    <textarea name="descripcion" placeholder="Descripción" onChange={handleChange} className="border p-3 rounded-xl outline-none h-24 resize-none" />

                    <div className="grid grid-cols-2 gap-4">
                        <input name="precio" type="number" step="0.01" placeholder="Precio" onChange={handleChange} className="border p-3 rounded-xl outline-none" required />
                        <input name="precio_mercado" type="number" step="0.01" placeholder="P. Mercado" onChange={handleChange} className="border p-3 rounded-xl outline-none" />
                    </div>

                    <input name="stock" type="number" placeholder="Stock Inicial" onChange={handleChange} className="border p-3 rounded-xl outline-none" required />

                    <input type="file" accept="image/*" onChange={handleFileChange} className="border p-2 rounded-xl text-sm" required />

                    <div className="flex gap-3 mt-4">
                        <button type="button" onClick={onClose} className="flex-1 bg-gray-200 py-3 rounded-2xl font-bold">Cancelar</button>
                        <button type="submit" disabled={loading} className="flex-1 bg-[#5294E2] text-white py-3 rounded-2xl font-bold disabled:opacity-50">
                            {loading ? "Guardando..." : "Crear Producto"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}