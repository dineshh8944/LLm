from sqlalchemy.orm import Session
from . import models, schemas
from datetime import datetime

def get_hcp_by_name(db: Session, name: str):
    return db.query(models.HCP).filter(models.HCP.name.ilike(f"%{name}%")).first()

def get_or_create_hcp(db: Session, name: str):
    hcp = get_hcp_by_name(db, name)
    if not hcp:
        hcp = models.HCP(name=name)
        db.add(hcp)
        db.commit()
        db.refresh(hcp)
    return hcp

def create_interaction(db: Session, interaction: schemas.InteractionCreate):
    db_interaction = models.Interaction(**interaction.dict())
    db.add(db_interaction)
    db.commit()
    db.refresh(db_interaction)
    return db_interaction

def get_interaction(db: Session, interaction_id: int):
    return db.query(models.Interaction).filter(models.Interaction.id == interaction_id).first()

def update_interaction(db: Session, interaction_id: int, interaction_update: schemas.InteractionUpdate):
    db_interaction = get_interaction(db, interaction_id)
    if not db_interaction:
        return None
    for key, value in interaction_update.dict(exclude_unset=True).items():
        setattr(db_interaction, key, value)
    db_interaction.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_interaction)
    return db_interaction

def get_hcp_interactions(db: Session, hcp_id: int, skip: int = 0, limit: int = 100):
    return db.query(models.Interaction).filter(models.Interaction.hcp_id == hcp_id).offset(skip).limit(limit).all()

def search_hcps(db: Session, query: str):
    return db.query(models.HCP).filter(models.HCP.name.ilike(f"%{query}%")).all()