import stripe
from typing import Optional, Dict, Any
from app.config import settings

stripe.api_key = settings.STRIPE_API_KEY

class PaymentService:
    """Servicio de procesamiento de pagos híbrido (B2C/B2B)"""
    
    @staticmethod
    def create_payment_intent(
        amount: float,
        currency: str = "pen",
        customer_id: Optional[str] = None,
        description: str = "Alquiler de vehículo"
    ) -> Dict[str, Any]:
        """Crea una intención de pago en Stripe"""
        try:
            intent = stripe.PaymentIntent.create(
                amount=int(amount * 100),  # Convertir a céntimos
                currency=currency,
                customer=customer_id,
                description=description,
                metadata={
                    "tipo": "rental"
                }
            )
            return {
                "success": True,
                "client_secret": intent.client_secret,
                "intent_id": intent.id
            }
        except stripe.error.StripeError as e:
            return {"success": False, "error": str(e)}
    
    @staticmethod
    def process_hold_deposit(
        amount: float,
        payment_method_id: str,
        description: str = "Hold de garantía"
    ) -> Dict[str, Any]:
        """Coloca un hold (retención) en la tarjeta del cliente"""
        try:
            payment_intent = stripe.PaymentIntent.create(
                amount=int(amount * 100),
                currency="pen",
                payment_method=payment_method_id,
                confirm=True,
                capture_method="manual",  # No captura automáticamente
                description=description
            )
            return {
                "success": True,
                "intent_id": payment_intent.id,
                "amount": amount
            }
        except stripe.error.StripeError as e:
            return {"success": False, "error": str(e)}
    
    @staticmethod
    def release_hold(payment_intent_id: str) -> Dict[str, Any]:
        """Libera un hold previamente colocado"""
        try:
            # Capturar el monto
            captured = stripe.PaymentIntent.confirm(
                payment_intent_id
            )
            return {"success": True, "intent_id": captured.id}
        except stripe.error.StripeError as e:
            return {"success": False, "error": str(e)}
    
    @staticmethod
    def refund_payment(payment_intent_id: str, amount: Optional[float] = None):
        """Reembolsa un pago total o parcialmente"""
        try:
            refund = stripe.Refund.create(
                payment_intent=payment_intent_id,
                amount=int(amount * 100) if amount else None
            )
            return {"success": True, "refund_id": refund.id}
        except stripe.error.StripeError as e:
            return {"success": False, "error": str(e)}

class CreditLineService:
    """Gestión de líneas de crédito corporativo"""
    
    @staticmethod
    def create_credit_line(company_id: int, limit: float) -> Dict[str, Any]:
        """Crea una línea de crédito para una empresa"""
        # Lógica: registrar en BD
        return {
            "company_id": company_id,
            "credit_limit": limit,
            "credit_available": limit
        }
    
    @staticmethod
    def charge_to_credit_line(
        company_id: int,
        amount: float,
        rental_id: int
    ) -> Dict[str, Any]:
        """Realiza un cargo a la línea de crédito"""
        # Lógica: descontar del saldo disponible
        return {
            "success": True,
            "amount_charged": amount,
            "rental_id": rental_id
        }
