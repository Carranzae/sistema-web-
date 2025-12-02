import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
  const { data: pendingVerifications } = useQuery({
    queryKey: ['admin/pending-verifications'],
    queryFn: () => api.get('/admin/pending-verifications').then((res) => res.data)
  })

  const { data: activeRentals } = useQuery({
    queryKey: ['admin/active-rentals'],
    queryFn: () => api.get('/admin/active-rentals').then((res) => res.data)
  })

  const handleApproveCompany = async (companyId: number) => {
    try {
      await api.post(`/admin/approve-company/${companyId}`)
      toast.success('Empresa aprobada')
    } catch (error) {
      toast.error('Error al aprobar empresa')
    }
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-4xl font-bold mb-8">Panel de Administración</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-4">
            <AlertCircle className="text-yellow-500" size={32} />
            <div>
              <p className="text-gray-600">Pendiente Verificación</p>
              <p className="text-3xl font-bold">{pendingVerifications?.length || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-4">
            <CheckCircle className="text-green-500" size={32} />
            <div>
              <p className="text-gray-600">Alquileres Activos</p>
              <p className="text-3xl font-bold">{activeRentals?.length || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-4">
            <XCircle className="text-red-500" size={32} />
            <div>
              <p className="text-gray-600">Total Transacciones</p>
              <p className="text-3xl font-bold">$42,580</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4">Empresas Pendientes de Verificación</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2">Razón Social</th>
                <th className="px-4 py-2">RUC</th>
                <th className="px-4 py-2">Estado</th>
                <th className="px-4 py-2">Acción</th>
              </tr>
            </thead>
            <tbody>
              {pendingVerifications?.map((company) => (
                <tr key={company.id} className="border-b">
                  <td className="px-4 py-2">{company.business_name}</td>
                  <td className="px-4 py-2">{company.ruc}</td>
                  <td className="px-4 py-2">
                    <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">
                      Pendiente
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => handleApproveCompany(company.id)}
                      className="text-indigo-600 hover:underline font-semibold"
                    >
                      Aprobar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}