from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship
from database import Base


class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    game_id = Column(Integer, ForeignKey("games.id"), nullable=False)
    question_text = Column(Text, nullable=False)
    question_type = Column(String(20), nullable=False)  # multiple_choice|true_false|fill_blank
    options = Column(Text, nullable=True)  # JSON array for multiple_choice
    correct_answer = Column(String(500), nullable=False)
    explanation = Column(Text, nullable=False)
    hint = Column(String(500), nullable=True)
    difficulty_level = Column(Integer, nullable=False)  # 1-5
    topic_tag = Column(String(100), nullable=False)
    position = Column(Integer, nullable=False)

    game = relationship("Game", back_populates="questions")
