import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import { CheckCircle, XCircle, Hourglass } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CompaniesManagementPage() {
  const [creditLimit, setCreditLimit] = useState<{ [key: number]: string }>({})

  const { data: pendingCompanies, refetch } = useQuery({
    queryKey: ['admin/pending-companies'],
    queryFn: () => api.get('/admin/companies/pending').then((res) => res.data)
  })

  const handleApprove = async (companyId: number) => {
    try {
      const limit = parseFloat(creditLimit[companyId] || '0')
      await api.post(`/admin/companies/${companyId}/approve`, {
        credit_limit: limit
      })
      toast.success('Empresa aprobada')
      refetch()
    } catch (error) {
      toast.error('Error al aprobar empresa')
    }
  }

  const handleReject = async (companyId: number, reason: string) => {
    try {
      await api.post(`/admin/companies/${companyId}/reject`, { reason })
      toast.success('Empresa rechazada')
      refetch()
    } catch (error) {
      toast.error('Error al rechazar empresa')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="container mx-auto">
        <h1 className="text-4xl font-bold mb-8">Gestión de Empresas</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
            <Hourglass className="text-yellow-500 mb-2" size={28} />
            <p className="text-gray-600">Pendientes</p>
            <p className="text-2xl font-bold">{pendingCompanies?.length || 0}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Empresa</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">RUC</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Límite Crédito</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {pendingCompanies?.map((company) => (
                  <tr key={company.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold">{company.business_name}</td>
                    <td className="px-6 py-4">{company.ruc}</td>
                    <td className="px-6 py-4">{company.admin_user?.email}</td>
                    <td className="px-6 py-4">
                      <input
                        type="number"
                        placeholder="Ej: 50000"
                        value={creditLimit[company.id] || ''}
                        onChange={(e) =>
                          setCreditLimit({ ...creditLimit, [company.id]: e.target.value })
                        }
                        className="px-3 py-1 border rounded w-32"
                      />
                    </td>
                    <td className="px-6 py-4 flex gap-2">
                      <button
                        onClick={() => handleApprove(company.id)}
                        className="bg-green-500 text-white px-3 py-1 rounded flex items-center gap-1 hover:bg-green-600"
                      >
                        <CheckCircle size={16} />
                        Aprobar
                      </button>
                      <button
                        onClick={() => handleReject(company.id, 'Documentos incompletos')}
                        className="bg-red-500 text-white px-3 py-1 rounded flex items-center gap-1 hover:bg-red-600"
                      >
                        <XCircle size={16} />
                        Rechazar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
