import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import { CheckCircle, Clock, AlertCircle, Camera, FileText, Eye } from 'lucide-react'
import toast from 'react-hot-toast'

export default function KYCPage() {
  const { data: kycStatus, refetch } = useQuery({
    queryKey: ['customer/kyc/status'],
    queryFn: () => api.get('/customer/kyc/status').then((res) => res.data)
  })

  const [activeStep, setActiveStep] = useState<'dni' | 'license' | 'facial' | null>(null)

  if (!kycStatus) {
    return <div className="text-center py-12">Cargando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Verificación de Identidad</h1>
          <p className="text-gray-600">
            Completa estos pasos para poder alquilar vehículos en nuestra plataforma
          </p>
        </div>

        {/* Progreso */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex justify-between mb-6">
            {[
              { step: 1, label: 'DNI', complete: kycStatus.steps.dni },
              { step: 2, label: 'Licencia', complete: kycStatus.steps.license },
              { step: 3, label: 'Biometría', complete: kycStatus.steps.facial }
            ].map((item) => (
              <div key={item.step} className="flex flex-col items-center flex-1">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mb-2 ${
                    item.complete
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {item.complete ? '✓' : item.step}
                </div>
                <p className="text-sm font-semibold text-center">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{ width: `${(kycStatus.steps_completed / 3) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Estado General */}
        {kycStatus.status === 'approved' && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8 flex items-start gap-4">
            <CheckCircle className="text-green-600 mt-1" size={24} />
            <div>
              <h2 className="font-bold text-lg text-green-800">¡Verificación Completada!</h2>
              <p className="text-green-700">Ya puedes alquilar vehículos en la plataforma</p>
            </div>
          </div>
        )}

        {kycStatus.status === 'rejected' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8 flex items-start gap-4">
            <AlertCircle className="text-red-600 mt-1" size={24} />
            <div>
              <h2 className="font-bold text-lg text-red-800">Verificación Rechazada</h2>
              <p className="text-red-700">{kycStatus.rejection_reason}</p>
              <button className="text-red-600 hover:underline mt-2 text-sm font-semibold">
                Contactar soporte
              </button>
            </div>
          </div>
        )}

        {/* Steps */}
        <div className="space-y-6">
          <KYCStep
            step="dni"
            title="Verificar DNI"
            description="Valida tu DNI contra RENIEC"
            icon={<FileText size={24} />}
            isComplete={kycStatus.steps.dni}
            isActive={activeStep === 'dni'}
            onToggle={() => setActiveStep(activeStep === 'dni' ? null : 'dni')}
            onRefresh={refetch}
          />

          <KYCStep
            step="license"
            title="Licencia de Conducir"
            description="Valida tu licencia de conducir con MTC"
            icon={<FileText size={24} />}
            isComplete={kycStatus.steps.license}
            isDisabled={!kycStatus.steps.dni}
            isActive={activeStep === 'license'}
            onToggle={() => setActiveStep(activeStep === 'license' ? null : 'license')}
            onRefresh={refetch}
          />

          <KYCStep
            step="facial"
            title="Verificación Facial"
            description="Compara tu selfie con la foto de tu DNI"
            icon={<Camera size={24} />}
            isComplete={kycStatus.steps.facial}
            isDisabled={!kycStatus.steps.dni}
            isActive={activeStep === 'facial'}
            onToggle={() => setActiveStep(activeStep === 'facial' ? null : 'facial')}
            onRefresh={refetch}
          />
        </div>
      </div>
    </div>
  )
}

function KYCStep({ step, title, description, icon, isComplete, isDisabled, isActive, onToggle, onRefresh }) {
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
            className={`p-3 rounded-lg ${
              isComplete ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {icon}
          </div>
          <div className="text-left">
            <h3 className="font-bold text-lg">{title}</h3>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isComplete && <CheckCircle className="text-green-600" size={24} />}
          <span>{isActive ? '▼' : '▶'}</span>
        </div>
      </button>

      {isActive && (
        <div className="border-t p-6 bg-gray-50">
          <StepContent step={step} onRefresh={onRefresh} />
        </div>
      )}
    </div>
  )
}

function StepContent({ step, onRefresh }) {
  const [loading, setLoading] = useState(false)

  if (step === 'dni') {
    return <DNIVerificationForm setLoading={setLoading} loading={loading} onRefresh={onRefresh} />
  }

  if (step === 'license') {
    return (
      <LicenseVerificationForm setLoading={setLoading} loading={loading} onRefresh={onRefresh} />
    )
  }

  if (step === 'facial') {
    return <FacialVerificationForm setLoading={setLoading} loading={loading} onRefresh={onRefresh} />
  }
}

function DNIVerificationForm({ loading, setLoading, onRefresh }) {
  const [dni, setDni] = useState('')

  const handleVerify = async () => {
    if (dni.length !== 8) {
      toast.error('El DNI debe tener 8 dígitos')
      return
    }

    setLoading(true)
    try {
      const response = await api.post('/customer/kyc/verify-dni', { dni })
      toast.success('DNI verificado exitosamente')
      onRefresh()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al verificar DNI')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Número de DNI</label>
        <input
          type="text"
          maxLength={8}
          placeholder="12345678"
          value={dni}
          onChange={(e) => setDni(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
        />
      </div>

      <button
        onClick={handleVerify}
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
      >
        {loading ? 'Verificando...' : 'Verificar DNI con RENIEC'}
      </button>
    </div>
  )
}

function LicenseVerificationForm({ loading, setLoading, onRefresh }) {
  const [license, setLicense] = useState('')

  const handleVerify = async () => {
    if (!license) {
      toast.error('Ingresa número de licencia')
      return
    }

    setLoading(true)
    try {
      const response = await api.post('/customer/kyc/verify-license', {
        license_number: license
      })
      toast.success('Licencia verificada')
      onRefresh()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al verificar licencia')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Número de Licencia</label>
        <input
          type="text"
          placeholder="ABC123456"
          value={license}
          onChange={(e) => setLicense(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
        />
      </div>

      <button
        onClick={handleVerify}
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
      >
        {loading ? 'Verificando...' : 'Verificar Licencia con MTC'}
      </button>
    </div>
  )
}

function FacialVerificationForm({ loading, setLoading, onRefresh }) {
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [step, setStep] = useState<'upload' | 'verify'>('upload')

  const handleUploadSelfie = async () => {
    if (!photoFile) {
      toast.error('Selecciona una foto')
      return
    }

    setLoading(true)
    const formData = new FormData()
    formData.append('file', photoFile)

    try {
      await api.post('/customer/kyc/upload-selfie', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      toast.success('Selfie cargada')
      setStep('verify')
    } catch (error) {
      toast.error('Error al cargar selfie')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyFacial = async () => {
    setLoading(true)
    try {
      await api.post('/customer/kyc/verify-facial')
      toast.success('Verificación facial completada')
      onRefresh()
    } catch (error) {
      toast.error('Error en verificación facial')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {step === 'upload' ? (
        <>
          <p className="text-sm text-gray-600">
            📸 Toma una selfie clara mostrando tu cara directamente a la cámara
          </p>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
            className="w-full"
          />
          <button
            onClick={handleUploadSelfie}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
          >
            {loading ? 'Cargando...' : 'Cargar Selfie'}
          </button>
        </>
      ) : (
        <>
          <p className="text-sm text-gray-600">
            ✅ Selfie cargada. Ahora se comparará con tu foto de DNI
          </p>
          <button
            onClick={handleVerifyFacial}
            disabled={loading}
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
          >
            {loading ? 'Verificando...' : 'Verificar Coincidencia Facial'}
          </button>
        </>
      )}
    </div>
  )
}
