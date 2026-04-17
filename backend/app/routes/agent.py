from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
from ..agent.graph import agent_graph
from langchain_core.messages import HumanMessage, AIMessage

router = APIRouter(prefix="/agent", tags=["agent"])

class ChatRequest(BaseModel):
    message: str
    conversation_history: List[Dict[str, str]] = []  # [{"role": "user"/"assistant", "content": "..."}]

class ChatResponse(BaseModel):
    response: str
    interaction_data: Dict[str, Any] = {}

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    try:
        # Convert history to LangChain messages
        messages = []
        for msg in request.conversation_history:
            if msg["role"] == "user":
                messages.append(HumanMessage(content=msg["content"]))
            else:
                messages.append(AIMessage(content=msg["content"]))
        messages.append(HumanMessage(content=request.message))
        
        state = {"messages": messages, "interaction_data": {}, "current_intent": ""}
        result = agent_graph.invoke(state)
        
        # Extract last AI response
        last_message = result["messages"][-1]
        response_text = last_message.content if hasattr(last_message, "content") else str(last_message)
        
        return ChatResponse(response=response_text, interaction_data=result.get("interaction_data", {}))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))