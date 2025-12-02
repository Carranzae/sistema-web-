from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Enum, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
import enum

Base = declarative_base()

class VehicleType(str, enum.Enum):
    SEDAN = "sedan"
    SUV = "suv"
    PICKUP = "pickup"
    VAN = "van"
    TRUCK = "truck"
    MOTORCYCLE = "motorcycle"

class VehicleStatus(str, enum.Enum):
    AVAILABLE = "available"
    IN_RENTAL = "in_rental"
    MAINTENANCE = "maintenance"
    UNAVAILABLE = "unavailable"

class Vehicle(Base):
    __tablename__ = "vehicles"
    
    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("owner_profiles.id"), index=True)
    
    # Detalles del Vehículo
    plate = Column(String, unique=True, index=True)
    vin = Column(String, unique=True)
    brand = Column(String)
    model = Column(String)
    year = Column(Integer)
    vehicle_type = Column(Enum(VehicleType))
    color = Column(String)
    kilometers = Column(Integer, default=0)
    fuel_type = Column(String)  # Gasolina, Diesel, Gas, Eléctrico
    
    # Documentos
    soat = Column(String)  # Ruta a documento
    soat_expiry = Column(DateTime)
    title_card = Column(String)
    tech_review = Column(String)
    tech_review_expiry = Column(DateTime)
    
    # Tarificación Dinámica
    base_price = Column(Float)  # Precio base por día
    tourism_multiplier = Column(Float, default=1.0)
    mining_multiplier = Column(Float, default=1.0)  # Obras/Minería
    delivery_multiplier = Column(Float, default=1.0)
    
    # Reglas de Uso (Booleans)
    apt_tourism = Column(Boolean, default=True)
    apt_mining = Column(Boolean, default=False)
    apt_delivery = Column(Boolean, default=False)
    
    # Restricción Geográfica
    geographic_restriction = Column(String)  # "lima", "costa", "nacional"
    
    # Estado
    status = Column(Enum(VehicleStatus), default=VehicleStatus.AVAILABLE)
    active = Column(Boolean, default=True)
    
    # GPS & Telemetría
    last_latitude = Column(Float, nullable=True)
    last_longitude = Column(Float, nullable=True)
    last_gps_update = Column(DateTime, nullable=True)
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relaciones
    owner = relationship("OwnerProfile", back_populates="vehicles")
    rentals = relationship("Rental", back_populates="vehicle")
    availability_blocks = relationship("AvailabilityBlock", back_populates="vehicle")

class AvailabilityBlock(Base):
    __tablename__ = "availability_blocks"
    
    id = Column(Integer, primary_key=True, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"))
    start_date = Column(DateTime)
    end_date = Column(DateTime)
    reason = Column(String)  # "mantenimiento", "uso personal", etc.
    
    vehicle = relationship("Vehicle", back_populates="availability_blocks")
