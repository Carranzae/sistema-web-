from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Enum, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
import enum

Base = declarative_base()

class RentalStatus(str, enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    IN_CHECKIN = "in_checkin"
    ACTIVE = "active"
    IN_CHECKOUT = "in_checkout"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    DISPUTED = "disputed"

class RentalType(str, enum.Enum):
    B2C = "b2c"
    B2B = "b2b"

class Rental(Base):
    __tablename__ = "rentals"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"))
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=True)
    
    # Detalles
    rental_type = Column(Enum(RentalType))
    status = Column(Enum(RentalStatus), default=RentalStatus.PENDING)
    
    # Fechas
    start_date = Column(DateTime, index=True)
    end_date = Column(DateTime, index=True)
    actual_start = Column(DateTime, nullable=True)
    actual_end = Column(DateTime, nullable=True)
    
    # Conductor
    driver_name = Column(String)
    driver_dni = Column(String)
    driver_license = Column(String)
    
    # Propósito de Viaje (B2C)
    trip_purpose = Column(String, nullable=True)  # "turismo", "trabajo_ligero", "mudanza"
    
    # Proyecto (B2B)
    cost_center = Column(String, nullable=True)  # "Proyecto Mina Yanacocha"
    
    # Precios
    daily_rate = Column(Float)
    total_days = Column(Integer)
    subtotal = Column(Float)
    insurance = Column(Float, default=0)
    discount = Column(Float, default=0)
    tax = Column(Float)
    total_amount = Column(Float)
    
    # Depósito en Garantía (Hold)
    deposit_amount = Column(Float, default=0)
    deposit_held = Column(Boolean, default=False)
    deposit_released = Column(Boolean, default=False)
    
    # Check-In
    checkin_photos = Column(JSON)  # URLs de fotos
    checkin_odometer = Column(Integer, nullable=True)
    checkin_fuel_level = Column(Float, nullable=True)
    checkin_damage_report = Column(JSON)  # Mapa de daños
    checkin_signature = Column(String, nullable=True)  # URL de firma
    checkin_completed = Column(Boolean, default=False)
    checkin_at = Column(DateTime, nullable=True)
    
    # Check-Out
    checkout_photos = Column(JSON, nullable=True)
    checkout_odometer = Column(Integer, nullable=True)
    checkout_fuel_level = Column(Float, nullable=True)
    checkout_damage_report = Column(JSON, nullable=True)
    checkout_completed = Column(Boolean, default=False)
    checkout_at = Column(DateTime, nullable=True)
    
    # Pagos
    payment_method = Column(String)  # "tarjeta", "transferencia", "linea_credito"
    payment_status = Column(String, default="pending")
    payment_date = Column(DateTime, nullable=True)
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relaciones
    user = relationship("User", back_populates="rentals")
    vehicle = relationship("Vehicle", back_populates="rentals")
    company = relationship("Company", back_populates="rentals")
    gps_logs = relationship("GPSLog", back_populates="rental")
    incidents = relationship("Incident", back_populates="rental")

class GPSLog(Base):
    __tablename__ = "gps_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    rental_id = Column(Integer, ForeignKey("rentals.id"))
    latitude = Column(Float)
    longitude = Column(Float)
    speed = Column(Float, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    
    rental = relationship("Rental", back_populates="gps_logs")

class Incident(Base):
    __tablename__ = "incidents"
    
    id = Column(Integer, primary_key=True, index=True)
    rental_id = Column(Integer, ForeignKey("rentals.id"))
    incident_type = Column(String)  # "choque", "multa", "accidente"
    description = Column(String)
    photos = Column(JSON)
    reported_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="pending")  # pending, resolved, disputed
    
    rental = relationship("Rental", back_populates="incidents")
