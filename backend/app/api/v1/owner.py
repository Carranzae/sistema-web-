from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User, UserRole
from app.models.vehicle import Vehicle, VehicleType
from app.core.auth import get_current_user, require_role
from app.core.storage import S3StorageService

router = APIRouter(prefix="/owner", tags=["owner"])

@router.post("/vehicles")
async def create_vehicle(
    vehicle_data: dict,
    current_user: User = Depends(require_role(UserRole.OWNER)),
    db: Session = Depends(get_db)
):
    """Crea un nuevo vehículo en el garaje del propietario"""
    new_vehicle = Vehicle(
        owner_id=current_user.owner_profile.id,
        plate=vehicle_data["plate"],
        brand=vehicle_data["brand"],
        model=vehicle_data["model"],
        year=vehicle_data["year"],
        vehicle_type=VehicleType[vehicle_data["vehicle_type"].upper()],
        base_price=vehicle_data["base_price"],
        apt_tourism=vehicle_data.get("apt_tourism", True),
        apt_mining=vehicle_data.get("apt_mining", False),
        apt_delivery=vehicle_data.get("apt_delivery", False),
        geographic_restriction=vehicle_data.get("geographic_restriction", "nacional")
    )
    db.add(new_vehicle)
    db.commit()
    db.refresh(new_vehicle)
    return new_vehicle

@router.get("/vehicles")
async def list_vehicles(
    current_user: User = Depends(require_role(UserRole.OWNER)),
    db: Session = Depends(get_db)
):
    """Lista todos los vehículos del propietario"""
    vehicles = db.query(Vehicle).filter(
        Vehicle.owner_id == current_user.owner_profile.id
    ).all()
    return vehicles

@router.post("/vehicles/{vehicle_id}/upload-documents")
async def upload_vehicle_documents(
    vehicle_id: int,
    soat_file: UploadFile = File(...),
    current_user: User = Depends(require_role(UserRole.OWNER)),
    db: Session = Depends(get_db)
):
    """Sube documentos del vehículo (SOAT, Tarjeta de Propiedad, etc)"""
    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    
    if not vehicle or vehicle.owner_id != current_user.owner_profile.id:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    # Subir archivo a S3
    storage = S3StorageService()
    file_content = await soat_file.read()
    file_url = await storage.upload_file(
        f"vehicles/{vehicle_id}/soat",
        file_content,
        soat_file.content_type
    )
    
    if file_url:
        vehicle.soat = file_url
        db.commit()
        return {"message": "Documento subido exitosamente", "url": file_url}
    
    raise HTTPException(status_code=500, detail="Error al subir archivo")
