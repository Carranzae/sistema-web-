import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import { CheckCircle, Clock, AlertCircle, Upload, Building2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CompanyOnboardingPage() {
  const { data: status, refetch } = useQuery({
    queryKey: ['company/onboarding/status'],
    queryFn: () => api.get('/company/onboarding/status').then((res) => res.data)
  })

  const [currentStep, setCurrentStep] = useState(0)

  if (!status) {
    return <div className="text-center py-12">Cargando...</div>
  }

  const steps = [
    { title: 'Verificar RUC', key: 'ruc_verified' },
    { title: 'Documentos', key: 'documents_uploaded' },
    { title: 'Verificación', key: 'admin_verified' },
    { title: 'Equipo', key: 'team_configured' }
  ]

  const completedSteps = Object.values(status.steps).filter(Boolean).length

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Building2 size={32} />
            Onboarding Empresarial
          </h1>
          <p className="text-gray-600">
            Completa estos pasos para que tu empresa pueda alquilar vehículos
          </p>
        </div>

        {/* Progreso */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex justify-between mb-6">
            {steps.map((step, idx) => (
              <div key={idx} className="flex flex-col items-center flex-1">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold mb-2 ${
                    status.steps[step.key]
                      ? 'bg-green-500 text-white'
                      : idx <= currentStep
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {status.steps[step.key] ? '✓' : idx + 1}
                </div>
                <p className="text-xs text-center font-semibold">{step.title}</p>
              </div>
            ))}
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${(completedSteps / 4) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Estado General */}
        {status.status === 'verified' && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8 flex items-start gap-4">
            <CheckCircle className="text-green-600 mt-1" size={24} />
            <div>
              <h2 className="font-bold text-lg text-green-800">¡Empresa Verificada!</h2>
              <p className="text-green-700">
                Tu empresa está lista para alquilar vehículos con límite de crédito de S/ {status.credit_limit}
              </p>
            </div>
          </div>
        )}

        {status.status === 'rejected' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8 flex items-start gap-4">
            <AlertCircle className="text-red-600 mt-1" size={24} />
            <div>
              <h2 className="font-bold text-lg text-red-800">Verificación Rechazada</h2>
              <p className="text-red-700 mb-2">Motivo: {status.rejection_reason}</p>
              <button className="text-red-600 hover:underline text-sm font-semibold">
                Contactar soporte
              </button>
            </div>
          </div>
        )}

        {/* Steps */}
        <div className="space-y-6">
          <OnboardingStep
            step={1}
            title="Verificar RUC"
            description="Valida el RUC de tu empresa con SUNAT"
            isComplete={status.steps.ruc_verified}
            isActive={currentStep === 0}
            onToggle={() => setCurrentStep(currentStep === 0 ? -1 : 0)}
            onRefresh={refetch}
          >
            <RUCVerificationForm onComplete={refetch} />
          </OnboardingStep>

          <OnboardingStep
            step={2}
            title="Cargar Documentos"
            description="Sube certificado RUC, poder legal e identificación"
            isComplete={status.steps.documents_uploaded}
            isDisabled={!status.steps.ruc_verified}
            isActive={currentStep === 1}
            onToggle={() => {
              if (status.steps.ruc_verified) setCurrentStep(currentStep === 1 ? -1 : 1)
            }}
            onRefresh={refetch}
          >
            <DocumentUploadForm onComplete={refetch} />
          </OnboardingStep>

          <OnboardingStep
            step={3}
            title="Verificación del Administrador"
            description="El equipo de Vehicular revisará tus documentos"
            isComplete={status.steps.admin_verified}
            isDisabled={!status.steps.documents_uploaded}
            isActive={false}
          >
            <div className="text-center py-8">
              <Clock className="mx-auto text-yellow-500 mb-3" size={32} />
              <p className="text-gray-600">Espera la revisión del equipo administrativo...</p>
              <p className="text-xs text-gray-500 mt-2">Generalmente toma 24-48 horas</p>
            </div>
          </OnboardingStep>

          <OnboardingStep
            step={4}
            title="Configurar Equipo"
            description="Agrega conductores y gestores a tu empresa"
            isComplete={status.steps.team_configured}
            isDisabled={!status.steps.admin_verified}
            isActive={currentStep === 3}
            onToggle={() => {
              if (status.steps.admin_verified) setCurrentStep(currentStep === 3 ? -1 : 3)
            }}
            onRefresh={refetch}
          >
            <TeamConfigurationForm onComplete={refetch} />
          </OnboardingStep>
        </div>
      </div>
    </div>
  )
}

