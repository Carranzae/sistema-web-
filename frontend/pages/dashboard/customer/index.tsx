import { useState } from 'react'
import { useVehicles } from '@/hooks/useVehicles'
import { Calendar, MapPin, DollarSign } from 'lucide-react'

export default function CustomerDashboard() {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [budget, setBudget] = useState('')
  const [tripPurpose, setTripPurpose] = useState('turismo')

  const { searchVehicles } = useVehicles()
  const { data: vehicles, isLoading } = searchVehicles({
    start_date: startDate,
    end_date: endDate,
    budget: budget ? parseFloat(budget) : undefined,
    trip_purpose: tripPurpose
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6">
        <h1 className="text-4xl font-bold mb-8">Buscar Vehículos</h1>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="inline mr-2" size={16} />
                Fecha Inicio
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="inline mr-2" size={16} />
                Fecha Fin
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <DollarSign className="inline mr-2" size={16} />
                Presupuesto Máx
              </label>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="S/ 500"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="inline mr-2" size={16} />
                Propósito Viaje
              </label>
              <select
                value={tripPurpose}
                onChange={(e) => setTripPurpose(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="turismo">Turismo</option>
                <option value="trabajo_ligero">Trabajo Ligero</option>
                <option value="mudanza">Mudanza</option>
              </select>
            </div>
          </div>
        </div>

        {/* Listado de Vehículos */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Cargando vehículos...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {vehicles?.map((vehicle) => (
              <div
                key={vehicle.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition"
              >
                <div className="bg-gradient-to-r from-indigo-400 to-indigo-600 h-48 flex items-center justify-center">
                  <p className="text-white text-4xl font-bold">{vehicle.brand}</p>
                </div>
                <div className="p-4">
                  <h2 className="text-xl font-bold mb-2">
                    {vehicle.year} {vehicle.brand} {vehicle.model}
                  </h2>
                  <p className="text-gray-600 mb-4">{vehicle.vehicle_type}</p>
                  <p className="text-2xl font-bold text-indigo-600 mb-4">
                    S/ {vehicle.base_price} / día
                  </p>
                  <button className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition">
                    Reservar Ahora
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
