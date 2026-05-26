from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models.user import User
from models.child_player import ChildPlayer
from schemas.child_player import ChildPlayerCreate, ChildPlayerUpdate, ChildPlayerResponse
from services.auth_service import get_current_user

router = APIRouter(prefix="/children", tags=["children"])


@router.post("", response_model=ChildPlayerResponse, status_code=201)
def add_child(child_data: ChildPlayerCreate, db: Session = Depends(get_db),
              current_user: User = Depends(get_current_user)):
    child = ChildPlayer(
        user_id=current_user.id,
        name=child_data.name,
        age=child_data.age,
        age_group=ChildPlayer.compute_age_group(child_data.age),
        avatar_emoji=child_data.avatar_emoji,
    )
    db.add(child)
    db.commit()
    db.refresh(child)
    return child


@router.get("", response_model=List[ChildPlayerResponse])
def list_children(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(ChildPlayer).filter(ChildPlayer.user_id == current_user.id).all()


@router.put("/{child_id}", response_model=ChildPlayerResponse)
def update_child(child_id: int, update_data: ChildPlayerUpdate,
                 db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    child = db.query(ChildPlayer).filter(
        ChildPlayer.id == child_id, ChildPlayer.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child not found")

    if update_data.name is not None:
        child.name = update_data.name
    if update_data.age is not None:
        child.age = update_data.age
        child.age_group = ChildPlayer.compute_age_group(update_data.age)
    if update_data.avatar_emoji is not None:
        child.avatar_emoji = update_data.avatar_emoji

    db.commit()
    db.refresh(child)
    return child


@router.delete("/{child_id}", status_code=204)
def delete_child(child_id: int, db: Session = Depends(get_db),
                 current_user: User = Depends(get_current_user)):
    child = db.query(ChildPlayer).filter(
        ChildPlayer.id == child_id, ChildPlayer.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child not found")

    db.delete(child)
    db.commit()
