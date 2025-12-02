import { useAdmin } from '@/hooks/useAdmin'
import { Bell, User, Settings } from 'lucide-react'

export default function AdminNavbar() {
  const { admin } = useAdmin()

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-sm text-gray-600">Bienvenido al panel de administración</p>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
          <Bell size={24} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full"></span>
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
          <div className="text-right">
            <p className="text-sm font-semibold text-gray-900">{admin?.full_name}</p>
            <p className="text-xs text-gray-600">{admin?.admin_level}</p>
          </div>
          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white">
            <User size={20} />
          </div>
        </div>
      </div>
    </div>
  )
}
