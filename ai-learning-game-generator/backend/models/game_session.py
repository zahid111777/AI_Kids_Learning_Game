from sqlalchemy import Column, Integer, Float, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base


class GameSession(Base):
    __tablename__ = "game_sessions"

    id = Column(Integer, primary_key=True, index=True)
    child_player_id = Column(Integer, ForeignKey("child_players.id"), nullable=False)
    game_id = Column(Integer, ForeignKey("games.id"), nullable=False)
    answers = Column(Text, default="[]")  # JSON array
    score = Column(Integer, default=0)
    total_questions = Column(Integer, default=0)
    percentage = Column(Float, default=0.0)
    stars_earned = Column(Integer, default=0)
    streak_max = Column(Integer, default=0)
    time_total_seconds = Column(Integer, default=0)
    difficulty_adjustments = Column(Text, default="[]")  # JSON array
    status = Column(String(20), default="in_progress")  # in_progress|completed
    current_question_index = Column(Integer, default=0)
    current_difficulty = Column(Integer, default=3)
    started_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    ended_at = Column(DateTime, nullable=True)

    child_player = relationship("ChildPlayer", back_populates="sessions")
    game = relationship("Game", back_populates="sessions")
