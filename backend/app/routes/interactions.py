from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import crud, schemas
from ..database import get_db
from ..models import Interaction   # ← direct import, not via database module

router = APIRouter(prefix="/interactions", tags=["interactions"])


@router.post("/", response_model=schemas.InteractionResponse, status_code=201)
def create_interaction(
    interaction: schemas.InteractionCreate,
    db: Session = Depends(get_db),
):
    return crud.create_interaction(db, interaction)


@router.get("/", response_model=List[schemas.InteractionResponse])
def read_interactions(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    return db.query(Interaction).offset(skip).limit(limit).all()


@router.get("/{interaction_id}", response_model=schemas.InteractionResponse)
def read_interaction(
    interaction_id: int,
    db: Session = Depends(get_db),
):
    db_obj = crud.get_interaction(db, interaction_id)
    if db_obj is None:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return db_obj


@router.put("/{interaction_id}", response_model=schemas.InteractionResponse)
def update_interaction(
    interaction_id: int,
    interaction: schemas.InteractionUpdate,
    db: Session = Depends(get_db),
):
    updated = crud.update_interaction(db, interaction_id, interaction)
    if updated is None:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return updated


@router.delete("/{interaction_id}", status_code=204)
def delete_interaction(
    interaction_id: int,
    db: Session = Depends(get_db),
):
    obj = crud.get_interaction(db, interaction_id)
    if obj is None:
        raise HTTPException(status_code=404, detail="Interaction not found")
    db.delete(obj)
    db.commit()