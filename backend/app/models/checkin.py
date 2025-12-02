from sqlalchemy import Column, String, Integer, DateTime, Float, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class CheckIn(Base):
    __tablename__ = "check_ins"
    
    id = Column(Integer, primary_key=True, index=True)
    rental_id = Column(Integer, ForeignKey("rentals.id"), unique=True, index=True)
    
    # Fotos
    front_photo_url = Column(String)
    rear_photo_url = Column(String)
    left_photo_url = Column(String)
    right_photo_url = Column(String)
    odometer_photo_url = Column(String)
    fuel_photo_url = Column(String)
    
    # Datos
    odometer_reading = Column(Integer)  # km
    fuel_level = Column(String)  # empty, 1/4, 1/2, 3/4, full
    damage_report = Column(JSON)  # [{area: "door", description: "scratch"}]
    notes = Column(String, nullable=True)
    
    # Geolocalización y firma
    latitude = Column(Float)
    longitude = Column(Float)
    signature_url = Column(String, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    signed_by = Column(Integer, ForeignKey("users.id"))  # Usuario que firmó

class CheckOut(Base):
    __tablename__ = "check_outs"
    
    id = Column(Integer, primary_key=True, index=True)
    rental_id = Column(Integer, ForeignKey("rentals.id"), unique=True, index=True)
    
    # Fotos
    front_photo_url = Column(String)
    rear_photo_url = Column(String)
    left_photo_url = Column(String)
    right_photo_url = Column(String)
    odometer_photo_url = Column(String)
    fuel_photo_url = Column(String)
    
    # Datos
    odometer_reading = Column(Integer)  # km
    fuel_level = Column(String)
    damage_report = Column(JSON)
    notes = Column(String, nullable=True)
    
    # Cálculo de daños
    new_damages = Column(JSON)  # Daños nuevos encontrados
    damage_charges = Column(Float, default=0.0)
    
    # Geolocalización
    latitude = Column(Float)
    longitude = Column(Float)
    signature_url = Column(String, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    signed_by = Column(Integer, ForeignKey("users.id"))
