import { Routes, Route } from 'react-router-dom'
import SignUp from './pages/SignUp'
import Profiles from './pages/Profiles'
import HomePage from './pages/HomePage' 
import Bodega from './pages/Bodega'
import LoginPage from './pages/LoginPage'

function App() {
  return (
    <>
      <header className='p-4 bg-white shadow-sm flex justify-between items-center'>
        <h1 className='text-[#5294E2] font-bold text-xl'>Nexora Shop Cali</h1>
      </header>

      <Routes>
        {/* 1. Ahora la ruta raíz "/" carga la Home directamente */}
        <Route path="/" element={<HomePage />} />
        
        {/* 2. Otras rutas */}
        <Route path="/home" element={<HomePage />} />
        <Route path="/registro" element={<SignUp />} />
        <Route path="/perfil" element={<Profiles />} />
        <Route path="/bodega" element={<Bodega />} />
        <Route path="/login" element={<LoginPage/>} />

        <Route path="*" element={<div className="p-10">Página no encontrada</div>} />
      </Routes>
    </>
  )
}

export default App