import { Routes, Route, Link } from 'react-router-dom'
import SignUp from './pages/SignUp'
import Profiles from './pages/Profiles'
import HomePage from './pages/HomePage'
import Bodega from './pages/Bodega'
import LoginPage from './pages/LoginPage'
import DashboardProveedor from './pages/DashboardProveedor'

function App() {
  return (
    <>
      <header className='p-4 bg-white shadow-sm flex justify-between items-center'>
        {/* Logo */}
        <h1 className='text-[#5294E2] font-bold text-xl'>
          Nexora
        </h1>

        {/* Navegación */}
        <div className="flex gap-4">
          <Link to="/login" className="bg-[#5294E2] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#417bc2]">
            Iniciar sesión
          </Link>

          <Link to="/registro" className="bg-[#5294E2] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#417bc2]" >
            Crear cuenta
          </Link>
        </div>
      </header>

      <Routes>
        {/* 1. Ahora la ruta raíz "/" carga la Home directamente */}
        <Route path="/" element={<HomePage />} />

        {/* 2. Otras rutas */}
        <Route path="/home" element={<HomePage />} />
        <Route path="/registro" element={<SignUp />} />
        <Route path="/perfil" element={<Profiles />} />
        <Route path="/bodega" element={<Bodega />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard-proveedor" element={<DashboardProveedor />} />

        <Route path="*" element={<div className="p-10">Página no encontrada</div>} />
      </Routes>
    </>
  )
}

export default App