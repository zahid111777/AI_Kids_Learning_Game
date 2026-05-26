from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.child_player import ChildPlayer
from services.auth_service import get_current_user
from services.progress_service import get_child_progress, get_weak_topics

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get("/{child_id}")
def get_progress(child_id: int, db: Session = Depends(get_db),
                 current_user: User = Depends(get_current_user)):
    child = db.query(ChildPlayer).filter(
        ChildPlayer.id == child_id, ChildPlayer.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child not found")

    return get_child_progress(db, child_id)


@router.get("/{child_id}/weak-topics")
def weak_topics(child_id: int, db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user)):
    child = db.query(ChildPlayer).filter(
        ChildPlayer.id == child_id, ChildPlayer.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child not found")

    return get_weak_topics(db, child_id)
