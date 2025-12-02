# 🚀 Guía de Instalación - Plataforma de Alquiler Vehicular

## Requisitos Previos

- Docker y Docker Compose
- Node.js 18+
- Python 3.11+
- Git

## Instalación Rápida (Docker)

### 1️⃣ Clonar el Repositorio
\`\`\`bash
git clone https://github.com/tu-usuario/sistema-vehicular.git
cd sistema-vehicular
\`\`\`

### 2️⃣ Configurar Variables de Entorno

**Backend:**
\`\`\`bash
cp backend/.env.example backend/.env
# Editar backend/.env con tus credenciales
\`\`\`

**Frontend:**
\`\`\`bash
cp frontend/.env.example frontend/.env.local
# Editar frontend/.env.local con tus tokens
\`\`\`

### 3️⃣ Iniciar con Docker Compose
\`\`\`bash
docker-compose up -d
\`\`\`

Espera 30-60 segundos para que todos los servicios inicien.

### 4️⃣ Ejecutar Migraciones de Base de Datos
\`\`\`bash
docker-compose exec backend alembic upgrade head
\`\`\`

### 5️⃣ Crear Usuario Admin (opcional)
\`\`\`bash
docker-compose exec backend python -c "
from app.db.database import SessionLocal
from app.models.user import User
from app.core.auth import AuthService

db = SessionLocal()
admin = User(
    email='admin@vehicular.pe',
    username='admin',
    full_name='Admin User',
    phone='999999999',
    hashed_password=AuthService.hash_password('admin123'),
    is_admin=True,
    is_verified=True,
    is_active=True
)
db.add(admin)
db.commit()
print('Admin creado: admin@vehicular.pe / admin123')
"
\`\`\`

---

## Acceder a la Plataforma

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Admin Panel**: http://localhost:3000/admin

---

## Credenciales de Prueba

### Usuario Regular
- Email: `user@example.com`
- Password: `user123456`

### Propietario
- Email: `owner@example.com`
- Password: `owner123456`

### Empresa
- Email: `company@example.com`
- RUC: `20123456789`
- Password: `company123456`

### Administrador
- Email: `admin@vehicular.pe`
- Password: `admin123`

---

## Instalación Manual (sin Docker)

### Backend

\`\`\`bash
# Crear environment virtual
python -m venv venv
source venv/bin/activate  # En Windows: venv\\Scripts\\activate

# Instalar dependencias
pip install -r backend/requirements.txt

# Ejecutar migraciones
cd backend
alembic upgrade head

# Iniciar servidor
uvicorn app.main:app --reload --port 8000
\`\`\`

### Frontend

\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`

---

## Variables de Entorno Requeridas

### Backend (.env)
- `DATABASE_URL`: PostgreSQL connection string
- `MONGODB_URL`: MongoDB connection string
- `REDIS_URL`: Redis connection string
- `SECRET_KEY`: JWT secret key
- `AWS_ACCESS_KEY_ID`: AWS credentials
- `AWS_SECRET_ACCESS_KEY`: AWS credentials
- `RENIEC_API_KEY`: API key para validación de DNI
- `SUNAT_API_KEY`: API key para validación RUC
- `MTC_API_KEY`: API key para validación de licencias
- `STRIPE_API_KEY`: Stripe API key
- `MERCADOPAGO_ACCESS_TOKEN`: MercadoPago token
- `MAPBOX_ACCESS_TOKEN`: Mapbox token

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL`: URL del backend
- `NEXT_PUBLIC_MAPBOX_TOKEN`: Mapbox token
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: Google OAuth client ID
- `NEXT_PUBLIC_STRIPE_KEY`: Stripe public key

---

## Comandos Útiles

### Docker

\`\`\`bash
# Ver logs
docker-compose logs -f backend

# Ejecutar comando en container
docker-compose exec backend bash

# Detener servicios
docker-compose down

# Limpiar datos
docker-compose down -v
\`\`\`

### Base de Datos

\`\`\`bash
# Crear migración
alembic revision --autogenerate -m "nombre_migracion"

# Ver migraciones aplicadas
alembic current

# Revertir última migración
alembic downgrade -1
\`\`\`

### Testing

\`\`\`bash
# Backend
pytest backend/tests/ -v

# Frontend
npm test
\`\`\`

---

## 🐛 Solución de Problemas

### Error: "Connection refused" en PostgreSQL
\`\`\`bash
# Verificar que PostgreSQL está corriendo
docker ps | grep postgres

# Reiniciar servicio
docker-compose restart postgres
\`\`\`

### Error: "Module not found" en Python
\`\`\`bash
# Reinstalar dependencias
pip install --force-reinstall -r requirements.txt
\`\`\`

### Error: "Port already in use"
\`\`\`bash
# Cambiar puerto en docker-compose.yml
# O liberar el puerto:
# En Linux/Mac: lsof -ti:3000 | xargs kill -9
# En Windows: netstat -ano | findstr :3000
\`\`\`

---

## 📖 Documentación Adicional

- [API Reference](./docs/API_REFERENCE.md)
- [Arquitectura del Sistema](./docs/ARQUITECTURA.md)
- [Guía de Contribución](./CONTRIBUTING.md)
