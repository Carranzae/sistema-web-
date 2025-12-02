import { useQuery, useMutation } from '@tanstack/react-query'
import api from '@/utils/api'

interface SearchParams {
  start_date: string
  end_date: string
  vehicle_type?: string
  budget?: number
  trip_purpose?: string
}

export const useVehicles = () => {
  const searchVehicles = (params: SearchParams) => {
    return useQuery({
      queryKey: ['vehicles/search', params],
      queryFn: () => api.get('/customer/search-vehicles', { params }).then((res) => res.data)
    })
  }

  const createRental = useMutation({
    mutationFn: (rentalData: any) =>
      api.post('/customer/rentals', rentalData).then((res) => res.data)
  })

  const getMyRentals = () => {
    return useQuery({
      queryKey: ['rentals/my'],
      queryFn: () => api.get('/customer/rentals').then((res) => res.data)
    })
  }

  return {
    searchVehicles,
    createRental,
    getMyRentals
  }
}
