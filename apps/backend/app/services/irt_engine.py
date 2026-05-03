from sqlalchemy.orm import Session as DBSession
from app.models.db_models import Item, ItemResponse
from typing import Dict

def compute_simple_ocean(db: DBSession, session_id: int) -> Dict[str, float]:
    """
    Computes simple average scores for OCEAN traits based on item responses.
    """
    responses = db.query(ItemResponse).filter(ItemResponse.session_id == session_id).all()
    
    # Initialize totals
    sums = {
        "extraversion": 0.0,
        "agreeableness": 0.0,
        "conscientiousness": 0.0,
        "emotional_stability": 0.0,
        "openness": 0.0
    }
    counts = {k: 0 for k in sums.keys()}

    for resp in responses:
        item = db.query(Item).filter(Item.id == resp.item_id).first()
        if item and item.dimension in sums:
            sums[item.dimension] += resp.answer_value
            counts[item.dimension] += 1

    # Compute averages (normalized to 0-1 if assuming 1-5 scale)
    results = {}
    for trait in sums:
        if counts[trait] > 0:
            # Simple normalization: (avg - 1) / 4 to map 1-5 -> 0-1
            avg = sums[trait] / counts[trait]
            results[trait] = round((avg - 1) / 4, 2)
        else:
            results[trait] = 0.5 # Default to middle

    return results

def compute_irt_theta(db: DBSession, session_id: int):
    """
    Placeholder for 2PL IRT scoring logic.
    """
    # TODO: Implement EAP or MAP estimation for theta
    return compute_simple_ocean(db, session_id)
