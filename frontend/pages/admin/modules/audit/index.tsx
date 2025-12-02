import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import adminApi from '@/utils/adminApi'
import { AuditLog } from '@/types/admin'
import AdminLayout from '../../components/AdminLayout'
import { FileText, Filter, Download } from 'lucide-react'

export default function AuditPage() {
  const [actionFilter, setActionFilter] = useState('')
  const [entityFilter, setEntityFilter] = useState('')

  const { data: response, isLoading } = useQuery({
    queryKey: ['admin/audit/logs', actionFilter, entityFilter],
    queryFn: () =>
      adminApi
        .get('/admin/audit/logs', {
          params: {
            action: actionFilter || undefined,
            entity_type: entityFilter || undefined
          }
        })
        .then((res) => res.data)
  })

  const { data: stats } = useQuery({
    queryKey: ['admin/audit/statistics'],
    queryFn: () =>
      adminApi.get('/admin/audit/statistics').then((res) => res.data)
  })

  const logs = response?.items || []
  const total = response?.total || 0

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Auditoría y Logs</h1>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
            <Download size={20} />
            Exportar
          </button>
        </div>

        {/* Estadísticas */}
        {stats && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-bold mb-4">Resumen Últimos 30 Días</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <p className="text-gray-600 text-sm">Total Acciones</p>
                <p className="text-3xl font-bold">{stats.total_logs}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Promedio Diario</p>
                <p className="text-3xl font-bold">
                  {stats.average_actions_per_day?.toFixed(0)}
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Administradores Activos</p>
                <p className="text-3xl font-bold">
                  {Object.keys(stats.admins || {}).length}
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Tipos de Acciones</p>
                <p className="text-3xl font-bold">
                  {Object.keys(stats.actions || {}).length}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-4 flex gap-4">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Todas las acciones</option>
            <option value="approve_company">Aprobar empresa</option>
            <option value="reject_company">Rechazar empresa</option>
            <option value="verify_owner">Verificar propietario</option>
            <option value="block_user">Bloquear usuario</option>
            <option value="confirm_payment">Confirmar pago</option>
          </select>

          <select
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Todas las entidades</option>
            <option value="company">Empresa</option>
            <option value="owner">Propietario</option>
            <option value="user">Usuario</option>
            <option value="payment">Pago</option>
            <option value="rental">Alquiler</option>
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
                    <th className="px-6 py-3 text-left text-sm font-semibold">Administrador</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Acción</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Entidad</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Detalles</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">IP</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Fecha y Hora</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {logs.map((log: AuditLog) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold">{log.admin}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-800 rounded">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">{log.entity_type}</td>
                      <td className="px-6 py-4 text-sm max-w-xs truncate">
                        {log.details}
                      </td>
                      <td className="px-6 py-4 text-xs font-mono">
                        {log.ip_address || '-'}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {new Date(log.created_at).toLocaleString()}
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
