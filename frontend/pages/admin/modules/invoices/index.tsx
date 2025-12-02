import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import adminApi from '@/utils/adminApi'
import { Invoice } from '@/types/admin'
import AdminLayout from '../../components/AdminLayout'
import { FileText, Send, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function InvoicesPage() {
  const [statusFilter, setStatusFilter] = useState('')

  const { data: response, isLoading, refetch } = useQuery({
    queryKey: ['admin/invoices', statusFilter],
    queryFn: () =>
      adminApi
        .get('/admin/invoices', {
          params: { status_filter: statusFilter }
        })
        .then((res) => res.data)
  })

  const invoices = response?.items || []
  const total = response?.total || 0

  const handleSendInvoice = async (invoiceId: number) => {
    try {
      await adminApi.post(`/admin/invoices/${invoiceId}/send`)
      toast.success('Factura enviada')
      refetch()
    } catch (error) {
      toast.error('Error al enviar')
    }
  }

  const handleCancelInvoice = async (invoiceId: number) => {
    const reason = prompt('Razón de cancelación:')
    if (!reason) return

    try {
      await adminApi.post(`/admin/invoices/${invoiceId}/cancel`, { reason })
      toast.success('Factura cancelada')
      refetch()
    } catch (error) {
      toast.error('Error al cancelar')
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Gestión de Facturas</h1>

        {/* Resumen */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-gray-600 text-sm">Total Facturas</p>
              <p className="text-3xl font-bold">{total}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Borradores</p>
              <p className="text-3xl font-bold">
                {invoices.filter((i) => i.status === 'draft').length}
              </p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Enviadas</p>
              <p className="text-3xl font-bold">
                {invoices.filter((i) => i.status === 'sent').length}
              </p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Pagadas</p>
              <p className="text-3xl font-bold">
                {invoices.filter((i) => i.status === 'paid').length}
              </p>
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Todos los estados</option>
            <option value="draft">Borrador</option>
            <option value="sent">Enviada</option>
            <option value="paid">Pagada</option>
            <option value="cancelled">Cancelada</option>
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
                    <th className="px-6 py-3 text-left text-sm font-semibold">N° Factura</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Tipo</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Alquiler</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Total</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Vencimiento</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Estado</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold">{invoice.invoice_number}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-800 rounded">
                          {invoice.type}
                        </span>
                      </td>
                      <td className="px-6 py-4"># {invoice.rental_id}</td>
                      <td className="px-6 py-4 font-semibold">S/ {invoice.total.toFixed(2)}</td>
                      <td className="px-6 py-4 text-sm">
                        {invoice.due_date
                          ? new Date(invoice.due_date).toLocaleDateString()
                          : '-'}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            invoice.status === 'draft'
                              ? 'bg-gray-100 text-gray-800'
                              : invoice.status === 'sent'
                              ? 'bg-blue-100 text-blue-800'
                              : invoice.status === 'paid'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {invoice.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        {invoice.status === 'draft' && (
                          <button
                            onClick={() => handleSendInvoice(invoice.id)}
                            className="text-blue-600 hover:underline text-sm flex items-center gap-1"
                          >
                            <Send size={14} /> Enviar
                          </button>
                        )}
                        {invoice.status !== 'cancelled' && (
                          <button
                            onClick={() => handleCancelInvoice(invoice.id)}
                            className="text-red-600 hover:underline text-sm flex items-center gap-1"
                          >
                            <Trash2 size={14} /> Cancelar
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
