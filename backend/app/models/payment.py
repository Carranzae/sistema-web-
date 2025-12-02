from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Enum, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
import enum

Base = declarative_base()

class PaymentMethod(str, enum.Enum):
    CREDIT_CARD = "credit_card"
    DEBIT_CARD = "debit_card"
    BANK_TRANSFER = "bank_transfer"
    CREDIT_LINE = "credit_line"
    MERCADOPAGO = "mercadopago"

class PaymentStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"

class Payment(Base):
    __tablename__ = "payments"
    
    id = Column(Integer, primary_key=True, index=True)
    rental_id = Column(Integer, ForeignKey("rentals.id"))
    
    # Detalles
    amount = Column(Float)
    method = Column(Enum(PaymentMethod))
    status = Column(Enum(PaymentStatus), default=PaymentStatus.PENDING)
    
    # Transaccional
    transaction_id = Column(String, unique=True, nullable=True)
    reference_number = Column(String, nullable=True)
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    
    rental = relationship("Rental")

class Invoice(Base):
    __tablename__ = "invoices"
    
    id = Column(Integer, primary_key=True, index=True)
    rental_id = Column(Integer, ForeignKey("rentals.id"))
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=True)
    
    # SUNAT Info
    invoice_number = Column(String, unique=True, index=True)
    invoice_type = Column(String)  # "factura", "boleta"
    series = Column(String)
    
    # Detalles
    subtotal = Column(Float)
    tax = Column(Float)
    total = Column(Float)
    
    # Estado
    status = Column(String, default="draft")  # draft, sent, paid, cancelled
    emission_date = Column(DateTime, default=datetime.utcnow)
    due_date = Column(DateTime, nullable=True)
    
    # Archivo
    pdf_url = Column(String, nullable=True)
    
    company = relationship("Company", back_populates="invoices")
