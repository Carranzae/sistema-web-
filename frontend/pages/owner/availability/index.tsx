import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import { Calendar, X, Lock } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AvailabilityPage() {
  const [selectedVehicle, setSelectedVehicle] = useState<number | null>(null)
  const [selectedDates, setSelectedDates] = useState<string[]>([])
  const [reason, setReason] = useState('maintenance')
  const [notes, setNotes] = useState('')
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const { data: vehicles } = useQuery({
    queryKey: ['owner/vehicles'],
    queryFn: () => api.get('/owner/vehicles').then((res) => res.data?.items || [])
  })

  const { data: monthData, refetch } = useQuery({
    queryKey: ['owner/availability/month', selectedVehicle, currentMonth.getFullYear(), currentMonth.getMonth() + 1],
    queryFn: () => {
      if (!selectedVehicle) return null
      return api
        .get(`/owner/availability/month/${selectedVehicle}`, {
          params: {
            year: currentMonth.getFullYear(),
            month: currentMonth.getMonth() + 1
          }
        })
        .then((res) => res.data)
    },
    enabled: !!selectedVehicle
  })

  const handleBlockDates = async () => {
    if (selectedDates.length === 0) {
      toast.error('Selecciona al menos una fecha')
      return
    }

    try {
      await api.post(`/owner/availability/vehicle/${selectedVehicle}/block-dates`, {
        dates: selectedDates,
        reason,
        notes: notes || null
      })
      toast.success('Fechas bloqueadas')
      setSelectedDates([])
      setReason('maintenance')
      setNotes('')
      refetch()
    } catch (error) {
      toast.error('Error')
    }
  }

  const toggleDate = (dateStr: string) => {
    setSelectedDates((prev) =>
      prev.includes(dateStr)
        ? prev.filter((d) => d !== dateStr)
        : [...prev, dateStr]
    )
  }

  const getDayCell = (day: number, month: number) => {
    const date = new Date(currentMonth.getFullYear(), month, day)
    const dateStr = date.toISOString().split('T')[0]
    const isBlocked = monthData?.blocked_dates.includes(dateStr)
    const isSelected = selectedDates.includes(dateStr)

    return (
      <button
        key={day}
        onClick={() => !isBlocked && toggleDate(dateStr)}
        disabled={isBlocked}
        className={`p-2 rounded-lg text-sm font-semibold transition ${
          isBlocked
            ? 'bg-red-100 text-red-800 cursor-not-allowed'
            : isSelected
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 hover:bg-gray-200'
        }`}
      >
        {day}
      </button>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
          <Calendar size={32} />
          Calendario de Disponibilidad
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Panel Izquierdo: Selector de Vehículo */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Mis Vehículos</h2>

              <div className="space-y-2">
                {vehicles?.map((vehicle) => (
                  <button
                    key={vehicle.id}
                    onClick={() => setSelectedVehicle(vehicle.id)}
                    className={`w-full p-3 rounded-lg border-2 transition text-left ${
                      selectedVehicle === vehicle.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-300 hover:border-blue-300'
                    }`}
                  >
                    <p className="font-semibold">{vehicle.plate}</p>
                    <p className="text-sm text-gray-600">
                      {vehicle.brand} {vehicle.model}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Panel Derecho: Calendario y Configuración */}
          <div className="lg:col-span-2 space-y-6">
            {selectedVehicle && (
              <>
                {/* Calendario */}
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold">
                      {currentMonth.toLocaleString('es-ES', { month: 'long', year: 'numeric' })}
                    </h2>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                        className="px-3 py-1 border rounded-lg hover:bg-gray-100"
                      >
                        ← Anterior
                      </button>
                      <button
                        onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                        className="px-3 py-1 border rounded-lg hover:bg-gray-100"
                      >
                        Siguiente →
                      </button>
                    </div>
                  </div>

                  {/* Grid de días */}
                  <div className="grid grid-cols-7 gap-2 mb-4">
                    {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((day) => (
                      <div key={day} className="text-center font-bold text-xs text-gray-600">
                        {day}
                      </div>
                    ))}

                    {monthData?.calendar.map((week, weekIdx) =>
                      week.map((day, dayIdx) => (
                        <div key={`${weekIdx}-${dayIdx}`}>
                          {day === 0 ? (
                            <div></div>
                          ) : (
                            getDayCell(day, currentMonth.getMonth())
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  <div className="flex gap-4 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-red-100 border border-red-800 rounded"></div>
                      <span>Bloqueado</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-blue-600 rounded"></div>
                      <span>Seleccionado</span>
                    </div>
                  </div>
                </div>

                {/* Formulario */}
                {selectedDates.length > 0 && (
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-bold mb-4">
                      {selectedDates.length} fecha(s) seleccionada(s)
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Razón del Bloqueo
                        </label>
                        <select
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        >
                          <option value="maintenance">🔧 Mantenimiento</option>
                          <option value="personal_use">👤 Uso Personal</option>
                          <option value="other">📝 Otro</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">Notas (Opcional)</label>
                        <textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                          rows={3}
                          placeholder="Detalles adicionales..."
                        />
                      </div>

                      <button
                        onClick={handleBlockDates}
                        className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 font-bold flex items-center justify-center gap-2"
                      >
                        <Lock size={20} />
                        Bloquear Fechas
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
