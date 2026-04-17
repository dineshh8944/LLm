from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional
from enum import Enum

class InteractionType(str, Enum):
    meeting = "Meeting"
    call = "Call"
    email = "Email"
    other = "Other"

class Sentiment(str, Enum):
    positive = "Positive"
    neutral = "Neutral"
    negative = "Negative"

class HCPBase(BaseModel):
    name: str
    specialty: Optional[str] = None
    institution: Optional[str] = None
    email: Optional[str] = None

class HCPCreate(HCPBase):
    pass

class HCPResponse(HCPBase):
    id: int
    class Config:
        from_attributes = True

class InteractionBase(BaseModel):
    hcp_id: int
    interaction_type: InteractionType
    date: datetime
    time: str
    attendees: List[str] = []
    topics: List[str] = []
    summary: Optional[str] = None
    sentiment: Sentiment
    outcomes: Optional[str] = None
    followup_actions: Optional[str] = None
    materials: List[str] = []

class InteractionCreate(InteractionBase):
    pass

class InteractionUpdate(BaseModel):
    hcp_id: Optional[int] = None
    interaction_type: Optional[InteractionType] = None
    date: Optional[datetime] = None
    time: Optional[str] = None
    attendees: Optional[List[str]] = None
    topics: Optional[List[str]] = None
    summary: Optional[str] = None
    sentiment: Optional[Sentiment] = None
    outcomes: Optional[str] = None
    followup_actions: Optional[str] = None
    materials: Optional[List[str]] = None

class InteractionResponse(InteractionBase):
    id: int
    created_at: datetime
    updated_at: datetime
    hcp: HCPResponse
    class Config:
        from_attributes = True