import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import { Search, Calendar, MapPin, Filter } from 'lucide-react'
import toast from 'react-hot-toast'

interface SearchFilters {
  start_date: string
  end_date: string
  trip_purpose: 'turismo' | 'trabajo_ligero' | 'mudanza'
  vehicle_type: string
  budget_max: number
  geographic_zone: string
}

export default function SearchVehiclesPage() {
  const [filters, setFilters] = useState<SearchFilters>({
    start_date: '',
    end_date: '',
    trip_purpose: 'turismo',
    vehicle_type: '',
    budget_max: 0,
    geographic_zone: 'lima'
  })

  const { data: vehicles, isLoading, refetch } = useQuery({
    queryKey: ['search/vehicles', filters],
    queryFn: () =>
      api
        .get('/customer/search-vehicles', { params: filters })
        .then((res) => res.data),
    enabled: !!filters.start_date && !!filters.end_date
  })

  const handleSearch = () => {
    if (!filters.start_date || !filters.end_date) {
      toast.error('Ingresa fechas de inicio y fin')
      return
    }

    if (new Date(filters.start_date) >= new Date(filters.end_date)) {
      toast.error('La fecha de fin debe ser posterior a la de inicio')
      return
    }

    refetch()
  }

  const handleAddToCart = (vehicleId: number) => {
    toast.success('Vehículo agregado al carrito')
    // Lógica para agregar al carrito
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-12">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-4xl font-bold mb-2">Encuentra tu Vehículo Perfecto</h1>
          <p className="text-blue-100">
            Miles de autos disponibles para tu próximo viaje o proyecto
          </p>
        </div>
      </div>

      <div className="container mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Panel de Filtros */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Filter size={24} />
                Filtros
              </h2>

              <div className="space-y-4">
                {/* Fechas */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="inline mr-2" size={16} />
                    Fecha Inicio
                  </label>
                  <input
                    type="date"
                    value={filters.start_date}
                    onChange={(e) =>
                      setFilters({ ...filters, start_date: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="inline mr-2" size={16} />
                    Fecha Fin
                  </label>
                  <input
                    type="date"
                    value={filters.end_date}
                    onChange={(e) =>
                      setFilters({ ...filters, end_date: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                {/* Motivo de Viaje (CRÍTICO) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Motivo de Viaje
                  </label>
                  <select
                    value={filters.trip_purpose}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        trip_purpose: e.target.value as any
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="turismo">🏖️ Turismo / Vacaciones</option>
                    <option value="trabajo_ligero">👔 Trabajo Ligero</option>
                    <option value="mudanza">📦 Mudanza / Transporte</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    ℹ️ Solo se muestran autos permitidos para este uso
                  </p>
                </div>

                {/* Tipo de Vehículo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Vehículo
                  </label>
                  <select
                    value={filters.vehicle_type}
                    onChange={(e) =>
                      setFilters({ ...filters, vehicle_type: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Todos</option>
                    <option value="sedan">Sedán</option>
                    <option value="suv">SUV</option>
                    <option value="pickup">Pickup</option>
                    <option value="van">Van</option>
                    <option value="truck">Camión</option>
                  </select>
                </div>

                {/* Presupuesto */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Presupuesto Máx (S/)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10"
                    value={filters.budget_max}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        budget_max: parseFloat(e.target.value)
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="Máximo por día"
                  />
                </div>

                {/* Zona Geográfica */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="inline mr-2" size={16} />
                    Zona
                  </label>
                  <select
                    value={filters.geographic_zone}
                    onChange={(e) =>
                      setFilters({ ...filters, geographic_zone: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="lima">Lima Metropolitana</option>
                    <option value="costa">Costa Peruana</option>
                    <option value="nacional">Todo Perú</option>
                  </select>
                </div>

                {/* Botón Buscar */}
                <button
                  onClick={handleSearch}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-semibold"
                >
                  <Search className="inline mr-2" size={18} />
                  Buscar
                </button>
              </div>
            </div>
          </div>

          {/* Resultados */}
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Buscando vehículos...</p>
              </div>
            ) : vehicles && vehicles.length > 0 ? (
              <div className="space-y-4">
                <p className="text-gray-600 font-semibold mb-4">
                  {vehicles.length} vehículos encontrados
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {vehicles.map((vehicle) => (
                    <div
                      key={vehicle.id}
                      className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden"
                    >
                      <div className="bg-gradient-to-r from-blue-400 to-blue-600 h-40 flex items-center justify-center">
                        <span className="text-white text-5xl">🚗</span>
                      </div>

                      <div className="p-4">
                        <h3 className="font-bold text-lg mb-2">
                          {vehicle.year} {vehicle.brand} {vehicle.model}
                        </h3>
                        <p className="text-gray-600 text-sm mb-3">
                          Placa: <span className="font-mono">{vehicle.plate}</span>
                        </p>

                        {/* Precio */}
                        <div className="bg-blue-50 p-3 rounded-lg mb-3">
                          <p className="text-2xl font-bold text-blue-600">
                            S/ {vehicle.calculated_price.toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-600">
                            Incluye seguro | {vehicle.days} días
                          </p>
                        </div>

                        {/* Características */}
                        <div className="text-xs text-gray-600 mb-4 space-y-1">
                          <p>✅ Apto: {vehicle.allowed_purposes.join(', ')}</p>
                          <p>📍 Zona: {vehicle.geographic_restriction}</p>
                        </div>

                        {/* Botones */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAddToCart(vehicle.id)}
                            className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-semibold"
                          >
                            Reservar
                          </button>
                          <button className="flex-1 border border-blue-600 text-blue-600 py-2 rounded-lg hover:bg-blue-50">
                            Ver Detalles
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <p className="text-gray-500 text-lg">
                  No hay vehículos disponibles con esos filtros
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
