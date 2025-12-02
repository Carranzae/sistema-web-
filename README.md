# 🚗 PLATAFORMA INTEGRAL DE ALQUILER VEHICULAR

> Marketplace SaaS conecta Propietarios ↔️ Clientes B2C ↔️ Empresas B2B

[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-blue?logo=python)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104%2B-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14.0%2B-000000?logo=next.js)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-316192?logo=postgresql)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)](https://www.docker.com/)
[![License MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## 📋 TABLA DE CONTENIDOS

1. [Visión General](#visión-general)
2. [Especificaciones Técnicas](#especificaciones-técnicas)
3. [Estructura del Proyecto](#estructura-del-proyecto)
4. [Actores y Funcionalidades](#actores-y-funcionalidades)
5. [Requisitos del Sistema](#requisitos-del-sistema)
6. [Instalación](#instalación)
7. [Configuración](#configuración)
8. [Uso y Documentación](#uso-y-documentación)
9. [Flujos de Negocio](#flujos-de-negocio)
10. [API Reference](#api-reference)
11. [Troubleshooting](#troubleshooting)

---

## 🎯 VISIÓN GENERAL

### Propósito
Plataforma digital que facilita el alquiler de vehículos en Perú, conectando:
- **Propietarios** (Supply): Personas naturales o jurídicas dueñas de vehículos
- **Clientes B2C** (Demand): Personas que alquilan esporádicamente
- **Empresas B2B** (Demand): Organizaciones que rentan flotas de vehículos

### Problemas que Resuelve
✅ Automatiza proceso de alquiler vehicular  
✅ Valida legalidad (RENIEC, SUNAT, MTC, Perú)  
✅ Protege a propietarios con check-in/check-out digital  
✅ Permite monitoreo GPS en tiempo real  
✅ Gestiona líneas de crédito para empresas  
✅ Facturación electrónica automática  

### Modelos de Negocio
- **Comisión por Transacción**: 15% por cada alquiler
- **Línea de Crédito**: Interés por crédito empresarial
- **Premium Features**: Upgrades para propietarios

---

## 🛠️ ESPECIFICACIONES TÉCNICAS

### Stack Seleccionado

| Componente | Tecnología | Versión | Razón |
|-----------|-----------|---------|-------|
| **Backend** | FastAPI | 0.104+ | Rápido, async, validación automática |
| **Frontend Web** | Next.js | 14.0+ | SSR, SEO, performance |
| **DB Relacional** | PostgreSQL | 15 | Transacciones, JSONB, confiabilidad |
| **DB NoSQL** | MongoDB | 6.0 | Logs, GPS, chat sin estructura |
| **Cache** | Redis | 7.0 | Sesiones, rate limiting, cache |
| **Autenticación** | JWT | - | Stateless, escalable |
| **Almacenamiento** | AWS S3 | - | Fotos, documentos, escalable |
| **Contenedores** | Docker | - | Reproducibilidad, portabilidad |
| **Orquestación** | Docker Compose | - | Local development, testing |

### Integraciones Externas (Perú)

| Servicio | API | Propósito |
|----------|-----|----------|
| RENIEC | API REST | Validación DNI |
| SUNAT | API REST | Validación RUC |
| MTC | API REST | Validación Licencia |
| Stripe | Webhooks | Pagos con tarjeta |
| MercadoPago | API REST | Pagos locales |
| AWS Rekognition | Face API | Biometría facial |
| Mapbox/Google Maps | SDK | Geolocalización |
| SendGrid/AWS SES | Email | Notificaciones |
| Twilio/WhatsApp | Business API | Confirmaciones urgentes |

---

## 📁 ESTRUCTURA DEL PROYECTO

```bash
sistema-vehicular/
├── backend/                # Código fuente del backend
│   ├── app/                # Aplicación FastAPI
│   ├── alembic/            # Migraciones de base de datos
│   ├── tests/              # Pruebas automatizadas
│   └── Dockerfile           # Imagen de Docker para el backend
│
├── frontend/               # Código fuente del frontend
│   ├── public/             # Archivos estáticos
│   ├── src/                # Código fuente de React
│   ├── tests/              # Pruebas automatizadas
│   └── Dockerfile           # Imagen de Docker para el frontend
│
├── docs/                   # Documentación adicional
│   ├── API_REFERENCE.md    # Referencia de la API
│   └── ARQUITECTURA.md     # Documentación de arquitectura
│
├── .gitignore               # Ignorar archivos en Git
├── docker-compose.yml       # Orquestación de contenedores
├── LICENSE                  # Licencia del proyecto
└── README.md                # Este archivo
```

---

## 👥 ACTORES Y FUNCIONALIDADES

### 1. Propietarios
- **Registro y Onboarding**: Proceso simplificado para registrar vehículos.
- **Gestión de Vehículos**: Agregar, editar, eliminar vehículos.
- **Documentación**: Subir y validar documentos (SOAT, Tarjeta de Propiedad).
- **Pricing Dinámico**: Establecer precios por hora/día con multiplicadores.
- **Calendario de Disponibilidad**: Definir horarios y fechas disponibles.
- **Check-in/Check-out Digital**: Proceso automatizado para inicio y fin de alquiler.
- **Seguimiento de Ganancias**: Reportes de ingresos por alquileres.
- **Soporte**: Asistencia a propietarios con problemas o dudas.

### 2. Clientes B2C
- **Búsqueda y Filtro**: Encontrar vehículos según ubicación, fecha y tipo.
- **Validación de Identidad**: Proceso KYC con biometría facial.
- **Reserva y Pago**: Reservar vehículos y realizar pagos seguros.
- **Historial de Alquileres**: Ver alquileres pasados y futuros.
- **Calificaciones y Reseñas**: Evaluar vehículos y propietarios.
- **Soporte**: Asistencia a clientes con problemas o dudas.

### 3. Empresas B2B
- **Onboarding Corporativo**: Registro de empresas y validación de RUC.
- **Gestión de Flotas**: Administrar vehículos y conductores de la empresa.
- **Búsqueda Avanzada**: Encontrar vehículos según necesidades específicas.
- **Líneas de Crédito**: Solicitar y gestionar líneas de crédito corporativo.
- **Reportes Empresariales**: Análisis de gastos, uso de flota y eficiencia.
- **Soporte**: Asistencia a empresas con problemas o dudas.

### 4. Administrador
- **Gestión de Usuarios**: Validar y gestionar cuentas de propietarios y clientes.
- **Gestión Financiera**: Monitorear ingresos, egresos y comisiones.
- **Dashboard Analytics**: Visualizar métricas clave de la plataforma.
- **GPS Tracking**: Monitorear vehículos en tiempo real.
- **Gestión de Siniestros**: Registrar y gestionar accidentes o problemas.
- **Auditoría**: Revisar y auditar actividades en la plataforma.
- **Configuraciones del Sistema**: Ajustar parámetros y settings generales.

---

### 5️⃣ **CONDUCTOR CORPORATIVO** (Sub-rol Empresa)

**Funcionalidades:**
- 🔐 Acceso con QR asignado
- 📸 Check-in/Check-out
- 📍 GPS en tiempo real
- 📝 Reporte de daños
- 👤 Solo operario (sin acceso financiero)

---

## 📦 REQUISITOS DEL SISTEMA

### Mínimos Recomendados

| Recurso | Mínimo | Recomendado |
|---------|--------|------------|
| **CPU** | 2 cores | 4 cores |
| **RAM** | 4 GB | 8 GB |
| **Disco** | 20 GB | 50 GB |
| **Conexión** | 10 Mbps | 50 Mbps |

### Software Requerido

- ✅ **Docker** 20.10+
- ✅ **Docker Compose** 1.29+
- ✅ **Git** 2.30+
- ✅ **Node.js** 18+ (si instalas manual)
- ✅ **Python** 3.11+ (si instalas manual)

### Cuentas/Servicios Externos

| Servicio | Para Qué | Enlace |
|----------|----------|--------|
| AWS | S3 (almacenamiento) | https://aws.amazon.com |
| Stripe | Pagos con tarjeta | https://stripe.com |
| MercadoPago | Pagos locales | https://mercadopago.com |
| Mapbox | Mapas | https://mapbox.com |
| SendGrid | Email masivo | https://sendgrid.com |
| Twilio | WhatsApp API | https://twilio.com |

---

## 🚀 INSTALACIÓN

### OPCIÓN 1: Docker Compose (RECOMENDADO)

#### Paso 1: Clonar Repositorio
```bash
git clone https://github.com/tu-usuario/sistema-vehicular.git
cd sistema-vehicular
```

#### Paso 2: Configurar Variables de Entorno
Copiar el archivo `.env.example` a `.env` y ajustar las configuraciones necesarias:
```bash
cp .env.example .env
```

#### Paso 3: Iniciar Servicios con Docker
```bash
docker-compose up -d
```

#### Paso 4: Acceder a la Aplicación
- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend API: [http://localhost:8000](http://localhost:8000)
- Documentación API: [http://localhost:8000/docs](http://localhost:8000/docs)

#### Paso 5: Configuración Adicional
- Crear y migrar base de datos PostgreSQL:
```bash
# Acceder al contenedor de backend
docker exec -it sistema-vehicular_backend_1 /bin/bash

# Dentro del contenedor
alembic upgrade head
```
- Cargar datos iniciales (opcional):
```bash
# Dentro del contenedor de backend
python -m app.scripts.load_initial_data
```

---

## ⚙️ CONFIGURACIÓN

### Variables de Entorno Comunes

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `DATABASE_URL` | URL de conexión a la base de datos PostgreSQL | `postgresql://user:password@db:5432/vehicular` |
| `MONGODB_URL` | URL de conexión a la base de datos MongoDB | `mongodb://user:password@mongo:27017/vehicular` |
| `REDIS_URL` | URL de conexión a Redis | `redis://redis:6379/0` |
| `AWS_ACCESS_KEY_ID` | Clave de acceso a AWS | `AKIAIOSFODNN7EXAMPLE` |
| `AWS_SECRET_ACCESS_KEY` | Clave secreta de acceso a AWS | `wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY` |
| `JWT_SECRET_KEY` | Clave secreta para firmar tokens JWT | `supersecretkey` |

### Configuración de Servicios Externos

- **Stripe**: Configurar webhook para eventos de pago.
- **MercadoPago**: Configurar credenciales y preferencias de pago.
- **AWS Rekognition**: Configurar colección de rostros para biometría facial.
- **Mapbox/Google Maps**: Configurar clave API y restricciones de uso.
- **SendGrid/AWS SES**: Configurar plantilla y dominio verificado para envío de emails.
- **Twilio/WhatsApp**: Configurar número de teléfono y plantilla de mensaje.

---

## 📚 USO Y DOCUMENTACIÓN

### 1. Acceso a la Aplicación
- Usuarios pueden acceder a la aplicación a través de [http://localhost:3000](http://localhost:3000).
- La documentación de la API está disponible en [http://localhost:8000/docs](http://localhost:8000/docs).

### 2. Registro de Usuarios
- Los propietarios deben registrarse proporcionando su DNI, correo electrónico y contraseña.
- Los clientes B2C deben completar el proceso KYC, incluyendo verificación de rostro.
- Las empresas B2B deben registrar su RUC y completar el onboarding corporativo.

### 3. Gestión de Vehículos (Propietarios)
- Los propietarios pueden agregar vehículos proporcionando detalles como marca, modelo, año, precio por día, y fotos.
- Es obligatorio subir el SOAT y la Tarjeta de Propiedad para validar la legalidad del vehículo.
- Los propietarios pueden definir horarios y fechas de disponibilidad utilizando el calendario integrado.

### 4. Búsqueda y Reserva de Vehículos (Clientes)
- Los clientes pueden buscar vehículos según su ubicación, fecha y tipo de vehículo.
- Se pueden aplicar filtros adicionales como precio, calificación y características del vehículo.
- Una vez encontrado el vehículo deseado, el cliente puede proceder a la reserva y pago a través de la plataforma.
# 1. Instalar dependencias
cd frontend
npm install

# 2. Crear archivo .env.local (si no existe)
cp .env.example .env.local

# 3. Iniciar desarrollo
npm run dev

# Frontend disponible en http://localhost:3000
### 5. Procesamiento de Pagos
- La plataforma soporta pagos con tarjeta de crédito/débito a través de Stripe y MercadoPago.
- Los pagos se procesan de manera segura y se generan facturas electrónicas automáticamente.

### 6. Soporte y Ayuda
- Los usuarios pueden contactar al soporte a través del chat en vivo disponible en la aplicación.
- También se puede enviar un correo electrónico a soporte@sistema-vehicular.com para consultas no urgentes.

---

## 📈 FLUJOS DE NEGOCIO

### 1. Proceso de Alquiler (Resumen)
1. El propietario publica su vehículo en la plataforma.
2. El cliente busca y encuentra el vehículo deseado.
3. El cliente realiza la reserva y el pago a través de la plataforma.
4. Se lleva a cabo el check-in digital, donde se verifica la identidad del cliente y se documenta el estado del vehículo.
5. El cliente utiliza el vehículo durante el período reservado.
6. Al finalizar, se realiza el check-out digital, donde se verifica el estado del vehículo y se calcula el costo final.
7. El propietario recibe el pago correspondiente, descontando la comisión de la plataforma.

### 2. Proceso de Registro de Propietario
1. El propietario accede a la aplicación y selecciona "Registrarse".
2. Completa el formulario con sus datos personales y del vehículo.
3. Sube los documentos requeridos (DNI, SOAT, Tarjeta de Propiedad).
4. La plataforma valida la información y documentos proporcionados.
5. Una vez aprobado, el propietario puede acceder a su panel y gestionar su vehículo.

### 3. Proceso de Reserva de Vehículo
1. El cliente accede a la aplicación y realiza una búsqueda de vehículos disponibles.
2. Aplica filtros según sus preferencias (precio, tipo de vehículo, calificación).
3. Selecciona el vehículo deseado y revisa los detalles y condiciones.
4. Procede a realizar la reserva, ingresando sus datos de pago.
5. Recibe una confirmación de reserva y detalles para el check-in.

### 4. Proceso de Entrega de Vehículo
1. Propietario abre App
   ↓
2. Selecciona "Iniciar Entrega" → alquiler confirmado
   ↓
3. Captura FOTOS: (4 lados, odómetro, gasolina)
   ↓
4. Registra: odómetro, nivel combustible
   ↓
5. Marca DAÑOS PRE-EXISTENTES en mapa interactivo
   ↓
6. GEOLOCALIZA (latitude/longitude)
   ↓
7. Conductor FIRMA DIGITALMENTE
   ↓
8. Sistema activa alquiler (status: ACTIVE)
   ↓
9. Notificación al Admin

---

## 📑 API REFERENCE

### Autenticación
- **Registro**: `POST /api/auth/register`
- **Login**: `POST /api/auth/login`
- **Logout**: `POST /api/auth/logout`

### Usuarios
- **Obtener perfil**: `GET /api/users/me`
- **Actualizar perfil**: `PUT /api/users/me`
- **Cambiar contraseña**: `PUT /api/users/me/password`

### Vehículos
- **Publicar vehículo**: `POST /api/vehicles`
- **Actualizar vehículo**: `PUT /api/vehicles/{id}`
- **Eliminar vehículo**: `DELETE /api/vehicles/{id}`
- **Buscar vehículos**: `GET /api/vehicles`

### Reservas
- **Crear reserva**: `POST /api/reservations`
- **Actualizar reserva**: `PUT /api/reservations/{id}`
- **Cancelar reserva**: `DELETE /api/reservations/{id}`
- **Obtener reservas**: `GET /api/reservations`

### Pagos
- **Iniciar pago**: `POST /api/payments`
- **Webhook Stripe**: `POST /api/payments/stripe/webhook`
- **Webhook MercadoPago**: `POST /api/payments/mercadopago/webhook`

---

## 🐛 TROUBLESHOOTING

### Problemas Comunes

- **Error al iniciar los contenedores con Docker**:
  - Asegúrate de tener Docker y Docker Compose instalados y en ejecución.
  - Verifica que no haya otros servicios utilizando los mismos puertos (3000, 8000, 5432, 27017, 6379).
  - Revisa los logs de los contenedores para más detalles: `docker-compose logs`.

- **Problemas de conexión a la base de datos**:
  - Verifica que las variables de entorno `DATABASE_URL` y `MONGODB_URL` estén correctamente configuradas en el archivo `.env`.
  - Asegúrate de que los servicios de base de datos estén en ejecución y accesibles.

- **Errores de permisos en Linux**:
  - Si experimentas problemas de permisos, especialmente con Docker, asegúrate de que tu usuario esté en el grupo `docker`.
  - Puedes agregar tu usuario al grupo ejecutando: `sudo usermod -aG docker $USER` y luego cierra sesión y vuelve a iniciar sesión.

- **Problemas con la validación de documentos**:
  - Asegúrate de que los documentos subidos cumplan con los requisitos de tamaño y formato.
  - Verifica la configuración de las integraciones externas (RENIEC, SUNAT, MTC) para la validación de documentos.

- **Errores en la generación de reportes**:
  - Asegúrate de que haya datos suficientes en la base de datos para generar los reportes.
  - Verifica los permisos de acceso a los datos para el usuario que está ejecutando la consulta.

---

## 🔑 CREDENCIALES DE PRUEBA

| Rol | Usuario | Contraseña |
|-----|---------|------------|
| Propietario | propietario@test.com | password123 |
| Cliente B2C | cliente@test.com | password123 |
| Empresa B2B | empresa@test.com | password123 |
| Administrador | admin@test.com | password123 |

> **Nota**: Estas credenciales son solo para fines de prueba. Se recomienda cambiar las contraseñas después de la primera sesión.

---

## 📞 CONTACTO

Para consultas o soporte técnico, por favor contacta a:

- **Email**: soporte@sistema-vehicular.com
- **Teléfono**: +51 987 654 321
- **Horario de Atención**: Lunes a Viernes, 9:00 AM - 6:00 PM (GMT-5)

---

## 🚀 DESPLIEGUE EN PRODUCCIÓN

Para desplegar la aplicación en un entorno de producción, sigue estos pasos:

1. **Configurar Servidor**:
   - Asegúrate de tener un servidor con Ubuntu 20.04+ y acceso root.
   - Instala Docker y Docker Compose siguiendo la [documentación oficial](https://docs.docker.com/compose/install/).

2. **Clonar Repositorio**:
   ```bash
   git clone <repo-url>
   cd sistema-vehicular
   ```

3. **Configurar Variables de Entorno**:
   - Copia el archivo `.env.example` a `.env` y ajusta las configuraciones necesarias.
   - Asegúrate de configurar las credenciales de producción para la base de datos, servicios externos y JWT.

4. **Iniciar Servicios**:
   ```bash
   docker-compose up -d
   ```

5. **Configurar Dominio y SSL** (opcional pero recomendado):
   - Configura un dominio apuntando a la dirección IP de tu servidor.
   - Obtén un certificado SSL gratuito usando [Certbot](https://certbot.eff.org/).

6. **Monitoreo y Mantenimiento**:
   - Monitorea los logs de la aplicación y contenedores regularmente.
   - Realiza copias de seguridad periódicas de la base de datos y archivos importantes.

---

## 📜 LICENCIA

Este proyecto está licenciado bajo la Licencia MIT. Consulta el archivo [LICENSE](LICENSE) para más detalles.

---

## 🎉 AGRADECIMIENTOS

- Agradecimientos especiales a los contribuidores y testers que ayudaron a dar forma a esta plataforma.
- A nuestras familias y amigos por su apoyo incondicional durante el desarrollo de este proyecto.

---

Fin del documento.