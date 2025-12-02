from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User, UserRole
from app.models.company import Company, CompanyDriver, CompanyStatus

router = APIRouter(prefix="/company", tags=["company"])

@router.post("/onboarding")
async def company_onboarding(
    company_data: dict,
    current_user: User = Depends(Depends(get_db)),
    db: Session = Depends(get_db)
):
    """Onboarding corporativo: Registra empresa con RUC"""
    # TODO: Integración con API SUNAT para validar RUC
    
    new_company = Company(
        admin_user_id=current_user.id,
        ruc=company_data["ruc"],
        business_name=company_data.get("business_name"),
        legal_representative=company_data.get("legal_representative"),
        status=CompanyStatus.PENDING_VERIFICATION
    )
    
    db.add(new_company)
    db.commit()
    return new_company

@router.post("/drivers")
async def add_driver(
    driver_data: dict,
    current_user: User = Depends(Depends(get_db)),
    db: Session = Depends(get_db)
):
    """Añade un conductor corporativo a la flota"""
    company = db.query(Company).filter(
        Company.admin_user_id == current_user.id
    ).first()
    
    if not company:
        raise HTTPException(status_code=404, detail="Empresa no encontrada")
    
    new_driver = CompanyDriver(
        company_id=company.id,
        full_name=driver_data["full_name"],
        dni=driver_data["dni"],
        license_number=driver_data["license_number"],
        phone=driver_data["phone"],
        email=driver_data["email"]
    )
    
    db.add(new_driver)
    db.commit()
    return new_driver

@router.get("/fleet-quote")
async def request_fleet_quote(
    quantity: int,
    location: str,
    duration_days: int,
    current_user: User = Depends(Depends(get_db)),
    db: Session = Depends(get_db)
):
    """Solicita cotización para alquiler de flota grande"""
    # Retornar datos para que Admin evalúe
    return {
        "quote_id": "QT-001",
        "quantity": quantity,
        "location": location,
        "duration_days": duration_days,
        "status": "pending_admin_review"
    }
