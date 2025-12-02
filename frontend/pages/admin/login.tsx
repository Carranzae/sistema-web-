import { useState } from 'react'
import { useRouter } from 'next/router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Lock, LogIn } from 'lucide-react'
import api from '@/utils/api'

const adminLoginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Contraseña debe tener al menos 6 caracteres')
})

type AdminLoginFormData = z.infer<typeof adminLoginSchema>

export default function AdminLoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<AdminLoginFormData>({
    resolver: zodResolver(adminLoginSchema)
  })

  const onSubmit = async (data: AdminLoginFormData) => {
    setIsLoading(true)
    try {
      const response = await api.post('/auth/admin/login', data)
      const { access_token, admin, permissions } = response.data

      // Guardar token y datos del admin
      localStorage.setItem('admin_token', access_token)
      localStorage.setItem('admin', JSON.stringify(admin))
      localStorage.setItem('admin_permissions', JSON.stringify(permissions))

      toast.success('Login de administrador exitoso')
      router.push('/admin/dashboard')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al iniciar sesión')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100">
      <div className="absolute top-4 left-4">
        <div className="flex items-center gap-2">
          <Lock className="text-red-600" size={32} />
          <span className="text-2xl font-bold text-red-600">Vehicular Admin</span>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <Lock className="mx-auto text-red-600 mb-4" size={48} />
          <h1 className="text-3xl font-bold text-gray-900">Panel de Admin</h1>
          <p className="text-gray-600 mt-2">Acceso restringido al administrador general</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email de Administrador
            </label>
            <input
              {...register('email')}
              type="email"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none transition"
              placeholder="admin@vehicular.pe"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña
            </label>
            <input
              {...register('password')}
              type="password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none transition"
              placeholder="••••••••"
            />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-red-600 text-white py-2 rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
          >
            <LogIn size={20} />
            {isLoading ? 'Iniciando sesión...' : 'Acceder al Panel'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            ⚠️ Este es un panel administrativo restringido. Acceso no autorizado está prohibido.
          </p>
        </div>
      </div>
    </div>
  )
}
