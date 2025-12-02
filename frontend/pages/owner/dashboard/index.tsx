import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import { Truck, DollarSign, AlertCircle, Calendar, Eye } from 'lucide-react'
import toast from 'react-hot-toast'

export default function OwnerDashboard() {
  const { data: stats } = useQuery({
    queryKey: ['owner/stats'],
    queryFn: () => api.get('/owner/stats').then((res) => res.data)
  })

  const { data: vehicles } = useQuery({
    queryKey: ['owner/vehicles'],
    queryFn: () => api.get('/owner/vehicles').then((res) => res.data)
  })

  const { data: activeRentals } = useQuery({
    queryKey: ['owner/rentals/active'],
    queryFn: () => api.get('/owner/rentals/active').then((res) => res.data)
  })

  const { data: alerts } = useQuery({
    queryKey: ['owner/alerts/documents'],
    queryFn: () => api.get('/owner/alerts/documents').then((res) => res.data)
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 text-white p-6 shadow-lg">
        <div className="container mx-auto">
          <h1 className="text-4xl font-bold">Mi Garaje</h1>
          <p className="text-green-100 mt-2">Gestiona tus vehículos y ganancias</p>
        </div>
      </div>

      <div className="container mx-auto p-6">
        {/* KPIs Principales */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Vehículos Activos</p>
                <p className="text-3xl font-bold">{stats?.active_vehicles || 0}</p>
              </div>
              <Truck className="text-blue-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Ganancias Mes</p>
                <p className="text-3xl font-bold">
                  S/ {stats?.monthly_earnings?.toFixed(2) || '0.00'}
                </p>
              </div>
              <DollarSign className="text-green-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Alquileres Activos</p>
                <p className="text-3xl font-bold">{activeRentals?.length || 0}</p>
              </div>
              <Calendar className="text-yellow-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Alertas</p>
                <p className="text-3xl font-bold">{alerts?.length || 0}</p>
              </div>
              <AlertCircle className="text-red-500" size={32} />
            </div>
          </div>
        </div>

        {/* Sección Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Alquileres Activos */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Alquileres Activos Ahora</h2>
              <Link href="/owner/rentals">
                <a className="text-green-600 hover:underline text-sm font-semibold">
                  Ver todos →
                </a>
              </Link>
            </div>

            {activeRentals?.length > 0 ? (
              <div className="space-y-4">
                {activeRentals.map((rental) => (
                  <div
                    key={rental.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg">
                          {rental.vehicle.plate} - {rental.vehicle.brand} {rental.vehicle.model}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          Cliente: {rental.user.full_name}
                        </p>
                        <p className="text-gray-600 text-sm">
                          Desde: {new Date(rental.start_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-600">
                          S/ {rental.daily_rate}
                        </p>
                        <p className="text-xs text-gray-500">por día</p>
                        <Link href={`/owner/rentals/${rental.id}`}>
                          <a className="text-blue-600 hover:underline text-sm mt-2 inline-block">
                            Ver detalles
                          </a>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No tienes alquileres activos</p>
                <Link href="/owner/vehicles">
                  <a className="text-green-600 hover:underline mt-2 inline-block">
                    Disponibilizar tus vehículos
                  </a>
                </Link>
              </div>
            )}
          </div>

          {/* Alertas de Documentos */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <AlertCircle className="text-red-500" size={24} />
              Alertas Importantes
            </h2>

            {alerts && alerts.length > 0 ? (
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-3 bg-red-50 border border-red-200 rounded-lg"
                  >
                    <p className="text-sm font-semibold text-red-800">
                      {alert.vehicle.plate}
                    </p>
                    <p className="text-xs text-red-700 mt-1">
                      {alert.message}
                    </p>
                    <p className="text-xs text-red-600 mt-2">
                      Vence: {new Date(alert.expiry_date).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 text-sm">
                  ✅ Todos tus documentos están al día
                </p>
              </div>
            )}

            <Link href="/owner/documents">
              <a className="block w-full mt-4 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 text-center font-semibold">
                Ver documentos
              </a>
            </Link>
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          <Link href="/owner/vehicles/new">
            <a className="bg-green-600 text-white rounded-lg p-6 hover:shadow-lg transition text-center">
              <Truck className="mx-auto mb-2" size={32} />
              <p className="font-bold">Agregar Vehículo</p>
            </a>
          </Link>

          <Link href="/owner/pricing">
            <a className="bg-blue-600 text-white rounded-lg p-6 hover:shadow-lg transition text-center">
              <DollarSign className="mx-auto mb-2" size={32} />
              <p className="font-bold">Mi Tarifa</p>
            </a>
          </Link>

          <Link href="/owner/availability">
            <a className="bg-purple-600 text-white rounded-lg p-6 hover:shadow-lg transition text-center">
              <Calendar className="mx-auto mb-2" size={32} />
              <p className="font-bold">Disponibilidad</p>
            </a>
          </Link>

          <Link href="/owner/earnings">
            <a className="bg-orange-600 text-white rounded-lg p-6 hover:shadow-lg transition text-center">
              <Eye className="mx-auto mb-2" size={32} />
              <p className="font-bold">Mis Ganancias</p>
            </a>
          </Link>
        </div>
      </div>
    </div>
  )
}
