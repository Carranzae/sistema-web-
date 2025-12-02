from sqlalchemy import Column, String, Integer, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class OwnerDocument(Base):
    __tablename__ = "owner_documents"
    
    id = Column(Integer, primary_key=True, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), index=True)
    document_type = Column(String)  # soat, title_card, tech_review
    file_url = Column(String)
    file_name = Column(String)
    expiry_date = Column(DateTime, nullable=True)
    is_valid = Column(Boolean, default=True)
    verified_by_admin = Column(Boolean, default=False)
    upload_date = Column(DateTime, default=datetime.utcnow)
    
    vehicle = relationship("Vehicle", back_populates="documents")

class DocumentAlert(Base):
    __tablename__ = "document_alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), index=True)
    document_type = Column(String)
    days_until_expiry = Column(Integer)
    alert_type = Column(String)  # warning, critical, expired
    is_acknowledged = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    vehicle = relationship("Vehicle", back_populates="document_alerts")
