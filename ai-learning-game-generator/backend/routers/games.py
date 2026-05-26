from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models.user import User
from models.game import Game
from models.question import Question
from schemas.game import GameCreate, GameResponse, GameDetailResponse
from services.auth_service import get_current_user
from services.game_generation_service import generate_game

router = APIRouter(prefix="/games", tags=["games"])


@router.post("/generate", response_model=GameResponse, status_code=201)
def create_game(game_data: GameCreate, db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user)):
    try:
        game = generate_game(
            db=db,
            user_id=current_user.id,
            subject=game_data.subject,
            topic=game_data.topic,
            age_group=game_data.age_group,
            difficulty=game_data.difficulty,
            question_count=game_data.question_count,
            question_types=game_data.question_types,
            time_limit=game_data.time_limit_per_question,
            preferred_provider=current_user.preferred_provider or "auto",
        )
        return game
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Game generation failed: {str(e)}")


@router.get("", response_model=List[GameResponse])
def list_games(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Game).filter(Game.user_id == current_user.id).order_by(Game.created_at.desc()).all()


@router.get("/{game_id}", response_model=GameDetailResponse)
def get_game(game_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    game = db.query(Game).filter(Game.id == game_id, Game.user_id == current_user.id).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")

    questions = db.query(Question).filter(Question.game_id == game_id).order_by(Question.position).all()
    game_dict = {
        "id": game.id, "user_id": game.user_id, "title": game.title,
        "subject": game.subject, "topic": game.topic, "age_group": game.age_group,
        "difficulty": game.difficulty, "question_count": game.question_count,
        "question_types": game.question_types,
        "time_limit_per_question": game.time_limit_per_question,
        "llm_provider_used": game.llm_provider_used, "is_public": game.is_public,
        "play_count": game.play_count, "created_at": game.created_at,
        "questions": questions,
    }
    return game_dict


@router.delete("/{game_id}", status_code=204)
def delete_game(game_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    game = db.query(Game).filter(Game.id == game_id, Game.user_id == current_user.id).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")

    db.delete(game)
    db.commit()
