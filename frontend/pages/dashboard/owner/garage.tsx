import { useState } from 'react'
import { useOwner } from '@/hooks/useOwner'
import { Plus, Upload, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function GaragePage() {
  const { getVehicles, createVehicle, uploadDocuments } = useOwner()
  const { data: vehicles } = getVehicles()
  const [showForm, setShowForm] = useState(false)

  const handleAddVehicle = async (formData: any) => {
    createVehicle(formData, {
      onSuccess: () => {
        toast.success('Vehículo añadido exitosamente')
        setShowForm(false)
      },
      onError: () => {
        toast.error('Error al añadir vehículo')
      }
    })
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Mi Garaje</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700"
        >
          <Plus size={20} />
          Añadir Vehículo
        </button>
      </div>

      {/* Formulario de Nuevo Vehículo */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">Nuevo Vehículo</h2>
          {/* Formulario aquí */}
        </div>
      )}

      {/* Lista de Vehículos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {vehicles?.map((vehicle) => (
          <div key={vehicle.id} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold">
                  {vehicle.year} {vehicle.brand} {vehicle.model}
                </h3>
                <p className="text-gray-600">{vehicle.plate}</p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  vehicle.status === 'available'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {vehicle.status}
              </span>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-4 flex items-start gap-2">
              <AlertCircle size={16} className="text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-blue-800">
                SOAT vence: {new Date(vehicle.soat_expiry).toLocaleDateString()}
              </p>
            </div>

            <button className="w-full bg-indigo-100 text-indigo-600 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-indigo-200">
              <Upload size={18} />
              Subir Documentos
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
