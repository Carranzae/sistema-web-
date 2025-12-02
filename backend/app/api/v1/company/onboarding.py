from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from datetime import datetime
import boto3

from app.db.database import get_db
from app.models.company import Company
from app.models.user import User, UserRole
from app.core.auth import get_current_user
from app.utils.validators import SunatValidator

router = APIRouter(prefix="/company/onboarding", tags=["company-onboarding"])

s3_client = boto3.client('s3')
BUCKET_NAME = "vehicular-company-docs"

@router.post("/verify-ruc")
async def verify_ruc(
    ruc: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Valida RUC contra SUNAT y obtiene datos de la empresa"""
    
    if len(ruc) != 11 or not ruc.isdigit():
        raise HTTPException(status_code=400, detail="RUC inválido")
    
    # Verificar si ya existe
    existing = db.query(Company).filter(Company.ruc == ruc).first()
    if existing:
        raise HTTPException(status_code=400, detail="RUC ya registrado")
    
    # Validar contra SUNAT
    sunat_data = await SunatValidator.validate_ruc(ruc)
    
    if not sunat_data.get("valid"):
        raise HTTPException(status_code=400, detail=sunat_data.get("error", "RUC no válido"))
    
    # Crear registro de empresa
    company = Company(
        user_id=current_user.id,
        ruc=ruc,
        business_name=sunat_data.get("business_name"),
        tax_address=sunat_data.get("tax_address"),
        phone=current_user.phone,
        email=current_user.email,
        sunat_data=sunat_data
    )
    
    db.add(company)
    db.commit()
    db.refresh(company)
    
    return {
        "message": "RUC verificado",
        "company_id": company.id,
        "business_name": company.business_name,
        "tax_address": company.tax_address
    }

@router.post("/{company_id}/upload-documents")
async def upload_company_documents(
    company_id: int,
    legal_representative: str,
    ruc_certificate: UploadFile = File(...),
    legal_power: UploadFile = File(...),
    id_photo: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Carga documentos requeridos para verificación"""
    
    company = db.query(Company).filter(
        Company.id == company_id,
        Company.user_id == current_user.id
    ).first()
    
    if not company:
        raise HTTPException(status_code=404, detail="Empresa no encontrada")
    
    # Subir documentos a S3
    documents = {
        'ruc_certificate': ruc_certificate,
        'legal_power': legal_power,
        'id_photo': id_photo
    }
    
    file_urls = {}
    for doc_type, file in documents.items():
        file_key = f"companies/{company_id}/{doc_type}_{datetime.utcnow().timestamp()}.pdf"
        s3_client.upload_fileobj(file.file, BUCKET_NAME, file_key)
        file_urls[f"{doc_type}_url"] = f"s3://{BUCKET_NAME}/{file_key}"
    
    # Actualizar empresa
    company.ruc_certificate_url = file_urls.get('ruc_certificate_url')
    company.legal_power_url = file_urls.get('legal_power_url')
    company.id_photo_url = file_urls.get('id_photo_url')
    company.legal_representative = legal_representative
    
    db.commit()
    
    return {
        "message": "Documentos cargados",
        "status": "pending_admin_verification"
    }

@router.get("/status")
async def get_onboarding_status(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Obtiene estado del onboarding de la empresa"""
    
    company = db.query(Company).filter(Company.user_id == current_user.id).first()
    
    if not company:
        return {
            "status": "not_started",
            "steps": {
                "ruc_verified": False,
                "documents_uploaded": False,
                "admin_verified": False,
                "team_configured": False
            }
        }
    
    return {
        "status": company.status,
        "business_name": company.business_name,
        "ruc": company.ruc,
        "credit_limit": company.credit_limit,
        "credit_available": company.credit_available,
        "steps": {
            "ruc_verified": company.ruc is not None,
            "documents_uploaded": company.legal_power_url is not None,
            "admin_verified": company.verified_by_admin,
            "team_configured": len(company.team_members) > 0
        }
    }
