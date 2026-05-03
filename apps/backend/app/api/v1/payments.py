from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession
from app.db.session import get_db
from app.models.db_models import Session
from pydantic import BaseModel

router = APIRouter()

class PaymentSimulate(BaseModel):
    session_id: int

@router.post("/unlock")
def unlock_session(data: PaymentSimulate, db: DBSession = Depends(get_db)):
    session = db.query(Session).filter(Session.id == data.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    session.is_paid = True
    db.commit()
    
    return {"status": "unlocked", "session_id": session.id}
