export interface AdminUser {
  id: number
  email: string
  username: string
  full_name: string
  admin_level: "super_admin" | "moderator" | "analyst"
  is_active: boolean
  created_at: string
}

export interface AdminPermissions {
  can_approve_companies: boolean
  can_set_credit_limits: boolean
  can_manage_disputes: boolean
  can_view_analytics: boolean
  can_manage_admins: boolean
  can_view_all_rentals: boolean
  can_manage_payments: boolean
  can_view_gps_tracking: boolean
  can_manage_users?: boolean
  can_manage_vehicles?: boolean
  can_manage_invoices?: boolean
}

// Módulo: Propietarios
export interface Owner {
  id: number
  user_id: number
  name: string
  email: string
  phone: string
  ruc_or_dni: string
  is_company: boolean
  address: string
  city: string
  verified: boolean
  vehicles_count: number
  created_at: string
}

export interface OwnerDocument {
  vehicle_id: number
  plate: string
  soat: {
    url: string
    expiry: string
    days_until_expiry: number
    status: "valid" | "expired"
  }
  title_card: {
    url: string
    status: "uploaded" | "pending"
  }
  tech_review: {
    url: string
    expiry: string
    days_until_expiry: number
    status: "valid" | "expired"
  }
}

// Módulo: Vehículos
export interface Vehicle {
  id: number
  plate: string
  brand: string
  model: string
  year: number
  owner: string
  status: "available" | "in_rental" | "maintenance" | "unavailable"
  kilometers: number
  base_price: number
  last_gps_update: string
  active_rental: boolean
}

export interface VehicleDetail extends Vehicle {
  vin: string
  fuel_type: string
  geographic_restriction: string
  apt_tourism: boolean
  apt_mining: boolean
  apt_delivery: boolean
  owner: {
    id: number
    name: string
    email: string
  }
  documents: OwnerDocument[]
}

// Módulo: Pagos
export interface Payment {
  id: number
  rental_id: number
  amount: number
  method: string
  status: "pending" | "processing" | "completed" | "failed"
  transaction_id: string
  created_at: string
  completed_at?: string
}

export interface PaymentStatistics {
  total_transactions: number
  total_amount: number
  completed_amount: number
  pending_amount: number
  failed_amount: number
  success_rate: number
}

// Módulo: Facturas
export interface Invoice {
  id: number
  invoice_number: string
  type: "factura" | "boleta"
  rental_id: number
  subtotal: number
  tax: number
  total: number
  status: "draft" | "sent" | "paid" | "cancelled"
  emission_date: string
  due_date?: string
  pdf_url?: string
}

// Módulo: Alquileres
export interface Rental {
  id: number
  vehicle_id: number
  user_id: number
  company_id?: number
  rental_type: "B2C" | "B2B"
  status: "pending" | "confirmed" | "active" | "completed" | "cancelled"
  start_date: string
  end_date: string
  driver_name: string
  total_amount: number
  payment_status: string
  active_rental?: {
    id: number
    driver: string
    start_date: string
    end_date: string
    location: string
    last_update: string
  }
}

// Módulo: Incidentes
export interface Incident {
  id: number
  rental_id: number
  type: "accidente" | "daño" | "multa"
  description: string
  status: "pending" | "resolved" | "disputed"
  reported_at: string
  photos: string[]
}

// Módulo: Usuarios
export interface User {
  id: number
  username: string
  email: string
  full_name: string
  role: "customer" | "owner" | "company"
  is_active: boolean
  is_verified: boolean
  last_login?: string
  created_at: string
}

// Módulo: Empresas
export interface Company {
  id: number
  ruc: string
  business_name: string
  legal_representative: string
  tax_address: string
  status: "pending_verification" | "verified" | "rejected" | "suspended"
  credit_limit: number
  credit_used: number
  credit_available: number
  verified_by_admin: boolean
  verification_date?: string
}

// Módulo: Garantías
export interface Guarantee {
  rental_id: number
  customer: string
  vehicle: string
  deposit_amount: number
  held_since: string
  days_held: number
  status: "active" | "released"
}

// Módulo: Comisiones
export interface Commission {
  id: number
  rental_id: number
  platform_commission: number
  owner_earnings: number
  commission_rate: number
  status: "pending" | "paid" | "hold"
  payment_date?: string
  created_at: string
}

// Módulo: Analytics
export interface DashboardStats {
  users: {
    total: number
    customers: number
    owners: number
    companies: number
  }
  rentals: {
    total: number
    active: number
    completed: number
    cancelled: number
  }
  vehicles: {
    total: number
    available: number
    in_rental: number
  }
  revenue: {
    total_payments: number
    completed_payments: number
    total_revenue: number
  }
}

export interface GrowthMetrics {
  period: string
  new_users: number
  new_rentals: number
  new_vehicles: number
  revenue: number
  average_daily_users: number
  average_daily_revenue: number
}

// Módulo: Auditoría
export interface AuditLog {
  id: number
  admin: string
  action: string
  entity_type: string
  entity_id: number
  details: string
  ip_address?: string
  created_at: string
}

export interface AuditStatistics {
  period_days: number
  total_logs: number
  actions: Record<string, number>
  entity_types: Record<string, number>
  admins: Record<string, number>
  average_actions_per_day: number
}

// Módulo: Configuración
export interface SystemSetting {
  key: string
  value: string
  type: "string" | "float" | "boolean" | "integer" | "json"
  description: string
  updated_at: string
}
