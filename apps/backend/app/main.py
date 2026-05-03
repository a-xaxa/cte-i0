import os
import logging
from fastapi import FastAPI
from app.db.session import engine, SessionLocal
from app.models.db_models import Base, Item
from app.api.v1 import sessions, payments
from sqlalchemy import text

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="CTE Backend")

@app.on_event("startup")
async def startup_event():
    logger.info("Starting up...")
    try:
        # Check DB connection
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        logger.info("Successfully connected to the database")
        
        # Seed items if empty
        with SessionLocal() as db:
            if db.query(Item).count() == 0:
                logger.info("Seeding initial items...")
                items = [
                    Item(prompt="I am the life of the party.", dimension="extraversion"),
                    Item(prompt="I feel little concern for others.", dimension="agreeableness"),
                    Item(prompt="I am always prepared.", dimension="conscientiousness"),
                    Item(prompt="I get stressed out easily.", dimension="emotional_stability"),
                    Item(prompt="I have a rich vocabulary.", dimension="openness"),
                ]
                db.add_all(items)
                db.commit()
                logger.info("Seeding complete.")
                
    except Exception as e:
        logger.error(f"Failed to connect to the database: {e}")

# Register routers
app.include_router(sessions.router, prefix="/api/v1/session", tags=["sessions"])
app.include_router(payments.router, prefix="/api/v1/payments", tags=["payments"])

@app.get("/health")
def health_check():
    return {"status": "ok"}
