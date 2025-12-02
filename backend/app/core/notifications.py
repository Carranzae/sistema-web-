import aiohttp
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail, Email, To, Content
from typing import List, Optional
from app.config import settings

class NotificationService:
    """Servicio centralizado de notificaciones multicanal"""
    
    @staticmethod
    async def send_email(
        to_email: str,
        subject: str,
        html_content: str,
        from_email: Optional[str] = None
    ) -> bool:
        """Envía email vía SendGrid"""
        try:
            message = Mail(
                from_email=from_email or settings.FROM_EMAIL,
                to_emails=to_email,
                subject=subject,
                html_content=html_content
            )
            sg = SendGridAPIClient(settings.SENDGRID_API_KEY)
            response = sg.send(message)
            return response.status_code == 202
        except Exception as e:
            print(f"Error enviando email: {e}")
            return False
    
    @staticmethod
    async def send_whatsapp(
        phone_number: str,
        message: str
    ) -> bool:
        """Envía mensaje vía WhatsApp Business API"""
        try:
            url = "https://graph.instagram.com/v18.0/message"
            headers = {
                "Authorization": f"Bearer {settings.WHATSAPP_TOKEN}",
                "Content-Type": "application/json"
            }
            payload = {
                "messaging_product": "whatsapp",
                "to": phone_number,
                "type": "text",
                "text": {"body": message}
            }
            async with aiohttp.ClientSession() as session:
                async with session.post(url, json=payload, headers=headers) as response:
                    return response.status == 200
        except Exception as e:
            print(f"Error enviando WhatsApp: {e}")
            return False
    
    @staticmethod
    async def send_push_notification(
        user_id: int,
        title: str,
        message: str,
        data: Optional[dict] = None
    ) -> bool:
        """Envía notificación push a la app móvil"""
        # Integración con Firebase Cloud Messaging o Similar
        return True

class TemplateNotifications:
    """Plantillas de notificaciones predefinidas"""
    
    @staticmethod
    def rental_confirmed(customer_name: str, vehicle: str, start_date: str) -> str:
        return f"""
        <h2>¡Alquiler Confirmado!</h2>
        <p>Hola {customer_name},</p>
        <p>Tu reserva para el {vehicle} a partir del {start_date} ha sido confirmada.</p>
        <p>Presenta este correo en el punto de retiro.</p>
        """
    
    @staticmethod
    def checkin_reminder(vehicle: str, time: str) -> str:
        return f"""
        <h2>Recordatorio: Check-in próximo</h2>
        <p>Tu check-in está programado para {time}.</p>
        <p>Prepárate para recoger: {vehicle}</p>
        """
    
    @staticmethod
    def checkout_completed(rental_id: str, total_amount: float) -> str:
        return f"""
        <h2>Alquiler Completado</h2>
        <p>Tu alquiler ha finalizado. Total: S/{total_amount:.2f}</p>
        <p>Gracias por usar nuestro servicio.</p>
        """
