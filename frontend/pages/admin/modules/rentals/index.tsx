import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import adminApi from '@/utils/adminApi'
import { Rental } from '@/types/admin'
import AdminLayout from '../../components/AdminLayout'
import { FileCheck, Activity, TrendingUp, Clock } from 'lucide-react'

export default function RentalsPage() {
  const [statusFilter, setStatusFilter] = useState('')

  const { data: response, isLoading } = useQuery({
    queryKey: ['admin/rentals', statusFilter],
    queryFn: () =>
      adminApi
        .get('/admin/rentals/all', {
          params: { status: statusFilter }
        })
        .then((res) => res.data)
  })

  const rentals = response?.items || []
  const total = response?.total || 0

  const stats = {
    active: rentals.filter((r) => r.status === 'active').length,
    completed: rentals.filter((r) => r.status === 'completed').length,
    cancelled: rentals.filter((r) => r.status === 'cancelled').length,
    pending: rentals.filter((r) => r.status === 'pending').length
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Gestión de Alquileres</h1>

        {/* Tarjetas de Resumen */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Alquileres</p>
                <p className="text-3xl font-bold">{total}</p>
              </div>
              <FileCheck className="text-blue-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Activos</p>
                <p className="text-3xl font-bold">{stats.active}</p>
              </div>
              <Activity className="text-green-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Completados</p>
                <p className="text-3xl font-bold">{stats.completed}</p>
              </div>
              <TrendingUp className="text-purple-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Cancelados</p>
                <p className="text-3xl font-bold">{stats.cancelled}</p>
              </div>
              <Clock className="text-red-500" size={32} />
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Todos los estados</option>
            <option value="pending">Pendientes</option>
            <option value="active">Activos</option>
            <option value="completed">Completados</option>
            <option value="cancelled">Cancelados</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">Cargando...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold">ID</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Cliente</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Vehículo</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Tipo</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Fechas</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Monto</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Estado</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {rentals.map((rental) => (
                    <tr key={rental.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold"># {rental.id}</td>
                      <td className="px-6 py-4">{rental.user?.full_name}</td>
                      <td className="px-6 py-4">{rental.vehicle?.plate}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-800 rounded">
                          {rental.rental_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {new Date(rental.start_date).toLocaleDateString()} -{' '}
                        {new Date(rental.end_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 font-semibold">S/ {rental.total_amount.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            rental.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : rental.status === 'completed'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {rental.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Link href={`/admin/modules/rentals/${rental.id}`}>
                          <a className="text-blue-600 hover:underline text-sm">Ver</a>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
