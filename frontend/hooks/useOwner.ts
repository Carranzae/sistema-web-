import { useQuery, useMutation } from '@tanstack/react-query'
import api from '@/utils/api'

export const useOwner = () => {
  const createVehicle = useMutation({
    mutationFn: (vehicleData: any) =>
      api.post('/owner/vehicles', vehicleData).then((res) => res.data)
  })

  const getVehicles = () => {
    return useQuery({
      queryKey: ['owner/vehicles'],
      queryFn: () => api.get('/owner/vehicles').then((res) => res.data)
    })
  }

  const uploadDocuments = useMutation({
    mutationFn: ({
      vehicleId,
      file
    }: {
      vehicleId: number
      file: File
    }) => {
      const formData = new FormData()
      formData.append('soat_file', file)
      return api
        .post(`/owner/vehicles/${vehicleId}/upload-documents`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        .then((res) => res.data)
    }
  })

  return {
    createVehicle,
    getVehicles,
    uploadDocuments
  }
}
