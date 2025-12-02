from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import get_db
from app.models.company import Company, CompanyTeamMember
from app.models.user import User, UserRole
from app.core.auth import get_current_user, require_role

router = APIRouter(prefix="/company/team", tags=["company-team"])

@router.post("/invite-member")
async def invite_team_member(
    email: str,
    role: str,  # manager, operator, driver
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Invita un nuevo miembro del equipo a la empresa"""
    
    company = db.query(Company).filter(Company.user_id == current_user.id).first()
    
    if not company:
        raise HTTPException(status_code=404, detail="Empresa no encontrada")
    
    # TODO: Implementar sistema de invitaciones
    # Por ahora simulamos que existe el usuario
    
    return {
        "message": "Invitación enviada",
        "email": email,
        "role": role
    }

@router.get("/members")
async def get_team_members(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Obtiene los miembros del equipo de la empresa"""
    
    company = db.query(Company).filter(Company.user_id == current_user.id).first()
    
    if not company:
        raise HTTPException(status_code=404, detail="Empresa no encontrada")
    
    members = db.query(CompanyTeamMember).filter(
        CompanyTeamMember.company_id == company.id,
        CompanyTeamMember.is_active == True
    ).all()
    
    return {
        "company_id": company.id,
        "total_members": len(members),
        "members": [
            {
                "id": m.id,
                "name": m.user.full_name,
                "email": m.user.email,
                "role": m.role,
                "license_verified": m.license_verified,
                "created_at": m.created_at
            }
            for m in members
        ]
    }

@router.post("/member/{member_id}/deactivate")
async def deactivate_member(
    member_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Desactiva un miembro del equipo"""
    
    company = db.query(Company).filter(Company.user_id == current_user.id).first()
    
    if not company:
        raise HTTPException(status_code=404, detail="Empresa no encontrada")
    
    member = db.query(CompanyTeamMember).filter(
        CompanyTeamMember.id == member_id,
        CompanyTeamMember.company_id == company.id
    ).first()
    
    if not member:
        raise HTTPException(status_code=404, detail="Miembro no encontrado")
    
    member.is_active = False
    db.commit()
    
    return {"message": "Miembro desactivado"}
