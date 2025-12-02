import requests
from typing import Dict, Optional, Tuple
from app.config import settings

class ReniecValidator:
    """Validación de DNI con API de RENIEC (Perú)"""
    
    @staticmethod
    async def validate_dni(dni: str) -> Dict[str, any]:
        """Valida un DNI peruano"""
        try:
            response = requests.get(
                f"{settings.RENIEC_API_URL}/v1/dni/{dni}",
                headers={"Authorization": f"Bearer {settings.RENIEC_API_KEY}"}
            )
            if response.status_code == 200:
                data = response.json()
                return {
                    "valid": True,
                    "names": data.get("nombres"),
                    "surnames": data.get("apellidos"),
                    "number": dni
                }
            return {"valid": False, "error": "DNI no encontrado"}
        except Exception as e:
            return {"valid": False, "error": str(e)}

class SunatValidator:
    """Validación de RUC con API SUNAT (Perú)"""
    
    @staticmethod
    async def validate_ruc(ruc: str) -> Dict[str, any]:
        """Valida un RUC peruano y obtiene datos de la empresa"""
        try:
            response = requests.get(
                f"{settings.SUNAT_API_URL}/v1/ruc/{ruc}",
                headers={"Authorization": f"Bearer {settings.SUNAT_API_KEY}"}
            )
            if response.status_code == 200:
                data = response.json()
                return {
                    "valid": True,
                    "ruc": ruc,
                    "business_name": data.get("razon_social"),
                    "tax_address": data.get("domicilio_fiscal"),
                    "status": data.get("estado")
                }
            return {"valid": False, "error": "RUC no encontrado"}
        except Exception as e:
            return {"valid": False, "error": str(e)}

class MTCValidator:
    """Validación de Licencia de Conducir (MTC - Ministerio de Transportes)"""
    
    @staticmethod
    async def validate_license(
        dni: str,
        license_number: str
    ) -> Tuple[bool, str]:
        """Valida una licencia de conducir"""
        try:
            response = requests.post(
                f"{settings.MTC_API_URL}/v1/validate-license",
                json={"dni": dni, "license_number": license_number},
                headers={"Authorization": f"Bearer {settings.MTC_API_KEY}"}
            )
            if response.status_code == 200:
                data = response.json()
                return data.get("valid", False), data.get("status", "unknown")
            return False, "Error validando licencia"
        except Exception as e:
            return False, str(e)

class FacialBiometrics:
    """Validación biométrica facial (selfie vs DNI)"""
    
    @staticmethod
    async def verify_selfie(
        selfie_image_url: str,
        dni_photo_url: str
    ) -> Dict[str, any]:
        """Compara una selfie con foto del DNI"""
        # TODO: Integración con servicio de reconocimiento facial
        # (AWS Rekognition, Azure Face API, etc)
        return {
            "verified": False,
            "confidence": 0.0,
            "error": "Servicio no implementado"
        }
