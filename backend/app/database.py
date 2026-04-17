from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL is not set. "
        "Add it to backend/.env  e.g.: "
        "DATABASE_URL=mysql+pymysql://root:@localhost:3306/crm_db"
    )

# ── Engine: pool_pre_ping checks connection health on each checkout ─────────
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,      # auto-reconnect on stale connections
    pool_recycle=1800,       # recycle connections every 30 min
    echo=False,              # set True only when debugging SQL
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """Dependency that yields a DB session and always closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()