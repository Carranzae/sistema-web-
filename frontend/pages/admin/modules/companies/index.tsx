import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import adminApi from '@/utils/adminApi'
import { Company } from '@/types/admin'
import AdminLayout from '../../components/AdminLayout'
import { CheckCircle, XCircle, Hourglass, Eye } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CompaniesPage() {
  const [searchTerm, setSearchTerm] = useState('')

  const { data: companies, isLoading, refetch } = useQuery({
    queryKey: ['admin/companies/pending'],
    queryFn: () => adminApi.get('/admin/companies/pending').then((res) => res.data)
  })

  const handleApprove = async (companyId: number, creditLimit: number) => {
    try {
      await adminApi.post(`/admin/companies/${companyId}/approve`, {
        credit_limit: creditLimit
      })
      toast.success('Empresa aprobada')
      refetch()
    } catch (error) {
      toast.error('Error al aprobar empresa')
    }
  }

  const handleReject = async (companyId: number) => {
    const reason = prompt('Ingresa el motivo del rechazo:')
    if (!reason) return

    try {
      await adminApi.post(`/admin/companies/${companyId}/reject`, { reason })
      toast.success('Empresa rechazada')
      refetch()
    } catch (error) {
      toast.error('Error al rechazar empresa')
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Gestión de Empresas</h1>
        </div>

        {/* Tarjetas de Resumen */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Pendientes</p>
                <p className="text-3xl font-bold">{companies?.length || 0}</p>
              </div>
              <Hourglass className="text-yellow-500" size={32} />
            </div>
          </div>
          {/* ...more cards... */}
        </div>

        {/* Tabla de Empresas */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <input
              type="text"
              placeholder="Buscar empresa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          {isLoading ? (
            <div className="p-8 text-center">Cargando...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Empresa</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">RUC</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Estado</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {companies?.map((company) => (
                    <tr key={company.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold">{company.business_name}</td>
                      <td className="px-6 py-4">{company.ruc}</td>
                      <td className="px-6 py-4">{company.admin_user?.email}</td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                          Pendiente
                        </span>
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        <Link href={`/admin/modules/companies/${company.id}`}>
                          <a className="text-blue-600 hover:underline flex items-center gap-1">
                            <Eye size={16} /> Ver
                          </a>
                        </Link>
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
