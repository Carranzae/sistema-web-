import Link from 'next/link'
import { useRouter } from 'next/router'
import {
  Building2, Users, Truck, CreditCard, FileText, AlertCircle,
  MapPin, BarChart3, Settings, FileCheck, Lock, LogOut
} from 'lucide-react'
import { useAdmin } from '@/hooks/useAdmin'

const MODULES = [
  {
    title: 'GESTIÓN',
    items: [
      { label: 'Empresas', href: '/admin/modules/companies', icon: Building2, permission: 'approve_companies' },
      { label: 'Propietarios', href: '/admin/modules/owners', icon: Users, permission: 'approve_companies' },
      { label: 'Vehículos', href: '/admin/modules/vehicles', icon: Truck, permission: 'view_all_rentals' },
      { label: 'Usuarios', href: '/admin/modules/users', icon: Users, permission: 'manage_users' }
    ]
  },
  {
    title: 'OPERACIONES',
    items: [
      { label: 'Alquileres', href: '/admin/modules/rentals', icon: FileCheck, permission: 'view_all_rentals' },
      { label: 'Pagos', href: '/admin/modules/payments', icon: CreditCard, permission: 'manage_payments' },
      { label: 'Facturas', href: '/admin/modules/invoices', icon: FileText, permission: 'manage_payments' },
      { label: 'Siniestros', href: '/admin/modules/incidents', icon: AlertCircle, permission: 'manage_disputes' }
    ]
  },
  {
    title: 'MONITOREO',
    items: [
      { label: 'GPS Tracking', href: '/admin/modules/gps-tracking', icon: MapPin, permission: 'view_gps_tracking' },
      { label: 'Analytics', href: '/admin/modules/analytics', icon: BarChart3, permission: 'view_analytics' },
      { label: 'Auditoría', href: '/admin/modules/audit', icon: FileCheck, permission: null }
    ]
  },
  {
    title: 'CONFIGURACIÓN',
    items: [
      { label: 'Settings', href: '/admin/modules/settings', icon: Settings, permission: null },
      { label: 'Identidad', href: '/admin/modules/identity-validation', icon: Lock, permission: 'approve_companies' },
      { label: 'Administradores', href: '/admin/modules/admins', icon: Users, permission: null }
    ]
  }
]

export default function AdminSidebar() {
  const router = useRouter()
  const { hasPermission, logout } = useAdmin()

  return (
    <div className="w-64 bg-gray-900 text-white overflow-y-auto">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-2xl font-bold">🛡️ Vehicular Admin</h1>
      </div>

      <nav className="p-4 space-y-8">
        {MODULES.map((module) => (
          <div key={module.title}>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              {module.title}
            </h3>
            <ul className="space-y-2">
              {module.items.map((item) => {
                const isActive = router.pathname.includes(item.href)
                const hasAccess = !item.permission || hasPermission(item.permission)

                if (!hasAccess) return null

                return (
                  <li key={item.href}>
                    <Link href={item.href}>
                      <a
                        className={`flex items-center gap-3 px-4 py-2 rounded-lg transition ${
                          isActive
                            ? 'bg-red-600 text-white'
                            : 'text-gray-300 hover:bg-gray-800'
                        }`}
                      >
                        <item.icon size={20} />
                        <span className="text-sm font-medium">{item.label}</span>
                      </a>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
        >
          <LogOut size={20} />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </div>
  )
}
