from sqlalchemy import Column, String, Integer, Boolean, DateTime, Enum, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
import enum

Base = declarative_base()

class UserRole(str, enum.Enum):
    SUPER_ADMIN = "super_admin"
    OWNER = "owner"  # Propietario
    CUSTOMER = "customer"  # Cliente particular B2C
    COMPANY = "company"  # Empresa B2B
    DRIVER = "driver"  # Conductor corporativo

class AdminLevel(str, enum.Enum):
    SUPER_ADMIN = "super_admin"  # Control total del sistema
    MODERATOR = "moderator"  # Validación de documentos
    ANALYST = "analyst"  # Solo lectura

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    phone = Column(String)
    role = Column(Enum(UserRole), default=UserRole.CUSTOMER)
    
    # Admin properties
    is_admin = Column(Boolean, default=False)
    admin_level = Column(Enum(AdminLevel), nullable=True)
    admin_permissions = Column(String, nullable=True)  # JSON serialized
    
    # KYC - Validación de Identidad
    dni = Column(String, unique=True, nullable=True)
    dni_verified = Column(Boolean, default=False)
    facial_verification = Column(Boolean, default=False)
    
    # Google/Apple OAuth
    google_id = Column(String, nullable=True)
    apple_id = Column(String, nullable=True)
    
    # Estado
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    last_login = Column(DateTime, nullable=True)
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relaciones
    owner_profile = relationship("OwnerProfile", back_populates="user", uselist=False)
    company_profile = relationship("CompanyProfile", back_populates="user", uselist=False)
    rentals = relationship("Rental", back_populates="user")
    admin_logs = relationship("AdminLog", back_populates="user")

class AdminLog(Base):
    __tablename__ = "admin_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    admin_id = Column(Integer, ForeignKey("users.id"), index=True)
    action = Column(String)  # approve_company, reject_company, set_credit_line, etc
    entity_type = Column(String)  # company, rental, vehicle, user
    entity_id = Column(Integer)
    details = Column(String)  # JSON con detalles de la acción
    ip_address = Column(String, nullable=True)
    user_agent = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    user = relationship("User", back_populates="admin_logs")
