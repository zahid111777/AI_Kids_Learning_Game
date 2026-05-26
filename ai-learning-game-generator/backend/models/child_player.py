from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base


class ChildPlayer(Base):
    __tablename__ = "child_players"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(100), nullable=False)
    age = Column(Integer, nullable=False)
    age_group = Column(String(20), nullable=False)  # early|middle|advanced
    avatar_emoji = Column(String(10), default="😊")
    total_stars = Column(Integer, default=0)
    total_games_played = Column(Integer, default=0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="children")
    sessions = relationship("GameSession", back_populates="child_player", cascade="all, delete-orphan")

    @staticmethod
    def compute_age_group(age: int) -> str:
        if age <= 7:
            return "early"
        elif age <= 11:
            return "middle"
        else:
            return "advanced"
