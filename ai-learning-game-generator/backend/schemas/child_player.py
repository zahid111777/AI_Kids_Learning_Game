from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime


class ChildPlayerCreate(BaseModel):
    name: str
    age: int
    avatar_emoji: str = "😊"

    @field_validator("age")
    @classmethod
    def validate_age(cls, v):
        if v < 5 or v > 14:
            raise ValueError("Age must be between 5 and 14")
        return v


class ChildPlayerUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    avatar_emoji: Optional[str] = None

    @field_validator("age")
    @classmethod
    def validate_age(cls, v):
        if v is not None and (v < 5 or v > 14):
            raise ValueError("Age must be between 5 and 14")
        return v


class ChildPlayerResponse(BaseModel):
    id: int
    user_id: int
    name: str
    age: int
    age_group: str
    avatar_emoji: str
    total_stars: int
    total_games_played: int
    created_at: datetime

    class Config:
        from_attributes = True
