import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import {
  BarChart3, Users, TrendingUp, Building2, AlertCircle, MapPin,
  LogOut, Settings, Eye, CheckCircle, XCircle
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
  const router = useRouter()
  const [admin, setAdmin] = useState(null)
  const [permissions, setPermissions] = useState([])

  useEffect(() => {
    const adminData = localStorage.getItem('admin')
    const permsData = localStorage.getItem('admin_permissions')

    if (!adminData) {
      router.push('/admin/login')
      return
    }

    setAdmin(JSON.parse(adminData))
    setPermissions(JSON.parse(permsData || '[]'))
  }, [router])

  const { data: analytics } = useQuery({
    queryKey: ['admin/analytics'],
    queryFn: () =>
      api.get('/admin/analytics/dashboard').then((res) => res.data),
    enabled: !!admin
  })

  const { data: pendingCompanies } = useQuery({
    queryKey: ['admin/pending-companies'],
    queryFn: () =>
      api.get('/admin/companies/pending').then((res) => res.data),
    enabled: !!admin && permissions.includes('approve_companies')
  })

  const handleLogout = async () => {
    try {
      await api.post('/auth/admin/logout')
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin')
      localStorage.removeItem('admin_permissions')
      toast.success('Sesión cerrada')
      router.push('/admin/login')
    } catch (error) {
      toast.error('Error al cerrar sesión')
    }
  }

  if (!admin) {
    return <div className="flex items-center justify-center h-screen">Cargando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-red-600 text-white shadow-md">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">🛡️ Panel de Administración</h1>
            <p className="text-red-100 text-sm">Nivel: {admin?.admin_level?.toUpperCase()}</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleLogout}
              className="bg-red-700 hover:bg-red-800 px-4 py-2 rounded-lg flex items-center gap-2 transition"
            >
              <LogOut size={20} />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Tarjetas de Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Usuarios</p>
                <p className="text-3xl font-bold text-gray-900">{analytics?.total_users || 0}</p>
              </div>
              <Users className="text-blue-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Alquileres Activos</p>
                <p className="text-3xl font-bold text-gray-900">{analytics?.active_rentals || 0}</p>
              </div>
              <TrendingUp className="text-green-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Empresas Verificadas</p>
                <p className="text-3xl font-bold text-gray-900">{analytics?.verified_companies || 0}</p>
              </div>
              <Building2 className="text-purple-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Alquileres</p>
                <p className="text-3xl font-bold text-gray-900">{analytics?.total_rentals || 0}</p>
              </div>
              <BarChart3 className="text-yellow-500" size={32} />
            </div>
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {permissions.includes('approve_companies') && (
            <button
              onClick={() => router.push('/admin/companies')}
              className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition text-left"
            >
              <CheckCircle className="text-green-500 mb-4" size={32} />
              <h3 className="font-bold text-lg mb-2">Gestión de Empresas</h3>
              <p className="text-gray-600 text-sm">Aprobar/Rechazar empresas nuevas</p>
              <p className="text-red-600 font-bold mt-2">{pendingCompanies?.length || 0} Pendientes</p>
            </button>
          )}

          {permissions.includes('view_gps_tracking') && (
            <button
              onClick={() => router.push('/admin/gps-tracking')}
              className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition text-left"
            >
              <MapPin className="text-blue-500 mb-4" size={32} />
              <h3 className="font-bold text-lg mb-2">GPS Tracking</h3>
              <p className="text-gray-600 text-sm">Ver ubicación de todos los vehículos</p>
            </button>
          )}

          {permissions.includes('manage_disputes') && (
            <button
              onClick={() => router.push('/admin/incidents')}
              className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition text-left"
            >
              <AlertCircle className="text-yellow-500 mb-4" size={32} />
              <h3 className="font-bold text-lg mb-2">Siniestros</h3>
              <p className="text-gray-600 text-sm">Gestionar disputas y choques reportados</p>
            </button>
          )}
        </div>

        {/* Tabla de Empresas Pendientes */}
        {permissions.includes('approve_companies') && pendingCompanies?.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold mb-4">Empresas Pendientes de Aprobación</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 border-b">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Empresa</th>
                    <th className="px-4 py-3 font-semibold">RUC</th>
                    <th className="px-4 py-3 font-semibold">Contacto</th>
                    <th className="px-4 py-3 font-semibold">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingCompanies?.map((company) => (
                    <tr key={company.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 font-semibold">{company.business_name}</td>
                      <td className="px-4 py-3">{company.ruc}</td>
                      <td className="px-4 py-3">{company.admin_user?.email}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() =>
                            router.push(`/admin/companies/${company.id}`)
                          }
                          className="text-indigo-600 hover:underline font-semibold"
                        >
                          Revisar →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
