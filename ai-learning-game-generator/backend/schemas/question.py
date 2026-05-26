from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class QuestionCreate(BaseModel):
    question_text: str
    question_type: str
    options: Optional[str] = None
    correct_answer: str
    explanation: str
    hint: Optional[str] = None
    difficulty_level: int
    topic_tag: str
    position: int
