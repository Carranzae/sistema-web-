import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import adminApi from '@/utils/adminApi'
import { Incident } from '@/types/admin'
import AdminLayout from '../../components/AdminLayout'
import { AlertTriangle, Wrench, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

export default function IncidentsPage() {
  const [statusFilter, setStatusFilter] = useState('')

  const { data: incidents, isLoading, refetch } = useQuery({
    queryKey: ['admin/incidents', statusFilter],
    queryFn: () =>
      adminApi
        .get('/admin/incidents', {
          params: { status_filter: statusFilter }
        })
        .then((res) => res.data?.items || [])
  })

  const { data: stats } = useQuery({
    queryKey: ['admin/incidents/statistics'],
    queryFn: () =>
      adminApi
        .get('/admin/incidents/statistics/summary')
        .then((res) => res.data)
  })

  const handleResolve = async (incidentId: number) => {
    const resolution = prompt('Ingresa la resolución:')
    if (!resolution) return

    try {
      await adminApi.post(`/admin/incidents/${incidentId}/resolve`, {
        resolution,
        amount_to_refund: 0
      })
      toast.success('Incidente resuelto')
      refetch()
    } catch (error) {
      toast.error('Error al resolver')
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Gestión de Siniestros</h1>

        {/* Estadísticas */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
              <p className="text-gray-600 text-sm">Total</p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
              <p className="text-gray-600 text-sm">Pendientes</p>
              <p className="text-3xl font-bold">{stats.pending}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
              <p className="text-gray-600 text-sm">Resueltos</p>
              <p className="text-3xl font-bold">{stats.resolved}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
              <p className="text-gray-600 text-sm">Disputados</p>
              <p className="text-3xl font-bold">{stats.disputed}</p>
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
            <option value="resolved">Resueltos</option>
            <option value="disputed">Disputados</option>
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
                    <th className="px-6 py-3 text-left text-sm font-semibold">ID</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Alquiler</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Tipo</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Descripción</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Estado</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Reportado</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {incidents?.map((incident) => (
                    <tr key={incident.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold"># {incident.id}</td>
                      <td className="px-6 py-4"># {incident.rental_id}</td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2 py-1 rounded text-xs font-semibold bg-red-100 text-red-800">
                          {incident.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm max-w-xs truncate">{incident.description}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            incident.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : incident.status === 'resolved'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {incident.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {new Date(incident.reported_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        <Link href={`/admin/modules/incidents/${incident.id}`}>
                          <a className="text-blue-600 hover:underline text-sm">Ver</a>
                        </Link>
                        {incident.status === 'pending' && (
                          <button
                            onClick={() => handleResolve(incident.id)}
                            className="text-green-600 hover:underline text-sm"
                          >
                            Resolver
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
