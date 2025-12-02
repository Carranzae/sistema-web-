from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional

from app.db.database import get_db
from app.models.user import User, UserRole
from app.models.rental import Rental, RentalStatus
from app.models.payment import Payment, PaymentStatus
from app.models.company import Company, CompanyStatus
from app.models.vehicle import Vehicle
from app.core.auth import get_current_admin, require_permission

router = APIRouter(prefix="/admin/analytics", tags=["admin-analytics"])

@router.get("/dashboard")
async def get_analytics_dashboard(
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Dashboard principal con KPIs"""
    
    # Usuarios
    total_users = db.query(User).filter(User.is_admin == False).count()
    customers = db.query(User).filter(User.role == UserRole.CUSTOMER).count()
    owners = db.query(User).filter(User.role == UserRole.OWNER).count()
    companies = db.query(Company).filter(Company.status == CompanyStatus.VERIFIED).count()
    
    # Alquileres
    total_rentals = db.query(Rental).count()
    active_rentals = db.query(Rental).filter(Rental.status == RentalStatus.ACTIVE).count()
    completed_rentals = db.query(Rental).filter(Rental.status == RentalStatus.COMPLETED).count()
    cancelled_rentals = db.query(Rental).filter(Rental.status == RentalStatus.CANCELLED).count()
    
    # Vehículos
    total_vehicles = db.query(Vehicle).count()
    available_vehicles = db.query(Vehicle).filter(Vehicle.status == "available").count()
    in_rental_vehicles = db.query(Vehicle).filter(Vehicle.status == "in_rental").count()
    
    # Pagos
    total_payments = db.query(Payment).count()
    completed_payments = db.query(Payment).filter(Payment.status == PaymentStatus.COMPLETED).count()
    total_revenue = sum(p.amount for p in db.query(Payment).filter(
        Payment.status == PaymentStatus.COMPLETED
    ).all())
    
    return {
        "users": {
            "total": total_users,
            "customers": customers,
            "owners": owners,
            "companies": companies
        },
        "rentals": {
            "total": total_rentals,
            "active": active_rentals,
            "completed": completed_rentals,
            "cancelled": cancelled_rentals
        },
        "vehicles": {
            "total": total_vehicles,
            "available": available_vehicles,
            "in_rental": in_rental_vehicles
        },
        "revenue": {
            "total_payments": total_payments,
            "completed_payments": completed_payments,
            "total_revenue": total_revenue
        }
    }

@router.get("/growth")
async def get_growth_metrics(
    days: int = 30,
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Métricas de crecimiento en el período"""
    date_from = datetime.utcnow() - timedelta(days=days)
    date_to = datetime.utcnow()
    
    new_users = db.query(User).filter(
        User.created_at >= date_from,
        User.created_at <= date_to,
        User.is_admin == False
    ).count()
    
    new_rentals = db.query(Rental).filter(
        Rental.created_at >= date_from,
        Rental.created_at <= date_to
    ).count()
    
    new_vehicles = db.query(Vehicle).filter(
        Vehicle.created_at >= date_from,
        Vehicle.created_at <= date_to
    ).count()
    
    revenue_period = sum(p.amount for p in db.query(Payment).filter(
        Payment.created_at >= date_from,
        Payment.created_at <= date_to,
        Payment.status == PaymentStatus.COMPLETED
    ).all())
    
    return {
        "period": f"Last {days} days",
        "new_users": new_users,
        "new_rentals": new_rentals,
        "new_vehicles": new_vehicles,
        "revenue": revenue_period,
        "average_daily_users": new_users / days,
        "average_daily_revenue": revenue_period / days
    }

@router.get("/top-owners")
async def get_top_owners(
    limit: int = 10,
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Propietarios con más alquileres"""
    from app.models.company import OwnerProfile
    
    owners = db.query(OwnerProfile).all()
    
    owners_data = []
    for owner in owners:
        rentals = db.query(Rental).filter(
            Rental.vehicle_id.in_(
                db.query(Vehicle.id).filter(Vehicle.owner_id == owner.id)
            )
        ).all()
        
        if rentals:
            total_revenue = sum(r.total_amount for r in rentals)
            owners_data.append({
                "owner_id": owner.id,
                "name": owner.user.full_name,
                "rentals_count": len(rentals),
                "total_revenue": total_revenue,
                "average_rental": total_revenue / len(rentals) if rentals else 0
            })
    
    return sorted(owners_data, key=lambda x: x["total_revenue"], reverse=True)[:limit]

@router.get("/top-customers")
async def get_top_customers(
    limit: int = 10,
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Clientes que más han gastado"""
    customers = db.query(User).filter(User.role == UserRole.CUSTOMER).all()
    
    customers_data = []
    for customer in customers:
        rentals = db.query(Rental).filter(Rental.user_id == customer.id).all()
        
        if rentals:
            total_spent = sum(r.total_amount for r in rentals)
            customers_data.append({
                "customer_id": customer.id,
                "name": customer.full_name,
                "rentals_count": len(rentals),
                "total_spent": total_spent,
                "average_rental": total_spent / len(rentals) if rentals else 0
            })
    
    return sorted(customers_data, key=lambda x: x["total_spent"], reverse=True)[:limit]

@router.get("/rental-trends")
async def get_rental_trends(
    days: int = 30,
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Tendencias de alquileres por día"""
    date_from = datetime.utcnow() - timedelta(days=days)
    
    rentals = db.query(Rental).filter(
        Rental.created_at >= date_from
    ).all()
    
    trends = {}
    for rental in rentals:
        date_key = rental.created_at.date().isoformat()
        if date_key not in trends:
            trends[date_key] = {"count": 0, "revenue": 0}
        trends[date_key]["count"] += 1
        trends[date_key]["revenue"] += rental.total_amount
    
    return {
        "period": f"Last {days} days",
        "data": trends
    }

@router.get("/vehicle-performance")
async def get_vehicle_performance(
    limit: int = 20,
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Vehículos más rentados"""
    vehicles = db.query(Vehicle).all()
    
    vehicle_data = []
    for vehicle in vehicles:
        rentals = db.query(Rental).filter(Rental.vehicle_id == vehicle.id).all()
        
        if rentals:
            total_revenue = sum(r.total_amount for r in rentals)
            vehicle_data.append({
                "vehicle_id": vehicle.id,
                "plate": vehicle.plate,
                "brand": vehicle.brand,
                "model": vehicle.model,
                "rentals_count": len(rentals),
                "total_revenue": total_revenue,
                "utilization_rate": len([r for r in rentals if r.status == RentalStatus.COMPLETED]) / len(rentals) * 100
            })
    
    return sorted(vehicle_data, key=lambda x: x["total_revenue"], reverse=True)[:limit]

@router.get("/payment-methods")
async def get_payment_methods_stats(
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Estadísticas por método de pago"""
    payments = db.query(Payment).all()
    
    stats = {}
    for payment in payments:
        method = payment.method
        if method not in stats:
            stats[method] = {"count": 0, "total": 0, "completed": 0}
        
        stats[method]["count"] += 1
        stats[method]["total"] += payment.amount
        
        if payment.status == PaymentStatus.COMPLETED:
            stats[method]["completed"] += 1
    
    return stats
