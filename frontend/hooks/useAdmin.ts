import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'

interface AdminData {
  id: number
  email: string
  username: string
  full_name: string
  admin_level: string
  is_active: boolean
}

export const useAdmin = () => {
  const router = useRouter()
  const [admin, setAdmin] = useState<AdminData | null>(null)
  const [permissions, setPermissions] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const adminData = localStorage.getItem('admin')
    const adminToken = localStorage.getItem('admin_token')
    const permsData = localStorage.getItem('admin_permissions')

    if (!adminData || !adminToken) {
      router.push('/admin/login')
      return
    }

    try {
      setAdmin(JSON.parse(adminData))
      setPermissions(JSON.parse(permsData || '[]'))
    } catch (error) {
      router.push('/admin/login')
    } finally {
      setIsLoading(false)
    }
  }, [router])

  const hasPermission = (permission: string): boolean => {
    return permissions.includes(permission)
  }

  const logout = () => {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin')
    localStorage.removeItem('admin_permissions')
    router.push('/admin/login')
  }

  return {
    admin,
    permissions,
    isLoading,
    hasPermission,
    logout
  }
}
