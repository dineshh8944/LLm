from sqlalchemy import Column, Integer, String, Text, DateTime, Enum, JSON, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base
import enum

class InteractionType(str, enum.Enum):
    meeting = "Meeting"
    call = "Call"
    email = "Email"
    other = "Other"

class Sentiment(str, enum.Enum):
    positive = "Positive"
    neutral = "Neutral"
    negative = "Negative"

class HCP(Base):
    __tablename__ = "hcps"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    specialty = Column(String(255))
    institution = Column(String(255))
    email = Column(String(255))

class Interaction(Base):
    __tablename__ = "interactions"
    id = Column(Integer, primary_key=True, index=True)
    hcp_id = Column(Integer, ForeignKey("hcps.id"))
    interaction_type = Column(Enum(InteractionType))
    date = Column(DateTime, default=datetime.utcnow)
    time = Column(String(10))
    attendees = Column(JSON, default=list)  # list of names
    topics = Column(JSON, default=list)
    summary = Column(Text)
    sentiment = Column(Enum(Sentiment))
    outcomes = Column(Text)
    followup_actions = Column(Text)
    materials = Column(JSON, default=list)  # list of materials/samples
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    hcp = relationship("HCP")