import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import adminApi from '@/utils/adminApi'
import { Vehicle } from '@/types/admin'
import AdminLayout from '../../components/AdminLayout'
import { Truck, CheckCircle, AlertCircle, Wrench } from 'lucide-react'
import toast from 'react-hot-toast'

export default function VehiclesPage() {
  const [statusFilter, setStatusFilter] = useState('')

  const { data: response, isLoading, refetch } = useQuery({
    queryKey: ['admin/vehicles', statusFilter],
    queryFn: () =>
      adminApi
        .get('/admin/vehicles', {
          params: { status_filter: statusFilter }
        })
        .then((res) => res.data)
  })

  const vehicles = response?.items || []
  const total = response?.total || 0

  const statuses = {
    available: vehicles.filter((v) => v.status === 'available').length,
    in_rental: vehicles.filter((v) => v.status === 'in_rental').length,
    maintenance: vehicles.filter((v) => v.status === 'maintenance').length
  }

  const handleMaintenance = async (vehicleId: number) => {
    const reason = prompt('Razón del mantenimiento:')
    if (!reason) return

    try {
      await adminApi.post(`/admin/vehicles/${vehicleId}/maintenance`, {
        reason,
        estimated_days: 7
      })
      toast.success('Vehículo en mantenimiento')
      refetch()
    } catch (error) {
      toast.error('Error')
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Gestión de Vehículos</h1>

        {/* Tarjetas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <p className="text-gray-600 text-sm">Total</p>
            <p className="text-3xl font-bold">{total}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <p className="text-gray-600 text-sm">Disponibles</p>
            <p className="text-3xl font-bold">{statuses.available}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
            <p className="text-gray-600 text-sm">En Alquiler</p>
            <p className="text-3xl font-bold">{statuses.in_rental}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
            <p className="text-gray-600 text-sm">Mantenimiento</p>
            <p className="text-3xl font-bold">{statuses.maintenance}</p>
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
            <option value="available">Disponibles</option>
            <option value="in_rental">En alquiler</option>
            <option value="maintenance">Mantenimiento</option>
          </select>
        </div>

        {/* ...existing table code... */}
      </div>
    </AdminLayout>
  )
}
