import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import adminApi from '@/utils/adminApi'
import { User } from '@/types/admin'
import AdminLayout from '../../components/AdminLayout'
import { Users, CheckCircle, XCircle, Lock } from 'lucide-react'
import toast from 'react-hot-toast'

export default function UsersPage() {
  const [roleFilter, setRoleFilter] = useState('')
  const [activeFilter, setActiveFilter] = useState<boolean | string>('')

  const { data: response, isLoading, refetch } = useQuery({
    queryKey: ['admin/users', roleFilter, activeFilter],
    queryFn: () =>
      adminApi
        .get('/admin/users', {
          params: {
            role: roleFilter || undefined,
            is_active: activeFilter !== '' ? activeFilter === 'true' : undefined
          }
        })
        .then((res) => res.data)
  })

  const users = response?.items || []
  const total = response?.total || 0

  const stats = {
    customers: users.filter((u) => u.role === 'customer').length,
    owners: users.filter((u) => u.role === 'owner').length,
    companies: users.filter((u) => u.role === 'company').length,
    verified: users.filter((u) => u.is_verified).length
  }

  const handleBlock = async (userId: number) => {
    const reason = prompt('Razón del bloqueo:')
    if (!reason) return

    try {
      await adminApi.post(`/admin/users/${userId}/block`, { reason })
      toast.success('Usuario bloqueado')
      refetch()
    } catch (error) {
      toast.error('Error')
    }
  }

  const handleUnblock = async (userId: number) => {
    try {
      await adminApi.post(`/admin/users/${userId}/unblock`)
      toast.success('Usuario desbloqueado')
      refetch()
    } catch (error) {
      toast.error('Error')
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <p className="text-gray-600 text-sm">Total Usuarios</p>
            <p className="text-3xl font-bold">{total}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <p className="text-gray-600 text-sm">Clientes</p>
            <p className="text-3xl font-bold">{stats.customers}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
            <p className="text-gray-600 text-sm">Propietarios</p>
            <p className="text-3xl font-bold">{stats.owners}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
            <p className="text-gray-600 text-sm">Verificados</p>
            <p className="text-3xl font-bold">{stats.verified}</p>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-4 flex gap-4">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Todos los roles</option>
            <option value="customer">Cliente</option>
            <option value="owner">Propietario</option>
            <option value="company">Empresa</option>
          </select>

          <select
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Todos los estados</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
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
                    <th className="px-6 py-3 text-left text-sm font-semibold">Usuario</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Rol</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Verificado</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Último Acceso</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Estado</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold">{user.full_name}</td>
                      <td className="px-6 py-4">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-800 rounded">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {user.is_verified ? (
                          <CheckCircle className="text-green-500" size={20} />
                        ) : (
                          <XCircle className="text-red-500" size={20} />
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {user.last_login
                          ? new Date(user.last_login).toLocaleDateString()
                          : 'Nunca'}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            user.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {user.is_active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        <Link href={`/admin/modules/users/${user.id}`}>
                          <a className="text-blue-600 hover:underline text-sm">Ver</a>
                        </Link>
                        {user.is_active ? (
                          <button
                            onClick={() => handleBlock(user.id)}
                            className="text-red-600 hover:underline text-sm flex items-center gap-1"
                          >
                            <Lock size={14} /> Bloquear
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUnblock(user.id)}
                            className="text-green-600 hover:underline text-sm"
                          >
                            Desbloquear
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
