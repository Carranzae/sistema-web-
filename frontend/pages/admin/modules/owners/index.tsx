import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import adminApi from '@/utils/adminApi'
import { Owner } from '@/types/admin'
import AdminLayout from '../../components/AdminLayout'
import { Users, CheckCircle, AlertCircle } from 'lucide-react'

export default function OwnersPage() {
  const [searchTerm, setSearchTerm] = useState('')

  const { data: response, isLoading, refetch } = useQuery({
    queryKey: ['admin/owners'],
    queryFn: () => adminApi.get('/admin/owners').then((res) => res.data)
  })

  const owners = response?.items || []
  const total = response?.total || 0

  const verified = owners.filter((o) => o.verified).length
  const pending = owners.filter((o) => !o.verified).length

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Gestión de Propietarios</h1>

        {/* Tarjetas de Resumen */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Propietarios</p>
                <p className="text-3xl font-bold">{total}</p>
              </div>
              <Users className="text-blue-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Verificados</p>
                <p className="text-3xl font-bold">{verified}</p>
              </div>
              <CheckCircle className="text-green-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Pendientes</p>
                <p className="text-3xl font-bold">{pending}</p>
              </div>
              <AlertCircle className="text-yellow-500" size={32} />
            </div>
          </div>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <input
              type="text"
              placeholder="Buscar propietario..."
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
                    <th className="px-6 py-3 text-left text-sm font-semibold">Nombre</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">RUC/DNI</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Vehículos</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Estado</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {owners.map((owner) => (
                    <tr key={owner.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold">{owner.name}</td>
                      <td className="px-6 py-4">{owner.email}</td>
                      <td className="px-6 py-4">{owner.ruc_or_dni}</td>
                      <td className="px-6 py-4">{owner.vehicles_count}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            owner.verified
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {owner.verified ? 'Verificado' : 'Pendiente'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Link href={`/admin/modules/owners/${owner.id}`}>
                          <a className="text-blue-600 hover:underline">Ver</a>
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
