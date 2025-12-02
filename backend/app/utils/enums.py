from enum import Enum

class TripPurpose(str, Enum):
    TOURISM = "turismo"
    LIGHT_WORK = "trabajo_ligero"
    MOVING = "mudanza"
    MINING = "mineria"

class GeographicRestriction(str, Enum):
    LIMA_ONLY = "lima"
    COAST_ONLY = "costa"
    NATIONAL = "nacional"

class PaymentMethod(str, Enum):
    CREDIT_CARD = "tarjeta_credito"
    DEBIT_CARD = "tarjeta_debito"
    BANK_TRANSFER = "transferencia"
    CREDIT_LINE = "linea_credito"
    MERCADOPAGO = "mercadopago"

class IncidentType(str, Enum):
    ACCIDENT = "accidente"
    DAMAGE = "daño"
    FINE = "multa"
    OTHER = "otro"
