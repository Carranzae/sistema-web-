import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import adminApi from '@/utils/adminApi'
import AdminLayout from '../../components/AdminLayout'
import { Settings, Save } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const [settings, setSettings] = useState({})

  const { data: allSettings, isLoading } = useQuery({
    queryKey: ['admin/settings'],
    queryFn: () =>
      adminApi.get('/admin/settings').then((res) => {
        const settingsMap = {}
        res.data.settings.forEach((s) => {
          settingsMap[s.key] = s.value
        })
        setSettings(settingsMap)
        return res.data
      })
  })

  const handleUpdateSetting = async (key: string, value: string) => {
    try {
      await adminApi.post(`/admin/settings/${key}`, { value })
      toast.success('Configuración actualizada')
    } catch (error) {
      toast.error('Error al actualizar')
    }
  }

  const handleChange = (key: string, value: string) => {
    setSettings({ ...settings, [key]: value })
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Configuración del Sistema</h1>

        {isLoading ? (
          <div className="text-center">Cargando...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Configuraciones Financieras */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Settings size={24} />
                Configuraciones Financieras
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Comisión de Plataforma (%)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={settings.commission_rate || ''}
                      onChange={(e) => handleChange('commission_rate', e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                      step="0.01"
                      min="0"
                      max="1"
                    />
                    <button
                      onClick={() =>
                        handleUpdateSetting('commission_rate', settings.commission_rate)
                      }
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
                    >
                      <Save size={18} />
                      Guardar
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Depósito en Garantía (%)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={settings.deposit_percentage || ''}
                      onChange={(e) => handleChange('deposit_percentage', e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                      step="0.01"
                    />
                    <button
                      onClick={() =>
                        handleUpdateSetting('deposit_percentage', settings.deposit_percentage)
                      }
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                      <Save size={18} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Seguro por Día (S/)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={settings.insurance_per_day || ''}
                      onChange={(e) => handleChange('insurance_per_day', e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                      step="0.01"
                    />
                    <button
                      onClick={() =>
                        handleUpdateSetting('insurance_per_day', settings.insurance_per_day)
                      }
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                      <Save size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Configuraciones de Alquiler */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Settings size={24} />
                Configuraciones de Alquiler
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Máximo de Días
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={settings.max_rental_days || ''}
                      onChange={(e) => handleChange('max_rental_days', e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                    />
                    <button
                      onClick={() =>
                        handleUpdateSetting('max_rental_days', settings.max_rental_days)
                      }
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                      <Save size={18} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mínimo de Días
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={settings.min_rental_days || ''}
                      onChange={(e) => handleChange('min_rental_days', e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                    />
                    <button
                      onClick={() =>
                        handleUpdateSetting('min_rental_days', settings.min_rental_days)
                      }
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                      <Save size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Configuraciones de Seguridad */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Settings size={24} />
                Configuraciones de Seguridad
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.kyc_required === 'true'}
                      onChange={(e) =>
                        handleChange('kyc_required', e.target.checked ? 'true' : 'false')
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-medium">KYC Requerido</span>
                  </label>
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.facial_verification_required === 'true'}
                      onChange={(e) =>
                        handleChange(
                          'facial_verification_required',
                          e.target.checked ? 'true' : 'false'
                        )
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-medium">
                      Verificación Facial Requerida
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
