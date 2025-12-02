from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api.v1 import auth, owner, customer, company, admin
from app.api.v1.admin import (
    owners, vehicles, payments, invoices, identity_validation,
    users, incidents, guarantees, commissions, analytics, settings, audit
)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    debug=settings.DEBUG
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rutas
app.include_router(auth.router, prefix="/api/v1")
app.include_router(owner.router, prefix="/api/v1")
app.include_router(customer.router, prefix="/api/v1")
app.include_router(company.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")

# Rutas Admin Modules
app.include_router(owners.router, prefix="/api/v1")
app.include_router(vehicles.router, prefix="/api/v1")
app.include_router(payments.router, prefix="/api/v1")
app.include_router(invoices.router, prefix="/api/v1")
app.include_router(identity_validation.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")
app.include_router(incidents.router, prefix="/api/v1")
app.include_router(guarantees.router, prefix="/api/v1")
app.include_router(commissions.router, prefix="/api/v1")
app.include_router(analytics.router, prefix="/api/v1")
app.include_router(settings.router, prefix="/api/v1")
app.include_router(audit.router, prefix="/api/v1")

@app.get("/")
async def root():
    return {
        "message": "Bienvenido a la Plataforma de Alquiler Vehicular",
        "version": settings.APP_VERSION
    }

@app.get("/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
