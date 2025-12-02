import { useQuery } from '@tanstack/react-query'
import adminApi from '@/utils/adminApi'
import AdminLayout from '../../components/AdminLayout'
import { BarChart3, TrendingUp, Users, DollarSign } from 'lucide-react'

export default function AnalyticsPage() {
  const { data: dashboard } = useQuery({
    queryKey: ['admin/analytics/dashboard'],
    queryFn: () =>
      adminApi.get('/admin/analytics/dashboard').then((res) => res.data)
  })

  const { data: growth } = useQuery({
    queryKey: ['admin/analytics/growth'],
    queryFn: () => adminApi.get('/admin/analytics/growth').then((res) => res.data)
  })

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Analytics & Reportes</h1>

        {/* KPIs Principales */}
        {dashboard && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Usuarios</p>
                  <p className="text-3xl font-bold">{dashboard.users.total}</p>
                </div>
                <Users className="text-blue-500" size={32} />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Ingresos Totales</p>
                  <p className="text-3xl font-bold">
                    S/ {dashboard.revenue.total_revenue?.toFixed(0)}
                  </p>
                </div>
                <DollarSign className="text-green-500" size={32} />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Alquileres Activos</p>
                  <p className="text-3xl font-bold">{dashboard.rentals.active}</p>
                </div>
                <TrendingUp className="text-purple-500" size={32} />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Vehículos Disponibles</p>
                  <p className="text-3xl font-bold">{dashboard.vehicles.available}</p>
                </div>
                <BarChart3 className="text-orange-500" size={32} />
              </div>
            </div>
          </div>
        )}

        {/* Crecimiento */}
        {growth && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Crecimiento (Últimos 30 días)</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-600">Nuevos Usuarios</span>
                  <span className="font-bold">{growth.new_users}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-600">Nuevos Alquileres</span>
                  <span className="font-bold">{growth.new_rentals}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-600">Nuevos Vehículos</span>
                  <span className="font-bold">{growth.new_vehicles}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Ingresos</span>
                  <span className="font-bold">S/ {growth.revenue?.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Promedios Diarios</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-600">Usuarios/día</span>
                  <span className="font-bold">{growth.average_daily_users?.toFixed(0)}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Ingresos/día</span>
                  <span className="font-bold">S/ {growth.average_daily_revenue?.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
