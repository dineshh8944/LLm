from langchain_core.tools import tool
from sqlalchemy.orm import Session
from ..database import SessionLocal
from .. import crud, schemas, models
from datetime import datetime
from typing import List, Optional

# Database session helper
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@tool
def search_hcp(query: str) -> str:
    """Search for an HCP by name. Returns list of matching HCPs."""
    db = next(get_db())
    hcps = crud.search_hcps(db, query)
    if not hcps:
        return "No HCPs found."
    return "\n".join([f"ID: {h.id}, Name: {h.name}, Specialty: {h.specialty or 'N/A'}" for h in hcps])

@tool
def log_interaction(
    hcp_name: str,
    interaction_type: str,
    date: str,
    time: str,
    sentiment: str,
    attendees: Optional[List[str]] = None,
    topics: Optional[List[str]] = None,
    outcomes: Optional[str] = None,
    followup_actions: Optional[str] = None,
    materials: Optional[List[str]] = None,
) -> str:
    """
    Log a new interaction with an HCP.
    Provide hcp_name, interaction_type (Meeting/Call/Email/other), date (YYYY-MM-DD), time (HH:MM),
    sentiment (Positive/Neutral/Negative), and optional fields.
    """
    db = next(get_db())
    hcp = crud.get_or_create_hcp(db, hcp_name)
    
    interaction_data = {
        "hcp_id": hcp.id,
        "interaction_type": schemas.InteractionType(interaction_type.lower()),
        "date": datetime.strptime(date, "%Y-%m-%d"),
        "time": time,
        "attendees": attendees or [],
        "topics": topics or [],
        "sentiment": schemas.Sentiment(sentiment.lower()),
        "outcomes": outcomes,
        "followup_actions": followup_actions,
        "materials": materials or [],
        "summary": ""  # can be generated later
    }
    interaction = schemas.InteractionCreate(**interaction_data)
    created = crud.create_interaction(db, interaction)
    return f"Interaction logged successfully with ID: {created.id}"

@tool
def edit_interaction(
    interaction_id: int,
    hcp_name: Optional[str] = None,
    interaction_type: Optional[str] = None,
    date: Optional[str] = None,
    time: Optional[str] = None,
    sentiment: Optional[str] = None,
    attendees: Optional[List[str]] = None,
    topics: Optional[List[str]] = None,
    outcomes: Optional[str] = None,
    followup_actions: Optional[str] = None,
    materials: Optional[List[str]] = None,
) -> str:
    """Edit an existing interaction by ID. Only provided fields will be updated."""
    db = next(get_db())
    existing = crud.get_interaction(db, interaction_id)
    if not existing:
        return f"Interaction with ID {interaction_id} not found."
    
    update_data = {}
    if hcp_name:
        hcp = crud.get_or_create_hcp(db, hcp_name)
        update_data["hcp_id"] = hcp.id
    if interaction_type:
        update_data["interaction_type"] = schemas.InteractionType(interaction_type.lower())
    if date:
        update_data["date"] = datetime.strptime(date, "%Y-%m-%d")
    if time:
        update_data["time"] = time
    if sentiment:
        update_data["sentiment"] = schemas.Sentiment(sentiment.lower())
    if attendees is not None:
        update_data["attendees"] = attendees
    if topics is not None:
        update_data["topics"] = topics
    if outcomes is not None:
        update_data["outcomes"] = outcomes
    if followup_actions is not None:
        update_data["followup_actions"] = followup_actions
    if materials is not None:
        update_data["materials"] = materials
    
    update_schema = schemas.InteractionUpdate(**update_data)
    updated = crud.update_interaction(db, interaction_id, update_schema)
    return f"Interaction {interaction_id} updated successfully."

@tool
def get_interaction_history(hcp_name: str) -> str:
    """Retrieve past interactions for a given HCP by name."""
    db = next(get_db())
    hcp = crud.get_hcp_by_name(db, hcp_name)
    if not hcp:
        return f"No HCP found with name {hcp_name}."
    interactions = crud.get_hcp_interactions(db, hcp.id)
    if not interactions:
        return f"No interactions found for {hcp_name}."
    
    result = f"Interaction history for {hcp_name}:\n"
    for idx, inter in enumerate(interactions, 1):
        result += f"{idx}. {inter.date.strftime('%Y-%m-%d')} {inter.time} - {inter.interaction_type.value} - Sentiment: {inter.sentiment.value}\n"
        if inter.topics:
            result += f"   Topics: {', '.join(inter.topics)}\n"
    return result

@tool
def add_sample(interaction_id: int, sample_name: str) -> str:
    """Add a sample or material distributed to an existing interaction."""
    db = next(get_db())
    interaction = crud.get_interaction(db, interaction_id)
    if not interaction:
        return f"Interaction {interaction_id} not found."
    
    current_materials = interaction.materials or []
    current_materials.append(sample_name)
    update_data = schemas.InteractionUpdate(materials=current_materials)
    crud.update_interaction(db, interaction_id, update_data)
    return f"Sample '{sample_name}' added to interaction {interaction_id}."

@tool
def analyze_sentiment(text: str) -> str:
    """Analyze sentiment of a given text (e.g., meeting notes). Returns Positive/Neutral/Negative."""
    # This is a mock; in real use you'd call LLM or a sentiment model.
    # For demo, return based on keywords.
    text_lower = text.lower()
    if any(word in text_lower for word in ["excellent", "great", "happy", "positive", "agree"]):
        return "Positive"
    elif any(word in text_lower for word in ["bad", "disappointed", "negative", "concerned", "issue"]):
        return "Negative"
    else:
        return "Neutral"

# List of all tools
TOOLS = [search_hcp, log_interaction, edit_interaction, get_interaction_history, add_sample, analyze_sentiment]