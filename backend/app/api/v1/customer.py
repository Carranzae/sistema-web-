from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import get_db
from app.models.user import User, UserRole
from app.models.vehicle import Vehicle, VehicleStatus
from app.models.rental import Rental, RentalStatus, RentalType
from app.core.auth import get_current_user, require_role

router = APIRouter(prefix="/customer", tags=["customer"])

@router.get("/search-vehicles")
async def search_vehicles(
    start_date: datetime,
    end_date: datetime,
    vehicle_type: str = None,
    budget: float = None,
    trip_purpose: str = "turismo",
    db: Session = Depends(get_db)
):
    """Busca vehículos disponibles según filtros y reglas del propietario"""
    query = db.query(Vehicle).filter(
        Vehicle.status == VehicleStatus.AVAILABLE,
        Vehicle.active == True
    )
    
    # Filtrar por tipo de vehículo
    if vehicle_type:
        query = query.filter(Vehicle.vehicle_type == vehicle_type)
    
    # Filtrar por presupuesto
    if budget:
        query = query.filter(Vehicle.base_price <= budget)
    
    # Filtrar por propósito de viaje (reglas del propietario)
    if trip_purpose == "turismo":
        query = query.filter(Vehicle.apt_tourism == True)
    elif trip_purpose == "mudanza":
        query = query.filter(Vehicle.apt_delivery == True)
    elif trip_purpose == "mineria":
        query = query.filter(Vehicle.apt_mining == True)
    
    vehicles = query.all()
    return vehicles

@router.post("/rentals")
async def create_rental(
    rental_data: dict,
    current_user: User = Depends(require_role(UserRole.CUSTOMER)),
    db: Session = Depends(get_db)
):
    """Crea una nueva reserva de alquiler (B2C)"""
    vehicle = db.query(Vehicle).filter(Vehicle.id == rental_data["vehicle_id"]).first()
    
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    # Calcular días y monto
    start = datetime.fromisoformat(rental_data["start_date"])
    end = datetime.fromisoformat(rental_data["end_date"])
    total_days = (end - start).days
    
    subtotal = vehicle.base_price * total_days
    tax = subtotal * 0.18  # IGV 18%
    insurance = 50 * total_days
    total = subtotal + tax + insurance
    
    new_rental = Rental(
        user_id=current_user.id,
        vehicle_id=vehicle.id,
        rental_type=RentalType.B2C,
        status=RentalStatus.PENDING,
        start_date=start,
        end_date=end,
        driver_name=current_user.full_name,
        driver_dni=current_user.dni,
        trip_purpose=rental_data.get("trip_purpose", "turismo"),
        daily_rate=vehicle.base_price,
        total_days=total_days,
        subtotal=subtotal,
        insurance=insurance,
        tax=tax,
        total_amount=total,
        payment_method=rental_data.get("payment_method", "tarjeta")
    )
    
    db.add(new_rental)
    db.commit()
    db.refresh(new_rental)
    
    return new_rental

@router.get("/rentals")
async def get_my_rentals(
    current_user: User = Depends(require_role(UserRole.CUSTOMER)),
    db: Session = Depends(get_db)
):
    """Obtiene todas las reservas del cliente"""
    rentals = db.query(Rental).filter(Rental.user_id == current_user.id).all()
    return rentals
