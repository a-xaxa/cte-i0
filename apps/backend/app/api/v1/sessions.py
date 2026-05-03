from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession
from app.db.session import get_db
from app.models.db_models import Session, Item, ItemResponse, Telemetry
from app.services.irt_engine import compute_irt_theta
from app.services.projections import get_all_projections
from pydantic import BaseModel
from typing import Optional, List

router = APIRouter()

class SessionStart(BaseModel):
    client_meta: Optional[str] = None

class TelemetryData(BaseModel):
    t: float
    x: float
    y: float

class ItemResponseCreate(BaseModel):
    session_id: int
    item_id: int
    answer_value: float
    latency_ms: Optional[int] = None
    kinematics: Optional[List[TelemetryData]] = None

@router.post("/start")
def start_session(data: SessionStart, db: DBSession = Depends(get_db)):
    db_session = Session(client_meta=data.client_meta)
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    return {"session_id": db_session.id}

@router.get("/{session_id}/next_item")
def get_next_item(session_id: int, db: DBSession = Depends(get_db)):
    answered_item_ids = db.query(ItemResponse.item_id).filter(ItemResponse.session_id == session_id).all()
    answered_item_ids = [r[0] for r in answered_item_ids]
    
    item = db.query(Item).filter(~Item.id.in_(answered_item_ids)).first()
    
    if not item:
        return {"finished": True}
        
    return {
        "finished": False,
        "item": {
            "id": item.id,
            "prompt": item.prompt,
            "dimension": item.dimension
        }
    }

@router.post("/events")
def record_event(data: ItemResponseCreate, db: DBSession = Depends(get_db)):
    response = ItemResponse(
        session_id=data.session_id,
        item_id=data.item_id,
        answer_value=data.answer_value,
        latency_ms=data.latency_ms
    )
    db.add(response)
    
    if data.kinematics:
        telemetry_objs = [
            Telemetry(
                session_id=data.session_id,
                item_id=data.item_id,
                t=t.t, x=t.x, y=t.y
            )
            for t in data.kinematics
        ]
        db.add_all(telemetry_objs)
        
    db.commit()
    return {"status": "recorded"}

@router.get("/{session_id}/result")
def get_session_result(session_id: int, db: DBSession = Depends(get_db)):
    # Check if session exists
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    ocean_scores = compute_irt_theta(db, session_id)
    
    result = {
        "session_id": session_id,
        "is_paid": session.is_paid,
        "scores": ocean_scores,
    }
    
    if session.is_paid:
        result["projections"] = get_all_projections(ocean_scores)
        result["extended_analysis"] = "This is your deep dive analysis, only visible because you paid."
    
    return result
