from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


class SessionStart(BaseModel):
    child_id: int
    game_id: int


class AnswerSubmit(BaseModel):
    question_id: int
    user_answer: str
    time_taken_seconds: int = 0


class AnswerResponse(BaseModel):
    is_correct: bool
    correct_answer: str
    explanation: str
    score: int
    streak: int
    next_question: Optional[Dict[str, Any]] = None
    difficulty_changed: bool = False
    difficulty_direction: Optional[str] = None  # up|down
    game_finished: bool = False


class SessionResponse(BaseModel):
    id: int
    child_player_id: int
    game_id: int
    answers: str
    score: int
    total_questions: int
    percentage: float
    stars_earned: int
    streak_max: int
    time_total_seconds: int
    difficulty_adjustments: str
    status: str
    started_at: datetime
    ended_at: Optional[datetime]

    class Config:
        from_attributes = True
