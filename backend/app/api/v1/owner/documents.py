from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import uuid
import boto3

from app.db.database import get_db
from app.models.vehicle import Vehicle
from app.models.owner_documents import OwnerDocument, DocumentAlert
from app.core.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/owner/documents", tags=["owner-documents"])

# AWS S3 Configuration
s3_client = boto3.client('s3')
BUCKET_NAME = "vehicular-documents"

@router.post("/upload/{vehicle_id}")
async def upload_document(
    vehicle_id: int,
    document_type: str,  # soat, title_card, tech_review
    expiry_date: str,  # YYYY-MM-DD
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Sube documentos de vehículos (SOAT, Tarjeta Propiedad, Rev. Técnica)"""
    
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id,
        Vehicle.owner_id == current_user.id
    ).first()
    
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    # Generar nombre único para archivo
    file_extension = file.filename.split('.')[-1]
    unique_filename = f"{uuid.uuid4()}.{file_extension}"
    
    # Subir a S3
    try:
        s3_client.upload_fileobj(
            file.file,
            BUCKET_NAME,
            f"documents/{vehicle_id}/{unique_filename}"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error subiendo archivo")
    
    # Guardar en BD
    document = OwnerDocument(
        vehicle_id=vehicle_id,
        document_type=document_type,
        file_url=f"s3://{BUCKET_NAME}/documents/{vehicle_id}/{unique_filename}",
        file_name=file.filename,
        expiry_date=datetime.strptime(expiry_date, "%Y-%m-%d")
    )
    
    db.add(document)
    db.commit()
    db.refresh(document)
    
    # Verificar si hay que crear alertas
    _check_document_expiry(db, vehicle_id)
    
    return {
        "message": "Documento cargado",
        "document_id": document.id,
        "expiry_date": expiry_date
    }

@router.get("/vehicle/{vehicle_id}")
async def get_vehicle_documents(
    vehicle_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Obtiene todos los documentos de un vehículo"""
    
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id,
        Vehicle.owner_id == current_user.id
    ).first()
    
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    documents = db.query(OwnerDocument).filter(
        OwnerDocument.vehicle_id == vehicle_id
    ).all()
    
    return {
        "vehicle": {
            "id": vehicle.id,
            "plate": vehicle.plate,
            "brand": vehicle.brand,
            "model": vehicle.model
        },
        "documents": [
            {
                "id": doc.id,
                "type": doc.document_type,
                "file_name": doc.file_name,
                "upload_date": doc.upload_date,
                "expiry_date": doc.expiry_date,
                "is_valid": doc.is_valid,
                "verified": doc.verified_by_admin,
                "days_until_expiry": (doc.expiry_date - datetime.utcnow()).days if doc.expiry_date else None
            }
            for doc in documents
        ]
    }

@router.get("/alerts")
async def get_my_document_alerts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Obtiene alertas de documentos próximos a vencer"""
    
    my_vehicles = db.query(Vehicle).filter(
        Vehicle.owner_id == current_user.id
    ).all()
    
    vehicle_ids = [v.id for v in my_vehicles]
    
    alerts = db.query(DocumentAlert).filter(
        DocumentAlert.vehicle_id.in_(vehicle_ids),
        DocumentAlert.is_acknowledged == False
    ).all()
    
    return {
        "total_alerts": len(alerts),
        "alerts": [
            {
                "id": alert.id,
                "vehicle": {
                    "id": alert.vehicle.id,
                    "plate": alert.vehicle.plate,
                    "brand": alert.vehicle.brand
                },
                "document_type": alert.document_type,
                "days_until_expiry": alert.days_until_expiry,
                "alert_type": alert.alert_type,
                "created_at": alert.created_at
            }
            for alert in alerts
        ]
    }

@router.post("/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(
    alert_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Marca una alerta como leída"""
    
    alert = db.query(DocumentAlert).filter(
        DocumentAlert.id == alert_id
    ).first()
    
    if not alert:
        raise HTTPException(status_code=404, detail="Alerta no encontrada")
    
    alert.is_acknowledged = True
    db.commit()
    
    return {"message": "Alerta marcada como leída"}

def _check_document_expiry(db: Session, vehicle_id: int):
    """Crea alertas automáticas según fechas de vencimiento"""
    
    documents = db.query(OwnerDocument).filter(
        OwnerDocument.vehicle_id == vehicle_id
    ).all()
    
    now = datetime.utcnow()
    
    for doc in documents:
        if doc.expiry_date:
            days_left = (doc.expiry_date - now).days
            
            # Eliminar alertas anteriores
            db.query(DocumentAlert).filter(
                DocumentAlert.vehicle_id == vehicle_id,
                DocumentAlert.document_type == doc.document_type
            ).delete()
            
            # Crear nueva alerta
            if days_left <= 0:
                alert_type = "expired"
            elif days_left <= 7:
                alert_type = "critical"
            elif days_left <= 30:
                alert_type = "warning"
            else:
                return  # Sin alerta
            
            alert = DocumentAlert(
                vehicle_id=vehicle_id,
                document_type=doc.document_type,
                days_until_expiry=max(0, days_left),
                alert_type=alert_type
            )
            
            db.add(alert)
            db.commit()

@router.delete("/document/{document_id}")
async def delete_document(
    document_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Elimina un documento"""
    
    doc = db.query(OwnerDocument).filter(
        OwnerDocument.id == document_id
    ).first()
    
    if not doc:
        raise HTTPException(status_code=404, detail="Documento no encontrado")
    
    # Verificar propietario
    vehicle = doc.vehicle
    if vehicle.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    db.delete(doc)
    db.commit()
    
    return {"message": "Documento eliminado"}
