import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import { Truck, Plus, Edit2, Trash2, AlertTriangle, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MyVehiclesPage() {
  const { data: vehicles, isLoading, refetch } = useQuery({
    queryKey: ['owner/vehicles'],
    queryFn: () => api.get('/owner/vehicles').then((res) => res.data?.items || [])
  })

  const handleDeleteVehicle = async (vehicleId: number) => {
    if (!confirm('¿Deseas eliminar este vehículo?')) return

    try {
      await api.delete(`/owner/vehicles/${vehicleId}`)
      toast.success('Vehículo eliminado')
      refetch()
    } catch (error) {
      toast.error('Error al eliminar')
    }
  }

  const handleToggleAvailability = async (vehicleId: number, currentStatus: boolean) => {
    try {
      await api.patch(`/owner/vehicles/${vehicleId}`, {
        is_available: !currentStatus
      })
      toast.success(
        currentStatus ? 'Vehículo no disponible' : 'Vehículo disponible'
      )
      refetch()
    } catch (error) {
      toast.error('Error')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Mi Garaje</h1>
          <Link href="/owner/vehicles/new">
            <a className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2">
              <Plus size={20} />
              Agregar Vehículo
            </a>
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-12">Cargando...</div>
        ) : vehicles?.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Truck className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600 text-lg">No tienes vehículos registrados</p>
            <Link href="/owner/vehicles/new">
              <a className="text-green-600 hover:underline mt-4 inline-block">
                Agrega tu primer vehículo
              </a>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition"
              >
                {/* Imagen */}
                <div className="bg-gradient-to-r from-green-400 to-green-600 h-40 flex items-center justify-center">
                  <Truck className="text-white" size={48} />
                </div>

                {/* Contenido */}
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg">
                        {vehicle.year} {vehicle.brand} {vehicle.model}
                      </h3>
                      <p className="text-sm text-gray-600">{vehicle.plate}</p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        vehicle.is_available
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {vehicle.is_available ? 'Disponible' : 'No Disponible'}
                    </span>
                  </div>

                  <p className="text-2xl font-bold text-green-600 mb-2">
                    S/ {vehicle.base_price}
                    <span className="text-xs text-gray-500">/día</span>
                  </p>

                  {/* Documentos */}
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">SOAT</span>
                      {vehicle.soat_valid ? (
                        <CheckCircle className="text-green-600" size={16} />
                      ) : (
                        <AlertTriangle className="text-red-600" size={16} />
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Tarjeta Propiedad</span>
                      {vehicle.title_valid ? (
                        <CheckCircle className="text-green-600" size={16} />
                      ) : (
                        <AlertTriangle className="text-red-600" size={16} />
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Rev. Técnica</span>
                      {vehicle.tech_review_valid ? (
                        <CheckCircle className="text-green-600" size={16} />
                      ) : (
                        <AlertTriangle className="text-red-600" size={16} />
                      )}
                    </div>
                  </div>

                  {/* Botones de Acción */}
                  <div className="flex gap-2">
                    <Link href={`/owner/vehicles/${vehicle.id}`}>
                      <a className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-center font-semibold text-sm">
                        <Edit2 className="inline mr-1" size={16} />
                        Editar
                      </a>
                    </Link>
                    <button
                      onClick={() =>
                        handleToggleAvailability(
                          vehicle.id,
                          vehicle.is_available
                        )
                      }
                      className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 text-center font-semibold text-sm"
                    >
                      {vehicle.is_available ? 'No Disponible' : 'Disponible'}
                    </button>
                    <button
                      onClick={() => handleDeleteVehicle(vehicle.id)}
                      className="bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
