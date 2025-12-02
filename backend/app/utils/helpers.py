from datetime import datetime, timedelta
from typing import Optional
import secrets
import string

def generate_qr_code(rental_id: int, driver_id: int) -> str:
    """Genera un código QR para check-in de conductor"""
    # TODO: Integración con librería qrcode
    data = f"RENTAL_{rental_id}_DRIVER_{driver_id}"
    return f"https://vehicular.pe/qr/{data}"

def calculate_rental_price(
    base_price: float,
    days: int,
    multiplier: float = 1.0,
    insurance_per_day: float = 50.0
) -> dict:
    """Calcula el precio total del alquiler"""
    subtotal = base_price * days * multiplier
    insurance = insurance_per_day * days
    tax = (subtotal + insurance) * 0.18  # IGV 18%
    total = subtotal + insurance + tax
    
    return {
        "subtotal": round(subtotal, 2),
        "insurance": round(insurance, 2),
        "tax": round(tax, 2),
        "total": round(total, 2)
    }

def generate_invoice_number(series: str = "F001") -> str:
    """Genera número de factura según estándares SUNAT"""
    timestamp = datetime.utcnow().strftime("%Y%m%d%H%M%S")
    random_str = ''.join(secrets.choice(string.digits) for _ in range(6))
    return f"{series}-{timestamp}-{random_str}"

def format_currency(amount: float, currency: str = "PEN") -> str:
    """Formatea un monto como moneda"""
    symbols = {
        "PEN": "S/",
        "USD": "$",
        "EUR": "€"
    }
    symbol = symbols.get(currency, currency)
    return f"{symbol} {amount:,.2f}"

def get_days_until_expiry(expiry_date: datetime) -> int:
    """Calcula días restantes hasta fecha de vencimiento"""
    today = datetime.utcnow().date()
    expiry = expiry_date.date() if isinstance(expiry_date, datetime) else expiry_date
    delta = expiry - today
    return delta.days

def is_document_expiring_soon(expiry_date: datetime, days_threshold: int = 30) -> bool:
    """Verifica si un documento está próximo a vencer"""
    return get_days_until_expiry(expiry_date) <= days_threshold
