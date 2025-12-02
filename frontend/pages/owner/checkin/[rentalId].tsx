import { useState, useRef } from 'react'
import { useRouter } from 'next/router'
import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import { Camera, MapPin, AlertCircle, Check } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CheckInPage() {
  const router = useRouter()
  const { rentalId } = router.query as { rentalId: string }

  const [step, setStep] = useState<'capture' | 'damage' | 'sign'>('capture')
  const [photos, setPhotos] = useState<{ [key: string]: File | null }>({
    front: null,
    rear: null,
    left: null,
    right: null,
    odometer: null,
    fuel: null
  })
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [odometer, setOdometer] = useState('')
  const [fuelLevel, setFuelLevel] = useState('full')
  const [damages, setDamages] = useState<any[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const cameraRefs = {
    front: useRef<HTMLInputElement>(null),
    rear: useRef<HTMLInputElement>(null),
    left: useRef<HTMLInputElement>(null),
    right: useRef<HTMLInputElement>(null),
    odometer: useRef<HTMLInputElement>(null),
    fuel: useRef<HTMLInputElement>(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6 max-w-2xl">
        <h1 className="text-3xl font-bold mb-8">Check-In de Vehículo</h1>

        {/* Steps */}
        <div className="flex gap-4 mb-8">
          {['capture', 'damage', 'sign'].map((s) => (
            <div
              key={s}
              className={`flex-1 p-4 rounded-lg text-center font-semibold ${
                step === s
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {s === 'capture' && '📸 Fotos'}
              {s === 'damage' && '🔍 Daños'}
              {s === 'sign' && '✍️ Firmar'}
            </div>
          ))}
        </div>

        {step === 'capture' && (
          <CaptureStep
            photos={photos}
            setPhotos={setPhotos}
            cameraRefs={cameraRefs}
            odometer={odometer}
            setOdometer={setOdometer}
            fuelLevel={fuelLevel}
            setFuelLevel={setFuelLevel}
            location={location}
            setLocation={setLocation}
            onNext={() => setStep('damage')}
          />
        )}

        {step === 'damage' && (
          <DamageStep
            damages={damages}
            setDamages={setDamages}
            onNext={() => setStep('sign')}
            onBack={() => setStep('capture')}
          />
        )}

        {step === 'sign' && (
          <SignStep
            rentalId={parseInt(rentalId)}
            photos={photos}
            odometer={parseInt(odometer)}
            fuelLevel={fuelLevel}
            damages={damages}
            location={location}
            isSubmitting={isSubmitting}
            setIsSubmitting={setIsSubmitting}
            onBack={() => setStep('damage')}
          />
        )}
      </div>
    </div>
  )
}

function CaptureStep({ photos, setPhotos, cameraRefs, odometer, setOdometer, fuelLevel, setFuelLevel, location, setLocation, onNext }) {
  const handlePhotoCapture = (side: string, file: File) => {
    setPhotos({ ...photos, [side]: file })
  }

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        })
        toast.success('Ubicación capturada')
      })
    }
  }

  const allPhotosCaptured = Object.values(photos).every((p) => p !== null)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        {Object.keys(photos).map((side) => (
          <PhotoCaptureMini
            key={side}
            side={side}
            label={side === 'odometer' ? '🪛 Odómetro' : side === 'fuel' ? '⛽ Gasolina' : `📍 ${side.toUpperCase()}`}
            photo={photos[side]}
            inputRef={cameraRefs[side]}
            onChange={(file) => handlePhotoCapture(side, file)}
          />
        ))}
      </div>

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Odómetro (km)</label>
          <input
            type="number"
            value={odometer}
            onChange={(e) => setOdometer(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            placeholder="123456"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Nivel de Gasolina</label>
          <select
            value={fuelLevel}
            onChange={(e) => setFuelLevel(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="empty">Vacío</option>
            <option value="1/4">1/4</option>
            <option value="1/2">1/2</option>
            <option value="3/4">3/4</option>
            <option value="full">Lleno</option>
          </select>
        </div>

        <button
          onClick={getLocation}
          className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
        >
          <MapPin size={20} />
          Capturar Ubicación
        </button>

        {location && (
          <p className="text-sm text-green-600 font-semibold">
            ✅ Ubicación: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
          </p>
        )}
      </div>

      <button
        onClick={onNext}
        disabled={!allPhotosCaptured || !odometer || !location}
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
      >
        Siguiente: Reportar Daños
      </button>
    </div>
  )
}

function PhotoCaptureMini({ side, label, photo, inputRef, onChange }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <label className="block text-sm font-medium mb-2">{label}</label>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => onChange(e.target.files?.[0])}
        className="hidden"
      />
      <button
        onClick={() => inputRef.current?.click()}
        className={`w-full p-4 rounded-lg border-2 border-dashed flex flex-col items-center justify-center ${
          photo ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-blue-500'
        }`}
      >
        {photo ? (
          <>
            <Check className="text-green-600 mb-2" size={24} />
            <p className="text-xs text-green-600 font-semibold">✓ Capturada</p>
          </>
        ) : (
          <>
            <Camera className="text-gray-400 mb-2" size={24} />
            <p className="text-xs text-gray-600">Tomar foto</p>
          </>
        )}
      </button>
    </div>
  )
}

function DamageStep({ damages, setDamages, onNext, onBack }) {
  const [selectedArea, setSelectedArea] = useState('')
  const [description, setDescription] = useState('')

  const areas = [
    '🚪 Puerta frontal izquierda',
    '🚪 Puerta frontal derecha',
    '🚪 Puerta trasera izquierda',
    '🚪 Puerta trasera derecha',
    '🪟 Ventana frontal',
    '🪟 Ventana trasera',
    '💨 Parachoques frontal',
    '💨 Parachoques trasero',
    '🛟 Otros'
  ]

  const handleAddDamage = () => {
    if (!selectedArea || !description) {
      toast.error('Completa todos los campos')
      return
    }

    setDamages([...damages, { area: selectedArea, description }])
    setSelectedArea('')
    setDescription('')
  }

  const handleRemoveDamage = (index: number) => {
    setDamages(damages.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="text-blue-600 mt-1" size={20} />
        <p className="text-sm text-blue-700">
          📋 Reporta todos los daños visibles del vehículo (rasguños, abolladuras, etc)
        </p>
      </div>

      {/* Formulario para agregar daño */}
      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Área del Daño</label>
          <select
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Selecciona área</option>
            {areas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Descripción del Daño</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            rows={3}
            placeholder="Ej: Rayón de 10cm en puerta..."
          />
        </div>

        <button
          onClick={handleAddDamage}
          className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 font-semibold"
        >
          + Agregar Daño
        </button>
      </div>

      {/* Lista de daños reportados */}
      {damages.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6 space-y-3">
          <h3 className="font-bold">Daños Reportados ({damages.length})</h3>
          {damages.map((damage, idx) => (
            <div key={idx} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-semibold text-sm">{damage.area}</p>
                <p className="text-xs text-gray-600">{damage.description}</p>
              </div>
              <button
                onClick={() => handleRemoveDamage(idx)}
                className="text-red-600 hover:underline text-xs"
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Botones */}
      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 font-semibold"
        >
          ← Atrás
        </button>
        <button
          onClick={onNext}
          className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-semibold"
        >
          Siguiente: Firmar →
        </button>
      </div>
    </div>
  )
}

function SignStep({ rentalId, photos, odometer, fuelLevel, damages, location, isSubmitting, setIsSubmitting, onBack }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isSigned, setIsSigned] = useState(false)

  const handleSubmit = async () => {
    if (!isSigned) {
      toast.error('Debes firmar el check-in')
      return
    }

    setIsSubmitting(true)

    const formData = new FormData()
    formData.append('odometer_reading', odometer.toString())
    formData.append('fuel_level', fuelLevel)
    formData.append('latitude', location?.lat.toString() || '0')
    formData.append('longitude', location?.lng.toString() || '0')
    formData.append('damage_report', JSON.stringify(damages))

    Object.keys(photos).forEach((key) => {
      if (photos[key]) {
        formData.append(`${key}_photo`, photos[key])
      }
    })

    try {
      await api.post(`/owner/checkin/rental/${rentalId}/start`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      toast.success('Check-In completado')
      // Redirigir
    } catch (error) {
      toast.error('Error en check-in')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="font-bold mb-4">Firma Digital</h3>
        <canvas
          ref={canvasRef}
          onMouseDown={(e) => {
            const canvas = canvasRef.current
            if (!canvas) return
            const ctx = canvas.getContext('2d')
            if (!ctx) return

            const rect = canvas.getBoundingClientRect()
            ctx.beginPath()
            ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top)

            const handleMouseMove = (e) => {
              ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top)
              ctx.stroke()
            }

            const handleMouseUp = () => {
              document.removeEventListener('mousemove', handleMouseMove)
              document.removeEventListener('mouseup', handleMouseUp)
              setIsSigned(true)
            }

            document.addEventListener('mousemove', handleMouseMove)
            document.addEventListener('mouseup', handleMouseUp)
          }}
          className="border border-gray-300 rounded-lg w-full h-40 cursor-crosshair bg-white"
        />
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 font-semibold"
        >
          ← Atrás
        </button>
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
        >
          {isSubmitting ? 'Completando...' : '✓ Completar Check-In'}
        </button>
      </div>
    </div>
  )
}