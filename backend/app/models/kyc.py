from sqlalchemy import Column, String, Integer, DateTime, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class KYCVerification(Base):
    __tablename__ = "kyc_verifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, index=True)
    
    # DNI Validation (RENIEC)
    dni_number = Column(String, unique=True, index=True)
    dni_verified = Column(Boolean, default=False)
    dni_verification_date = Column(DateTime, nullable=True)
    reniec_data = Column(JSON)  # Datos obtenidos de RENIEC
    
    # Licencia de Conducir (MTC)
    license_number = Column(String, unique=True, nullable=True)
    license_verified = Column(Boolean, default=False)
    license_verification_date = Column(DateTime, nullable=True)
    mtc_data = Column(JSON)  # Datos obtenidos de MTC
    
    # Biometría Facial
    selfie_photo_url = Column(String, nullable=True)
    dni_photo_url = Column(String, nullable=True)
    facial_match_score = Column(String, nullable=True)  # 0-100
    facial_verified = Column(Boolean, default=False)
    facial_verification_date = Column(DateTime, nullable=True)
    
    # Estado general
    status = Column(String, default="pending")  # pending, approved, rejected
    rejection_reason = Column(String, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="kyc_verification")

class DriverRecord(Base):
    __tablename__ = "driver_records"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    
    # Historial MTC
    total_infractions = Column(Integer, default=0)
    total_fines = Column(Integer, default=0)
    active_suspensions = Column(Boolean, default=False)
    last_checked = Column(DateTime, nullable=True)
    mtc_status = Column(String)  # clean, warning, suspended
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="driver_record")
