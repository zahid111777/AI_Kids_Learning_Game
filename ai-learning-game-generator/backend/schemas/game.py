from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class GameCreate(BaseModel):
    subject: str
    topic: str
    age_group: str  # early|middle|advanced
    difficulty: str  # easy|medium|hard
    question_count: int = 10
    question_types: List[str] = ["multiple_choice"]
    time_limit_per_question: Optional[int] = None
    child_id: Optional[int] = None


class GameResponse(BaseModel):
    id: int
    user_id: int
    title: str
    subject: str
    topic: str
    age_group: str
    difficulty: str
    question_count: int
    question_types: str
    time_limit_per_question: Optional[int]
    llm_provider_used: Optional[str]
    is_public: bool
    play_count: int
    created_at: datetime

    class Config:
        from_attributes = True


class GameDetailResponse(GameResponse):
    questions: List["QuestionResponse"] = []


class QuestionResponse(BaseModel):
    id: int
    game_id: int
    question_text: str
    question_type: str
    options: Optional[str]
    correct_answer: str
    explanation: str
    hint: Optional[str]
    difficulty_level: int
    topic_tag: str
    position: int

    class Config:
        from_attributes = True
