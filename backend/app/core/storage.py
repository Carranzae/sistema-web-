import boto3
import io
from typing import Optional
from PIL import Image
from app.config import settings

class S3StorageService:
    """Gestión de almacenamiento en AWS S3"""
    
    def __init__(self):
        self.s3_client = boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        )
        self.bucket_name = settings.AWS_S3_BUCKET
    
    async def upload_file(
        self,
        file_path: str,
        file_content: bytes,
        content_type: str = "application/octet-stream"
    ) -> Optional[str]:
        """Sube un archivo a S3 y retorna la URL pública"""
        try:
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=file_path,
                Body=file_content,
                ContentType=content_type,
                ACL='public-read'
            )
            return f"https://{self.bucket_name}.s3.{settings.AWS_REGION}.amazonaws.com/{file_path}"
        except Exception as e:
            print(f"Error uploading to S3: {e}")
            return None
    
    async def upload_image(
        self,
        folder: str,
        filename: str,
        image_bytes: bytes,
        max_width: int = 1920
    ) -> Optional[str]:
        """Sube y redimensiona una imagen"""
        try:
            # Redimensionar imagen
            image = Image.open(io.BytesIO(image_bytes))
            if image.width > max_width:
                ratio = max_width / image.width
                new_height = int(image.height * ratio)
                image = image.resize((max_width, new_height), Image.Resampling.LANCZOS)
            
            # Convertir a bytes
            img_byte_arr = io.BytesIO()
            image.save(img_byte_arr, format='JPEG', quality=85)
            img_byte_arr.seek(0)
            
            # Subir a S3
            file_path = f"{folder}/{filename}"
            return await self.upload_file(file_path, img_byte_arr.getvalue(), "image/jpeg")
        except Exception as e:
            print(f"Error uploading image: {e}")
            return None
    
    async def delete_file(self, file_path: str) -> bool:
        """Elimina un archivo de S3"""
        try:
            self.s3_client.delete_object(
                Bucket=self.bucket_name,
                Key=file_path
            )
            return True
        except Exception as e:
            print(f"Error deleting file: {e}")
            return False
