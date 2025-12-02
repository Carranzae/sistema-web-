from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from datetime import datetime
import boto3
import json

from app.db.database import get_db
from app.models.checkin import CheckIn, CheckOut
from app.models.rental import Rental, RentalStatus
from app.core.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/owner/checkin", tags=["owner-checkin"])

s3_client = boto3.client('s3')
BUCKET_NAME = "vehicular-checkin"

@router.post("/rental/{rental_id}/start")
async def create_checkin(
    rental_id: int,
    odometer_reading: int,
    fuel_level: str,
    notes: str = "",
    latitude: float = None,
    longitude: float = None,
    front_photo: UploadFile = File(...),
    rear_photo: UploadFile = File(...),
    left_photo: UploadFile = File(...),
    right_photo: UploadFile = File(...),
    odometer_photo: UploadFile = File(...),
    fuel_photo: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Crea Check-In del vehículo (inicio de alquiler)"""
    
    rental = db.query(Rental).filter(Rental.id == rental_id).first()
    
    if not rental:
        raise HTTPException(status_code=404, detail="Alquiler no encontrado")
    
    if rental.vehicle.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    if rental.status != RentalStatus.CONFIRMED:
        raise HTTPException(status_code=400, detail="Alquiler no puede ser iniciado")
    
    # Subir fotos a S3
    photos = {
        'front': front_photo,
        'rear': rear_photo,
        'left': left_photo,
        'right': right_photo,
        'odometer': odometer_photo,
        'fuel': fuel_photo
    }
    
    photo_urls = {}
    for photo_type, photo in photos.items():
        file_key = f"checkins/{rental_id}/{photo_type}_{datetime.utcnow().timestamp()}.jpg"
        s3_client.upload_fileobj(photo.file, BUCKET_NAME, file_key)
        photo_urls[f'{photo_type}_photo_url'] = f"s3://{BUCKET_NAME}/{file_key}"
    
    # Crear registro de Check-In
    checkin = CheckIn(
        rental_id=rental_id,
        odometer_reading=odometer_reading,
        fuel_level=fuel_level,
        notes=notes,
        latitude=latitude,
        longitude=longitude,
        signed_by=current_user.id,
        **photo_urls
    )
    
    # Cambiar estado del alquiler
    rental.status = RentalStatus.ACTIVE
    rental.check_in_date = datetime.utcnow()
    
    db.add(checkin)
    db.commit()
    db.refresh(checkin)
    
    return {
        "message": "Check-In creado",
        "checkin_id": checkin.id,
        "rental_status": "active"
    }

@router.post("/rental/{rental_id}/end")
async def create_checkout(
    rental_id: int,
    odometer_reading: int,
    fuel_level: str,
    notes: str = "",
    latitude: float = None,
    longitude: float = None,
    damage_report: str = "[]",  # JSON string de daños
    front_photo: UploadFile = File(...),
    rear_photo: UploadFile = File(...),
    left_photo: UploadFile = File(...),
    right_photo: UploadFile = File(...),
    odometer_photo: UploadFile = File(...),
    fuel_photo: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Crea Check-Out del vehículo (fin de alquiler)"""
    
    rental = db.query(Rental).filter(Rental.id == rental_id).first()
    
    if not rental:
        raise HTTPException(status_code=404, detail="Alquiler no encontrado")
    
    if rental.vehicle.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    if rental.status != RentalStatus.ACTIVE:
        raise HTTPException(status_code=400, detail="Alquiler no está activo")
    
    # Subir fotos
    photos = {
        'front': front_photo,
        'rear': rear_photo,
        'left': left_photo,
        'right': right_photo,
        'odometer': odometer_photo,
        'fuel': fuel_photo
    }
    
    photo_urls = {}
    for photo_type, photo in photos.items():
        file_key = f"checkouts/{rental_id}/{photo_type}_{datetime.utcnow().timestamp()}.jpg"
        s3_client.upload_fileobj(photo.file, BUCKET_NAME, file_key)
        photo_urls[f'{photo_type}_photo_url'] = f"s3://{BUCKET_NAME}/{file_key}"
    
    # Procesar daños
    try:
        damage_data = json.loads(damage_report)
    except:
        damage_data = []
    
    # Calcular cargos por daños (lógica simplificada)
    damage_charges = len(damage_data) * 100.0  # S/ 100 por daño
    
    # Crear registro de Check-Out
    checkout = CheckOut(
        rental_id=rental_id,
        odometer_reading=odometer_reading,
        fuel_level=fuel_level,
        notes=notes,
        latitude=latitude,
        longitude=longitude,
        damage_report=damage_data,
        damage_charges=damage_charges,
        signed_by=current_user.id,
        **photo_urls
    )
    
    # Cambiar estado del alquiler
    rental.status = RentalStatus.COMPLETED
    rental.check_out_date = datetime.utcnow()
    
    db.add(checkout)
    db.commit()
    db.refresh(checkout)
    
    return {
        "message": "Check-Out completado",
        "checkout_id": checkout.id,
        "damage_charges": damage_charges,
        "rental_status": "completed"
    }

@router.get("/rental/{rental_id}")
async def get_checkin_checkout(
    rental_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Obtiene información de Check-In/Out de un alquiler"""
    
    rental = db.query(Rental).filter(Rental.id == rental_id).first()
    
    if not rental:
        raise HTTPException(status_code=404, detail="Alquiler no encontrado")
    
    checkin = db.query(CheckIn).filter(CheckIn.rental_id == rental_id).first()
    checkout = db.query(CheckOut).filter(CheckOut.rental_id == rental_id).first()
    
    return {
        "rental_id": rental_id,
        "status": rental.status,
        "checkin": {
            "id": checkin.id if checkin else None,
            "odometer": checkin.odometer_reading if checkin else None,
            "fuel": checkin.fuel_level if checkin else None,
            "created_at": checkin.created_at if checkin else None
        } if checkin else None,
        "checkout": {
            "id": checkout.id if checkout else None,
            "odometer": checkout.odometer_reading if checkout else None,
            "fuel": checkout.fuel_level if checkout else None,
            "damage_charges": checkout.damage_charges if checkout else None,
            "created_at": checkout.created_at if checkout else None
        } if checkout else None
    }
