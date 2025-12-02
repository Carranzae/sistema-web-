import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import dynamic from 'next/dynamic'
import adminApi from '@/utils/adminApi'
import AdminLayout from '../../components/AdminLayout'
import { MapPin, Activity, Truck } from 'lucide-react'

// Importar Map de forma dinámica
const Map = dynamic(() => import('react-map-gl').then((mod) => mod.default), {
  ssr: false
})

export default function GPSTrackingPage() {
  const [viewState, setViewState] = useState({
    longitude: -75.73,
    latitude: -11.94,
    zoom: 10
  })

  const { data: trackingData, isLoading, refetch } = useQuery({
    queryKey: ['admin/gps/tracking'],
    queryFn: () => adminApi.get('/admin/gps/tracking').then((res) => res.data),
    refetchInterval: 10000 // Actualizar cada 10 segundos
  })

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">GPS Tracking - Ojo de Dios</h1>
          <button
            onClick={() => refetch()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Actualizar
          </button>
        </div>

        {/* Resumen */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Vehículos en Alquiler</p>
                <p className="text-3xl font-bold">{trackingData?.length || 0}</p>
              </div>
              <Activity className="text-green-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Localizaciones Activas</p>
                <p className="text-3xl font-bold">
                  {trackingData?.filter((v) => v.last_update).length || 0}
                </p>
              </div>
              <MapPin className="text-blue-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Última Actualización</p>
                <p className="text-sm font-semibold">
                  {new Date().toLocaleTimeString()}
                </p>
              </div>
              <Truck className="text-orange-500" size={32} />
            </div>
          </div>
        </div>

        {/* Mapa */}
        <div className="bg-white rounded-lg shadow overflow-hidden h-96">
          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
            <p className="text-gray-500">
              Mapa de GPS (Requiere Mapbox/Google Maps token)
            </p>
          </div>
        </div>

        {/* Lista de Vehículos */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b bg-gray-50">
            <h2 className="text-lg font-bold">Vehículos Activos</h2>
          </div>

          {isLoading ? (
            <div className="p-8 text-center">Cargando...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Placa</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Vehículo</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Alquiler</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Ubicación</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Última Actualización</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {trackingData?.map((vehicle) => (
                    <tr key={vehicle.vehicle_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold">{vehicle.plate}</td>
                      <td className="px-6 py-4">
                        {vehicle.brand} {vehicle.model}
                      </td>
                      <td className="px-6 py-4">#{vehicle.active_rental_id}</td>
                      <td className="px-6 py-4 text-sm">
                        {vehicle.latitude && vehicle.longitude
                          ? `${vehicle.latitude.toFixed(4)}, ${vehicle.longitude.toFixed(4)}`
                          : 'Sin ubicación'}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {vehicle.last_update
                          ? new Date(vehicle.last_update).toLocaleTimeString()
                          : 'Sin datos'}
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
