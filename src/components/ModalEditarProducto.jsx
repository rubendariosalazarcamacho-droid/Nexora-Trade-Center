import { useState, useEffect, useRef } from "react";
import { supabase } from "../services/supabase";

export default function ModalEditarProducto({ isOpen, onClose, producto, onUpdate }) {
    const [nombre, setNombre] = useState("");
    const [categoria, setCategoria] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [precio, setPrecio] = useState("");
    const [precioMercado, setPrecioMercado] = useState("");
    const [stock, setStock] = useState("");
    const [imagenUrl, setImagenUrl] = useState(""); 
    const [loading, setLoading] = useState(false);
    
    // Referencia para limpiar el input de archivo físicamente
    const fileInputRef = useRef(null);

    // Cargar los datos del producto cuando se abre el modal
    useEffect(() => {
        if (producto) {
            setNombre(producto.nombre || "");
            setCategoria(producto.categoria || "");
            setDescripcion(producto.descripcion || "");
            setPrecio(producto.precio || "");
            setPrecioMercado(producto.precio_mercado || "");
            setStock(producto.stock || "");
            setImagenUrl(producto.imagen || "");
        }
    }, [producto]);

    // --- PASO 1: ELIMINAR IMAGEN DEL STORAGE ---
    const handleRemoveImage = async () => {
        try {
            setLoading(true);
            
            // Listamos todo lo que haya en la carpeta del producto (usando su ID)
            const { data: files, error: listError } = await supabase.storage
                .from("productos")
                .list(producto.id_producto);

            if (listError) throw listError;

            // Si hay archivos, los borramos todos para dejar la carpeta limpia
            if (files && files.length > 0) {
                const filesToRemove = files.map(f => `${producto.id_producto}/${f.name}`);
                const { error: removeError } = await supabase.storage
                    .from("productos")
                    .remove(filesToRemove);
                
                if (removeError) throw removeError;
            }

            // Limpiamos el estado y el input
            setImagenUrl(""); 
            if (fileInputRef.current) fileInputRef.current.value = "";
            
            alert("Imagen eliminada. Ahora puedes seleccionar una nueva.");

        } catch (error) {
            console.error("Error al eliminar:", error);
            alert("No se pudo eliminar la imagen: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    // --- PASO 2: CARGAR NUEVA IMAGEN ---
    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            setLoading(true);

            // Nombre de archivo único basado en tiempo para romper la caché del navegador
            const fileExt = file.name.split(".").pop();
            const fileName = `${Date.now()}.${fileExt}`; 
            const filePath = `${producto.id_producto}/${fileName}`;

            // Subida a la carpeta del producto
            const { error: uploadError } = await supabase.storage
                .from("productos")
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            // Obtener la URL pública
            const { data: { publicUrl } } = supabase.storage
                .from("productos")
                .getPublicUrl(filePath);

            // Actualizamos la previsualización
            setImagenUrl(publicUrl);
            alert("Nueva imagen cargada con éxito.");

        } catch (error) {
            console.error("Error al subir:", error);
            alert("Error al subir la imagen: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    // --- PASO 3: GUARDAR CAMBIOS EN BASE DE DATOS ---
    async function handleUpdate(e) {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase
                .from("productos")
                .update({
                    nombre,
                    categoria,
                    descripcion,
                    precio: parseFloat(precio) || 0,
                    precio_mercado: parseFloat(precioMercado) || 0,
                    stock: parseInt(stock) || 0,
                    imagen: imagenUrl // Guardamos la URL del Storage
                })
                .eq("id_producto", producto.id_producto);

            if (error) throw error;

            alert("Producto actualizado correctamente.");
            onUpdate(); // Función para refrescar la lista en el componente principal
            onClose();  // Cerrar el modal
        } catch (error) {
            console.error("Error al actualizar tabla:", error);
            alert("Error al guardar los cambios: " + error.message);
        } finally {
            setLoading(false);
        }
    }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-6 text-[#5294E2]">Editar Producto</h2>
                
                <form onSubmit={handleUpdate} className="space-y-6">
                    
                    {/* SECCIÓN DE IMAGEN */}
                    <div className="flex flex-col items-center p-6 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                        {imagenUrl ? (
                            <div className="text-center">
                                <img 
                                    src={imagenUrl} 
                                    alt="Vista previa" 
                                    className="w-48 h-48 object-cover rounded-xl mb-4 shadow-md bg-white border" 
                                />
                                <button 
                                    type="button" 
                                    onClick={handleRemoveImage}
                                    disabled={loading}
                                    className="bg-red-100 text-red-600 px-6 py-2 rounded-xl font-bold hover:bg-red-200 transition-all text-sm"
                                >
                                    {loading ? "Eliminando..." : "Eliminar para cambiar imagen"}
                                </button>
                            </div>
                        ) : (
                            <div className="text-center">
                                <div className="w-48 h-48 bg-gray-200 rounded-xl mb-4 flex items-center justify-center text-gray-400">
                                    <span className="text-xs uppercase font-bold text-center px-4">
                                        No hay imagen cargada
                                    </span>
                                </div>
                                <label className="cursor-pointer bg-[#5294E2] text-white px-6 py-2 rounded-xl font-bold hover:bg-[#417bc4] inline-block transition-all text-sm">
                                    {loading ? "Subiendo..." : "Seleccionar Nueva Imagen"}
                                    <input 
                                        ref={fileInputRef}
                                        type="file" 
                                        accept="image/*" 
                                        className="hidden" 
                                        onChange={handleImageUpload} 
                                        disabled={loading}
                                    />
                                </label>
                            </div>
                        )}
                    </div>

                    {/* CAMPOS DE TEXTO */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Nombre</label>
                            <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full p-3 border rounded-xl bg-gray-50 outline-none focus:bg-white" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Categoría</label>
                            <select value={categoria} onChange={(e) => setCategoria(e.target.value)} className="w-full p-3 border rounded-xl bg-gray-50 outline-none focus:bg-white cursor-pointer" required>
                                <option value="Tecnología">Tecnología</option>
                                <option value="Hogar">Hogar</option>
                                <option value="Moda">Moda</option>
                                <option value="Deportes">Deportes</option>
                                <option value="Ferretería">Ferretería</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Descripción</label>
                        <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} className="w-full p-3 border rounded-xl bg-gray-50 outline-none h-24 resize-none focus:bg-white" required />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Precio</label>
                            <input type="number" step="0.01" value={precio} onChange={(e) => setPrecio(e.target.value)} className="w-full p-3 border rounded-xl bg-gray-50 outline-none" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">P. Mercado</label>
                            <input type="number" step="0.01" value={precioMercado} onChange={(e) => setPrecioMercado(e.target.value)} className="w-full p-3 border rounded-xl bg-gray-50 outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Stock</label>
                            <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="w-full p-3 border rounded-xl bg-gray-50 outline-none" required />
                        </div>
                    </div>

                    {/* BOTONES DE ACCIÓN */}
                    <div className="flex gap-4 pt-4">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-2xl font-bold hover:bg-gray-200 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            disabled={loading || !imagenUrl} 
                            className="flex-1 bg-[#5294E2] text-white py-3 rounded-2xl font-bold hover:bg-[#417bc4] shadow-lg shadow-blue-100 disabled:opacity-50 transition-all"
                        >
                            {loading ? "Procesando..." : "Guardar Cambios"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}