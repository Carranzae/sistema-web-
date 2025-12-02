from sqlalchemy import Column, String, Integer, DateTime, Boolean, ForeignKey, Float, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class Company(Base):
    __tablename__ = "companies"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    
    # RUC y SUNAT
    ruc = Column(String, unique=True, index=True)
    business_name = Column(String)
    legal_representative = Column(String)
    tax_address = Column(String)
    business_address = Column(String, nullable=True)
    phone = Column(String)
    email = Column(String)
    
    # Documentos
    ruc_certificate_url = Column(String, nullable=True)
    legal_power_url = Column(String, nullable=True)
    id_photo_url = Column(String, nullable=True)
    
    # Validación
    status = Column(String, default="pending_verification")  # pending_verification, verified, rejected, suspended
    verified_by_admin = Column(Boolean, default=False)
    verification_date = Column(DateTime, nullable=True)
    rejection_reason = Column(String, nullable=True)
    
    # Crédito
    credit_limit = Column(Float, default=0.0)
    credit_used = Column(Float, default=0.0)
    credit_available = Column(Float, default=0.0)
    
    # Metadata
    sunat_data = Column(JSON)  # Datos obtenidos de SUNAT
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="company_profile")
    team_members = relationship("CompanyTeamMember", back_populates="company")
    cost_centers = relationship("CostCenter", back_populates="company")

class CompanyTeamMember(Base):
    __tablename__ = "company_team_members"
    
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    
    role = Column(String)  # manager, operator, driver
    license_number = Column(String, nullable=True)
    license_verified = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    company = relationship("Company", back_populates="team_members")
    user = relationship("User")

class CostCenter(Base):
    __tablename__ = "cost_centers"
    
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), index=True)
    name = Column(String)
    code = Column(String)
    description = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    company = relationship("Company", back_populates="cost_centers")
