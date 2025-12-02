import { useState } from 'react'
import { useForm } from 'react-hook-form'
import api from '@/utils/api'
import { DollarSign, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface PricingRules {
  base_price: number
  tourism_multiplier: number
  mining_multiplier: number
  delivery_multiplier: number
  apt_tourism: boolean
  apt_mining: boolean
  apt_delivery: boolean
  geographic_restriction: 'lima' | 'costa' | 'nacional'
}

export default function PricingPage() {
  const { register, handleSubmit, formState: { errors } } = useForm<PricingRules>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (data: PricingRules) => {
    setIsSubmitting(true)
    try {
      await api.post('/owner/pricing-rules', data)
      toast.success('Reglas de tarifa actualizadas')
    } catch (error) {
      toast.error('Error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6 max-w-4xl">
        <h1 className="text-3xl font-bold mb-2">Mi Tarifa y Reglas de Uso</h1>
        <p className="text-gray-600 mb-8">
          Configura tu precio base y los multiplicadores según el tipo de uso
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Sección 1: Precio Base */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <DollarSign className="text-green-600" size={24} />
              Precio Base
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Precio por Día (S/)
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('base_price', {
                    required: 'Requerido',
                    min: { value: 0, message: 'Mínimo 0' }
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="Ej: 150.00"
                />
                {errors.base_price && (
                  <p className="text-red-500 text-xs mt-1">{errors.base_price.message}</p>
                )}
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Ejemplo de cálculo:</p>
                <p className="text-2xl font-bold text-green-600 mt-2">
                  S/ 150 × 7 días = S/ 1,050
                </p>
                <p className="text-xs text-gray-500 mt-1">Sin multiplicadores</p>
              </div>
            </div>
          </div>

          {/* Sección 2: Usos Permitidos */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">¿Para Qué Usos Disponibilizar?</h2>

            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg hover:border-green-400 transition">
                <input
                  type="checkbox"
                  id="apt_tourism"
                  {...register('apt_tourism')}
                  className="mt-1 w-5 h-5 text-green-600"
                />
                <div className="flex-1">
                  <label htmlFor="apt_tourism" className="font-semibold cursor-pointer">
                    🏖️ Turismo
                  </label>
                  <p className="text-sm text-gray-600">
                    Para viajes vacacionales, excursiones y tour
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg hover:border-green-400 transition">
                <input
                  type="checkbox"
                  id="apt_mining"
                  {...register('apt_mining')}
                  className="mt-1 w-5 h-5 text-green-600"
                />
                <div className="flex-1">
                  <label htmlFor="apt_mining" className="font-semibold cursor-pointer">
                    ⛏️ Minería / Obra / Construcción
                  </label>
                  <p className="text-sm text-gray-600">
                    Para proyectos, transportación de materiales y trabajos pesados
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg hover:border-green-400 transition">
                <input
                  type="checkbox"
                  id="apt_delivery"
                  {...register('apt_delivery')}
                  className="mt-1 w-5 h-5 text-green-600"
                />
                <div className="flex-1">
                  <label htmlFor="apt_delivery" className="font-semibold cursor-pointer">
                    📦 Delivery / Logística
                  </label>
                  <p className="text-sm text-gray-600">
                    Para entregas, distribución y transporte de pequeñas cargas
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sección 3: Multiplicadores de Precio */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Multiplicadores de Precio</h2>
            <p className="text-sm text-gray-600 mb-4">
              El precio final = Precio Base × Multiplicador del Uso
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Turismo (x)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.1"
                    defaultValue="1.0"
                    {...register('tourism_multiplier')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    min="1"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  S/ 150 × <span className="font-bold">1.0</span> = S/ 150
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minería/Obra (x)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.1"
                    defaultValue="1.5"
                    {...register('mining_multiplier')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    min="1"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  S/ 150 × <span className="font-bold">1.5</span> = S/ 225
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Delivery (x)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.1"
                    defaultValue="1.3"
                    {...register('delivery_multiplier')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    min="1"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  S/ 150 × <span className="font-bold">1.3</span> = S/ 195
                </p>
              </div>
            </div>
          </div>

          {/* Sección 4: Restricción Geográfica */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Zona de Operación</h2>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  id="lima"
                  value="lima"
                  {...register('geographic_restriction')}
                  className="w-4 h-4"
                />
                <label htmlFor="lima" className="cursor-pointer">
                  <span className="font-semibold">Solo Lima Metropolitana</span>
                  <p className="text-sm text-gray-600">Opción más restrictiva</p>
                </label>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  id="costa"
                  value="costa"
                  {...register('geographic_restriction')}
                  className="w-4 h-4"
                />
                <label htmlFor="costa" className="cursor-pointer">
                  <span className="font-semibold">Costa Peruana</span>
                  <p className="text-sm text-gray-600">Lima, Arequipa, Nazca, etc.</p>
                </label>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  id="nacional"
                  value="nacional"
                  {...register('geographic_restriction')}
                  className="w-4 h-4"
                />
                <label htmlFor="nacional" className="cursor-pointer">
                  <span className="font-semibold">Todo Perú</span>
                  <p className="text-sm text-gray-600">Opción más flexible (mayor riesgo)</p>
                </label>
              </div>
            </div>
          </div>

          {/* Botón Submit */}
          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 font-bold flex items-center justify-center gap-2"
            >
              <CheckCircle2 size={20} />
              {isSubmitting ? 'Guardando...' : 'Guardar Configuración'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
