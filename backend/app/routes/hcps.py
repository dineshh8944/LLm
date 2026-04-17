from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from .. import crud, schemas, database

router = APIRouter(prefix="/hcps", tags=["hcps"])

@router.get("/", response_model=List[schemas.HCPResponse])
def search_hcps(q: str = "", db: Session = Depends(database.get_db)):
    if q:
        return crud.search_hcps(db, q)
    return db.query(database.models.HCP).limit(20).all()