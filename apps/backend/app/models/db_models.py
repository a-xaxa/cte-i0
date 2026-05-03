from sqlalchemy.orm import declarative_base, relationship
from sqlalchemy import Column, Integer, String, DateTime, Float, ForeignKey, Boolean
from datetime import datetime

Base = declarative_base()

class Session(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    client_meta = Column(String, nullable=True)
    is_paid = Column(Boolean, default=False)
    
    responses = relationship("ItemResponse", back_populates="session")

class Item(Base):
    __tablename__ = "items"

    id = Column(Integer, primary_key=True, index=True)
    prompt = Column(String, nullable=False)
    dimension = Column(String, nullable=False) # e.g., "extraversion"
    difficulty = Column(Float, default=0.0)    # IRT parameter beta (later)
    discrimination = Column(Float, default=1.0)# IRT parameter alpha (later)

class ItemResponse(Base):
    __tablename__ = "item_responses"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("sessions.id"), nullable=False)
    item_id = Column(Integer, ForeignKey("items.id"), nullable=False)
    answer_value = Column(Float, nullable=False)
    latency_ms = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    session = relationship("Session", back_populates="responses")
    item = relationship("Item")

class Telemetry(Base):
    __tablename__ = "telemetry"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("sessions.id"), nullable=False)
    item_id = Column(Integer, ForeignKey("items.id"), nullable=False)
    t = Column(Float, nullable=False)
    x = Column(Float, nullable=False)
    y = Column(Float, nullable=False)

    session = relationship("Session")
    item = relationship("Item")
