import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import api from '@/utils/api'
import {
  Truck, Users, CreditCard, MapPin, AlertCircle, TrendingUp, Plus
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function CompanyDashboard() {
  const { data: status } = useQuery({
    queryKey: ['company/onboarding/status'],
    queryFn: () => api.get('/company/onboarding/status').then((res) => res.data)
  })

  const { data: activeRentals } = useQuery({
    queryKey: ['company/rentals/active'],
    queryFn: () => api.get('/company/rentals/active').then((res) => res.data)
  })

  const { data: teamMembers } = useQuery({
    queryKey: ['company/team/members'],
    queryFn: () => api.get('/company/team/members').then((res) => res.data)
  })

  if (!status) {
    return <div className="text-center py-12">Cargando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 text-white p-6 shadow-lg">
        <div className="container mx-auto">
          <h1 className="text-4xl font-bold">{status.business_name}</h1>
          <p className="text-purple-100 mt-2">RUC: {status.ruc}</p>
        </div>
      </div>

      <div className="container mx-auto p-6">
        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Alquileres Activos</p>
                <p className="text-3xl font-bold">{activeRentals?.length || 0}</p>
              </div>
              <Truck className="text-blue-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Crédito Disponible</p>
                <p className="text-3xl font-bold">
                  S/ {status.credit_available?.toFixed(0) || '0'}
                </p>
              </div>
              <CreditCard className="text-green-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Equipo</p>
                <p className="text-3xl font-bold">{teamMembers?.total_members || 0}</p>
              </div>
              <Users className="text-purple-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Gasto Este Mes</p>
                <p className="text-3xl font-bold">
                  S/ {(status.credit_limit - status.credit_available).toFixed(0) || '0'}
                </p>
              </div>
              <TrendingUp className="text-orange-500" size={32} />
            </div>
          </div>
        </div>

        {/* Grid Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Alquileres Activos */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Alquileres Activos</h2>
              <Link href="/company/rentals/search">
                <a className="text-purple-600 hover:underline text-sm font-semibold flex items-center gap-1">
                  <Plus size={16} /> Nuevo Alquiler
                </a>
              </Link>
            </div>

            {activeRentals && activeRentals.length > 0 ? (
              <div className="space-y-4">
                {activeRentals.map((rental) => (
                  <div
                    key={rental.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-bold">
                          {rental.vehicle.plate} - {rental.vehicle.brand} {rental.vehicle.model}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          Conductor: {rental.assigned_driver?.full_name || 'Sin asignar'}
                        </p>
                        <p className="text-gray-600 text-sm">
                          Fin: {new Date(rental.end_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-purple-600">
                          S/ {rental.daily_rate}
                        </p>
                        <p className="text-xs text-gray-500">por día</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No tienes alquileres activos</p>
                <Link href="/company/rentals/search">
                  <a className="text-purple-600 hover:underline mt-2 inline-block">
                    Busca vehículos ahora
                  </a>
                </Link>
              </div>
            )}
          </div>

          {/* Equipo */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Mi Equipo</h2>
              <Link href="/company/team/invite">
                <a className="text-purple-600 hover:underline text-sm">
                  <Plus size={16} className="inline" />
                </a>
              </Link>
            </div>

            {teamMembers && teamMembers.members.length > 0 ? (
              <div className="space-y-3">
                {teamMembers.members.map((member) => (
                  <div key={member.id} className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-semibold text-sm">{member.name}</p>
                    <p className="text-xs text-gray-600">{member.email}</p>
                    <p className="text-xs text-purple-600 mt-1">
                      {member.role === 'driver' ? '🚗 Conductor' : '👔 Gestor'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 text-sm">Sin miembros del equipo</p>
              </div>
            )}
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          <Link href="/company/rentals/search">
            <a className="bg-blue-600 text-white rounded-lg p-6 hover:shadow-lg transition text-center">
              <Truck className="mx-auto mb-2" size={32} />
              <p className="font-bold">Buscar Flotas</p>
            </a>
          </Link>

          <Link href="/company/team">
            <a className="bg-green-600 text-white rounded-lg p-6 hover:shadow-lg transition text-center">
              <Users className="mx-auto mb-2" size={32} />
              <p className="font-bold">Gestionar Equipo</p>
            </a>
          </Link>

          <Link href="/company/cost-centers">
            <a className="bg-purple-600 text-white rounded-lg p-6 hover:shadow-lg transition text-center">
              <AlertCircle className="mx-auto mb-2" size={32} />
              <p className="font-bold">Centros de Costo</p>
            </a>
          </Link>

          <Link href="/company/reports">
            <a className="bg-orange-600 text-white rounded-lg p-6 hover:shadow-lg transition text-center">
              <TrendingUp className="mx-auto mb-2" size={32} />
              <p className="font-bold">Reportes</p>
            </a>
          </Link>
        </div>
      </div>
    </div>
  )
}
