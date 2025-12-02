from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from datetime import datetime
import httpx
import base64
import boto3

from app.db.database import get_db
from app.models.kyc import KYCVerification, DriverRecord
from app.core.auth import get_current_user
from app.models.user import User
from app.utils.validators import ReniecValidator, MTC Validator

router = APIRouter(prefix="/customer/kyc", tags=["customer-kyc"])

s3_client = boto3.client('s3')
BUCKET_NAME = "vehicular-kyc"

@router.get("/status")
async def get_kyc_status(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Obtiene estado de verificación KYC del usuario"""
    
    kyc = db.query(KYCVerification).filter(
        KYCVerification.user_id == current_user.id
    ).first()
    
    if not kyc:
        return {
            "status": "not_started",
            "steps_completed": 0,
            "total_steps": 3,
            "steps": {
                "dni": False,
                "license": False,
                "facial": False
            }
        }
    
    return {
        "status": kyc.status,
        "steps_completed": sum([kyc.dni_verified, kyc.license_verified, kyc.facial_verified]),
        "total_steps": 3,
        "steps": {
            "dni": kyc.dni_verified,
            "license": kyc.license_verified,
            "facial": kyc.facial_verified
        },
        "rejection_reason": kyc.rejection_reason
    }

@router.post("/verify-dni")
async def verify_dni(
    dni: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Valida DNI contra RENIEC"""
    
    if len(dni) != 8 or not dni.isdigit():
        raise HTTPException(status_code=400, detail="DNI inválido")
    
    # Llamar a RENIEC
    reniec_data = await ReniecValidator.validate_dni(dni)
    
    if not reniec_data.get("valid"):
        raise HTTPException(status_code=400, detail="DNI no encontrado en RENIEC")
    
    # Guardar o actualizar KYC
    kyc = db.query(KYCVerification).filter(
        KYCVerification.user_id == current_user.id
    ).first()
    
    if not kyc:
        kyc = KYCVerification(user_id=current_user.id)
    
    kyc.dni_number = dni
    kyc.dni_verified = True
    kyc.dni_verification_date = datetime.utcnow()
    kyc.reniec_data = reniec_data
    
    db.add(kyc)
    db.commit()
    
    return {
        "message": "DNI verificado",
        "data": {
            "names": reniec_data.get("names"),
            "surnames": reniec_data.get("surnames")
        }
    }

@router.post("/verify-license")
async def verify_license(
    license_number: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Valida licencia de conducir contra MTC"""
    
    kyc = db.query(KYCVerification).filter(
        KYCVerification.user_id == current_user.id
    ).first()
    
    if not kyc or not kyc.dni_verified:
        raise HTTPException(
            status_code=400,
            detail="Primero debes verificar tu DNI"
        )
    
    # Llamar a MTC
    is_valid, status = await MTCValidator.validate_license(kyc.dni_number, license_number)
    
    if not is_valid:
        raise HTTPException(status_code=400, detail=f"Licencia no válida: {status}")
    
    # Guardar información de conductor
    driver_record = db.query(DriverRecord).filter(
        DriverRecord.user_id == current_user.id
    ).first()
    
    if not driver_record:
        driver_record = DriverRecord(user_id=current_user.id)
    
    driver_record.mtc_status = status
    driver_record.last_checked = datetime.utcnow()
    
    kyc.license_number = license_number
    kyc.license_verified = True
    kyc.license_verification_date = datetime.utcnow()
    
    db.add(kyc)
    db.add(driver_record)
    db.commit()
    
    return {
        "message": "Licencia verificada",
        "status": status
    }

@router.post("/upload-selfie")
async def upload_selfie(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Carga selfie para verificación facial"""
    
    kyc = db.query(KYCVerification).filter(
        KYCVerification.user_id == current_user.id
    ).first()
    
    if not kyc or not kyc.dni_verified:
        raise HTTPException(
            status_code=400,
            detail="Primero debes verificar tu DNI"
        )
    
    # Subir a S3
    file_key = f"selfies/{current_user.id}/selfie_{datetime.utcnow().timestamp()}.jpg"
    s3_client.upload_fileobj(file.file, BUCKET_NAME, file_key)
    
    selfie_url = f"s3://{BUCKET_NAME}/{file_key}"
    kyc.selfie_photo_url = selfie_url
    
    db.commit()
    
    return {
        "message": "Selfie cargada",
        "url": selfie_url
    }

@router.post("/verify-facial")
async def verify_facial(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Verifica biometría facial comparando selfie con foto de DNI"""
    
    kyc = db.query(KYCVerification).filter(
        KYCVerification.user_id == current_user.id
    ).first()
    
    if not kyc or not kyc.selfie_photo_url:
        raise HTTPException(status_code=400, detail="Carga una selfie primero")
    
    # TODO: Integrar con servicio de reconocimiento facial
    # (AWS Rekognition, Azure Face API, etc)
    
    # Simulación temporal
    facial_match_score = 95
    
    if facial_match_score >= 85:
        kyc.facial_verified = True
        kyc.facial_match_score = str(facial_match_score)
        kyc.facial_verification_date = datetime.utcnow()
        kyc.status = "approved"
        
        db.commit()
        
        return {
            "message": "Verificación facial exitosa",
            "match_score": facial_match_score,
            "kyc_status": "approved"
        }
    else:
        return {
            "message": "Verificación facial fallida",
            "match_score": facial_match_score,
            "details": "La selfie no coincide con la foto del DNI. Intenta nuevamente."
        }

@router.get("/driver-record")
async def get_driver_record(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Obtiene el récord de conductor (infracciones, multas)"""
    
    record = db.query(DriverRecord).filter(
        DriverRecord.user_id == current_user.id
    ).first()
    
    if not record:
        return {
            "status": "clean",
            "total_infractions": 0,
            "total_fines": 0,
            "active_suspensions": False
        }
    
    return {
        "status": record.mtc_status,
        "total_infractions": record.total_infractions,
        "total_fines": record.total_fines,
        "active_suspensions": record.active_suspensions,
        "last_checked": record.last_checked
    }
