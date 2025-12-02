import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import { AlertTriangle, CheckCircle, Clock, Upload } from 'lucide-react'
import toast from 'react-hot-toast'

export default function DocumentsPage() {
  const { data: vehicles } = useQuery({
    queryKey: ['owner/vehicles'],
    queryFn: () => api.get('/owner/vehicles').then((res) => res.data?.items || [])
  })

  const { data: alerts, refetch: refetchAlerts } = useQuery({
    queryKey: ['owner/documents/alerts'],
    queryFn: () => api.get('/owner/documents/alerts').then((res) => res.data)
  })

  const handleAcknowledgeAlert = async (alertId: number) => {
    try {
      await api.post(`/owner/documents/alerts/${alertId}/acknowledge`)
      toast.success('Alerta marcada como leída')
      refetchAlerts()
    } catch (error) {
      toast.error('Error')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-8">Mis Documentos</h1>

        {/* Alertas */}
        {alerts && alerts.total_alerts > 0 && (
          <div className="mb-8 space-y-3">
            {alerts.alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-lg border-l-4 ${
                  alert.alert_type === 'expired'
                    ? 'bg-red-50 border-red-500'
                    : alert.alert_type === 'critical'
                    ? 'bg-orange-50 border-orange-500'
                    : 'bg-yellow-50 border-yellow-500'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    {alert.alert_type === 'expired' ? (
                      <AlertTriangle className="text-red-600 mt-1" size={20} />
                    ) : alert.alert_type === 'critical' ? (
                      <Clock className="text-orange-600 mt-1" size={20} />
                    ) : (
                      <Clock className="text-yellow-600 mt-1" size={20} />
                    )}
                    <div>
                      <p className="font-bold">
                        {alert.vehicle.plate} - {alert.document_type.toUpperCase()}
                      </p>
                      <p className="text-sm">
                        {alert.alert_type === 'expired'
                          ? '❌ VENCIDO'
                          : alert.alert_type === 'critical'
                          ? `⚠️ Vence en ${alert.days_until_expiry} días`
                          : `📅 Vence en ${alert.days_until_expiry} días`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleAcknowledgeAlert(alert.id)}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Marcar como leído
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Documentos por Vehículo */}
        <div className="space-y-6">
          {vehicles?.map((vehicle) => (
            <DocumentVehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      </div>
    </div>
  )
}

function DocumentVehicleCard({ vehicle }) {
  const { data: documents, refetch } = useQuery({
    queryKey: ['owner/documents/vehicle', vehicle.id],
    queryFn: () =>
      api.get(`/owner/documents/vehicle/${vehicle.id}`).then((res) => res.data)
  })

  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null)

  const handleDocumentUpload = async (
    documentType: string,
    file: File,
    expiryDate: string
  ) => {
    setUploadingDoc(documentType)
    
    const formData = new FormData()
    formData.append('file', file)
    formData.append('document_type', documentType)
    formData.append('expiry_date', expiryDate)

    try {
      await api.post(
        `/owner/documents/upload/${vehicle.id}`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      )
      toast.success('Documento cargado')
      refetch()
    } catch (error) {
      toast.error('Error al cargar documento')
    } finally {
      setUploadingDoc(null)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold mb-4">
        {vehicle.brand} {vehicle.model} ({vehicle.plate})
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {['soat', 'title_card', 'tech_review'].map((docType) => (
          <DocumentUploadCard
            key={docType}
            docType={docType}
            documents={documents?.documents || []}
            vehicleId={vehicle.id}
            onUpload={handleDocumentUpload}
            isUploading={uploadingDoc === docType}
          />
        ))}
      </div>
    </div>
  )
}

function DocumentUploadCard({ docType, documents, vehicleId, onUpload, isUploading }) {
  const [showUpload, setShowUpload] = useState(false)
  const [expiryDate, setExpiryDate] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const docLabels = {
    soat: { name: 'SOAT', icon: '🛡️' },
    title_card: { name: 'Tarjeta de Propiedad', icon: '📋' },
    tech_review: { name: 'Rev. Técnica', icon: '🔧' }
  }

  const doc = documents.find((d) => d.type === docType)

  const handleSubmit = async () => {
    if (!selectedFile || !expiryDate) {
      toast.error('Completa todos los campos')
      return
    }

    await onUpload(docType, selectedFile, expiryDate)
    setShowUpload(false)
    setSelectedFile(null)
    setExpiryDate('')
  }

  return (
    <div className="border border-gray-300 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">{docLabels[docType].icon}</span>
        <h3 className="font-bold">{docLabels[docType].name}</h3>
      </div>

      {doc ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {doc.is_valid ? (
              <CheckCircle className="text-green-600" size={20} />
            ) : (
              <AlertTriangle className="text-red-600" size={20} />
            )}
            <div>
              <p className="text-sm font-semibold">{doc.file_name}</p>
              <p className="text-xs text-gray-600">
                Cargado: {new Date(doc.upload_date).toLocaleDateString()}
              </p>
              {doc.expiry_date && (
                <p className="text-xs text-gray-600">
                  Vence: {new Date(doc.expiry_date).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>

          {doc.verified ? (
            <p className="text-xs text-green-600 font-semibold">✅ Verificado por Admin</p>
          ) : (
            <p className="text-xs text-yellow-600">⏳ Pendiente de verificación</p>
          )}

          <button
            onClick={() => setShowUpload(true)}
            className="w-full text-sm text-blue-600 hover:underline mt-2"
          >
            Actualizar
          </button>
        </div>
      ) : (
        <div className="text-center py-4">
          <p className="text-sm text-gray-600 mb-3">No cargado</p>
          <button
            onClick={() => setShowUpload(true)}
            className="text-sm text-blue-600 hover:underline"
          >
            Cargar ahora
          </button>
        </div>
      )}

      {showUpload && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Fecha de Vencimiento</label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Archivo PDF o Imagen</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSubmit}
                disabled={isUploading}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-semibold"
              >
                {isUploading ? 'Subiendo...' : 'Cargar'}
              </button>
              <button
                onClick={() => setShowUpload(false)}
                className="flex-1 border border-gray-300 py-2 rounded-lg text-sm"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