function OnboardingStep({ step, title, description, isComplete, isDisabled, isActive, onToggle, onRefresh, children }) {
  return (
    <div
      className={`bg-white rounded-lg shadow transition ${
        isDisabled ? 'opacity-50 pointer-events-none' : ''
      }`}
    >
      <button
        onClick={onToggle}
        className="w-full p-6 flex items-center justify-between hover:bg-gray-50"
        disabled={isDisabled}
      >
        <div className="flex items-center gap-4">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
              isComplete ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {isComplete ? '✓' : step}
          </div>
          <div className="text-left">
            <h3 className="font-bold text-lg">{title}</h3>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
        </div>

        <span>{isActive ? '▼' : '▶'}</span>
      </button>

      {isActive && (
        <div className="border-t p-6 bg-gray-50">
          {children}
        </div>
      )}
    </div>
  )
}

function RUCVerificationForm({ onComplete }) {
  const [ruc, setRuc] = useState('')
  const [loading, setLoading] = useState(false)

  const handleVerify = async () => {
    if (ruc.length !== 11) {
      toast.error('El RUC debe tener 11 dígitos')
      return
    }

    setLoading(true)
    try {
      await api.post('/company/onboarding/verify-ruc', { ruc })
      toast.success('RUC verificado')
      onComplete()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <input
        type="text"
        maxLength={11}
        placeholder="20123456789"
        value={ruc}
        onChange={(e) => setRuc(e.target.value.replace(/\D/g, ''))}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
      />

      <button
        onClick={handleVerify}
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
      >
        {loading ? 'Verificando...' : 'Verificar RUC con SUNAT'}
      </button>
    </div>
  )
}

function DocumentUploadForm({ onComplete }) {
  const [formData, setFormData] = useState({
    legal_representative: '',
    ruc_certificate: null,
    legal_power: null,
    id_photo: null
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!formData.legal_representative || !formData.ruc_certificate || !formData.legal_power || !formData.id_photo) {
      toast.error('Completa todos los campos')
      return
    }

    setLoading(true)
    const fd = new FormData()
    fd.append('legal_representative', formData.legal_representative)
    fd.append('ruc_certificate', formData.ruc_certificate)
    fd.append('legal_power', formData.legal_power)
    fd.append('id_photo', formData.id_photo)

    try {
      // Necesitamos company_id
      const statusRes = await api.get('/company/onboarding/status')
      const companyId = statusRes.data.company_id || 1 // Implementar correctamente

      await api.post(`/company/onboarding/${companyId}/upload-documents`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      toast.success('Documentos cargados')
      onComplete()
    } catch (error) {
      toast.error('Error al cargar documentos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Representante Legal</label>
        <input
          type="text"
          placeholder="Nombre completo"
          value={formData.legal_representative}
          onChange={(e) =>
            setFormData({ ...formData, legal_representative: e.target.value })
          }
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Certificado RUC (PDF)</label>
        <input
          type="file"
          accept=".pdf"
          onChange={(e) =>
            setFormData({ ...formData, ruc_certificate: e.target.files?.[0] || null })
          }
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Poder Legal (PDF)</label>
        <input
          type="file"
          accept=".pdf"
          onChange={(e) =>
            setFormData({ ...formData, legal_power: e.target.files?.[0] || null })
          }
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Foto de Identificación</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) =>
            setFormData({ ...formData, id_photo: e.target.files?.[0] || null })
          }
          className="w-full"
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
      >
        {loading ? 'Subiendo...' : 'Cargar Documentos'}
      </button>
    </div>
  )
}

function TeamConfigurationForm({ onComplete }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Configura los conductores y gestores de tu empresa
      </p>
      {/* ...Team management form... */}
    </div>
  )
}
