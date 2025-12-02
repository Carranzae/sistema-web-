import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import adminApi from '@/utils/adminApi'
import { Payment, PaymentStatistics } from '@/types/admin'
import AdminLayout from '../../components/AdminLayout'
import { CreditCard, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'

export default function PaymentsPage() {
  const [statusFilter, setStatusFilter] = useState('')

  const { data: response, isLoading, refetch } = useQuery({
    queryKey: ['admin/payments', statusFilter],
    queryFn: () =>
      adminApi
        .get('/admin/payments', {
          params: { status_filter: statusFilter }
        })
        .then((res) => res.data)
  })

  const { data: stats } = useQuery({
    queryKey: ['admin/payments/statistics'],
    queryFn: () =>
      adminApi.get('/admin/payments/statistics').then((res) => res.data)
  })

  const payments = response?.items || []

  const handleConfirm = async (paymentId: number) => {
    try {
      await adminApi.post(`/admin/payments/${paymentId}/confirm`)
      toast.success('Pago confirmado')
      refetch()
    } catch (error) {
      toast.error('Error')
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Gestión de Pagos</h1>

        {/* Estadísticas */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Transacciones</p>
                  <p className="text-3xl font-bold">{stats.total_transactions}</p>
                </div>
                <CreditCard className="text-blue-500" size={32} />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Completadas</p>
                  <p className="text-3xl font-bold">S/ {stats.completed_amount?.toFixed(2)}</p>
                </div>
                <CheckCircle className="text-green-500" size={32} />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Pendientes</p>
                  <p className="text-3xl font-bold">S/ {stats.pending_amount?.toFixed(2)}</p>
                </div>
                <AlertCircle className="text-yellow-500" size={32} />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Tasa de Éxito</p>
                  <p className="text-3xl font-bold">{stats.success_rate?.toFixed(1)}%</p>
                </div>
                <TrendingUp className="text-purple-500" size={32} />
              </div>
            </div>
          </div>
        )}

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Todos los estados</option>
            <option value="pending">Pendientes</option>
            <option value="completed">Completados</option>
            <option value="failed">Fallidos</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">Cargando...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold">ID Alquiler</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Monto</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Método</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Estado</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4"># {payment.rental_id}</td>
                      <td className="px-6 py-4 font-semibold">S/ {payment.amount.toFixed(2)}</td>
                      <td className="px-6 py-4">{payment.method}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            payment.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {payment.status === 'pending' && (
                          <button
                            onClick={() => handleConfirm(payment.id)}
                            className="text-green-600 hover:underline text-sm"
                          >
                            Confirmar
                          </button>
                        )}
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
