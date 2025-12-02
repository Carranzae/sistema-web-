import { useQuery, useMutation } from '@tanstack/react-query'
import api from '@/utils/api'
import { useEffect, useState } from 'react'

interface LoginCredentials {
  email: string
  password: string
}

interface RegisterData {
  email: string
  username: string
  full_name: string
  phone: string
  password: string
  role: 'customer' | 'owner' | 'company'
}

export const useAuth = () => {
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    const storedToken = localStorage.getItem('access_token')
    setToken(storedToken)
  }, [])

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await api.post('/auth/login', credentials)
      const { access_token, user } = response.data
      localStorage.setItem('access_token', access_token)
      localStorage.setItem('user', JSON.stringify(user))
      return response.data
    }
  })

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterData) => {
      const response = await api.post('/auth/register', data)
      return response.data
    }
  })

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    setToken(null)
  }

  const { data: currentUser } = useQuery({
    queryKey: ['auth/me'],
    queryFn: () => api.get('/auth/me').then((res) => res.data),
    enabled: !!token
  })

  return {
    isAuthenticated: !!token,
    currentUser,
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout,
    isLoading: loginMutation.isPending || registerMutation.isPending
  }
}
