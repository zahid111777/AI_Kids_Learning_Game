import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.game import Game
from models.question import Question
from models.game_session import GameSession
from models.child_player import ChildPlayer
from schemas.session import SessionStart, AnswerSubmit, AnswerResponse, SessionResponse
from services.auth_service import get_current_user
from services.adaptive_difficulty_service import AdaptiveDifficultyTracker, select_question_by_difficulty

router = APIRouter(prefix="/play", tags=["play"])

# In-memory session trackers (per session_id)
_trackers: dict = {}


@router.post("/start", response_model=SessionResponse, status_code=201)
def start_session(data: SessionStart, db: Session = Depends(get_db),
                  current_user: User = Depends(get_current_user)):
    child = db.query(ChildPlayer).filter(
        ChildPlayer.id == data.child_id, ChildPlayer.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child not found")

    game = db.query(Game).filter(Game.id == data.game_id, Game.user_id == current_user.id).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")

    difficulty_map = {"easy": 2, "medium": 3, "hard": 4}
    initial_diff = difficulty_map.get(game.difficulty, 3)

    session = GameSession(
        child_player_id=data.child_id,
        game_id=data.game_id,
        total_questions=game.question_count,
        current_difficulty=initial_diff,
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    game.play_count += 1
    db.commit()

    _trackers[session.id] = AdaptiveDifficultyTracker(initial_difficulty=initial_diff)

    return session


@router.post("/{session_id}/answer", response_model=AnswerResponse)
def submit_answer(session_id: int, answer_data: AnswerSubmit,
                  db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    session = db.query(GameSession).filter(GameSession.id == session_id).first()
    if not session or session.status == "completed":
        raise HTTPException(status_code=404, detail="Session not found or completed")

    child = db.query(ChildPlayer).filter(
        ChildPlayer.id == session.child_player_id, ChildPlayer.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=403, detail="Access denied")

    question = db.query(Question).filter(Question.id == answer_data.question_id).first()
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    # Check answer (case-insensitive, trimmed)
    user_ans = answer_data.user_answer.strip().lower()
    correct_ans = question.correct_answer.strip().lower()
    is_correct = user_ans == correct_ans

    # Update answers
    answers = json.loads(session.answers) if session.answers else []
    answers.append({
        "question_id": answer_data.question_id,
        "user_answer": answer_data.user_answer,
        "is_correct": is_correct,
        "time_taken_seconds": answer_data.time_taken_seconds,
    })
    session.answers = json.dumps(answers)

    if is_correct:
        session.score += 1

    session.current_question_index += 1
    session.time_total_seconds += answer_data.time_taken_seconds

    # Adaptive difficulty
    tracker = _trackers.get(session.id)
    if not tracker:
        tracker = AdaptiveDifficultyTracker(initial_difficulty=session.current_difficulty)
        _trackers[session.id] = tracker

    diff_result = tracker.record_answer(is_correct)
    session.current_difficulty = diff_result["difficulty"]

    if diff_result["changed"]:
        adjustments = json.loads(session.difficulty_adjustments) if session.difficulty_adjustments else []
        adjustments.append(diff_result)
        session.difficulty_adjustments = json.dumps(adjustments)

    # Calculate streak
    current_streak = 0
    for a in reversed(answers):
        if a["is_correct"]:
            current_streak += 1
        else:
            break
    session.streak_max = max(session.streak_max, current_streak)

    # Check if game finished
    game_finished = session.current_question_index >= session.total_questions

    next_question = None
    if not game_finished:
        all_questions = db.query(Question).filter(
            Question.game_id == session.game_id
        ).order_by(Question.difficulty_level).all()

        used_ids = {a["question_id"] for a in answers}
        next_q = select_question_by_difficulty(all_questions, session.current_difficulty, used_ids)
        if next_q:
            opts = json.loads(next_q.options) if next_q.options else None
            next_question = {
                "id": next_q.id,
                "question_text": next_q.question_text,
                "question_type": next_q.question_type,
                "options": opts,
                "hint": next_q.hint,
                "difficulty_level": next_q.difficulty_level,
                "position": next_q.position,
            }
        else:
            game_finished = True

    if game_finished:
        session.status = "completed"
        session.ended_at = datetime.now(timezone.utc)
        session.percentage = (session.score / session.total_questions * 100) if session.total_questions else 0

        if session.percentage >= 80:
            session.stars_earned = 3
        elif session.percentage >= 60:
            session.stars_earned = 2
        else:
            session.stars_earned = 1

        child.total_stars += session.stars_earned
        child.total_games_played += 1

        if session.id in _trackers:
            del _trackers[session.id]

    db.commit()

    return AnswerResponse(
        is_correct=is_correct,
        correct_answer=question.correct_answer,
        explanation=question.explanation,
        score=session.score,
        streak=current_streak,
        next_question=next_question,
        difficulty_changed=diff_result["changed"],
        difficulty_direction=diff_result.get("direction"),
        game_finished=game_finished,
    )


@router.post("/{session_id}/end", response_model=SessionResponse)
def end_session(session_id: int, db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user)):
    session = db.query(GameSession).filter(GameSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    child = db.query(ChildPlayer).filter(
        ChildPlayer.id == session.child_player_id, ChildPlayer.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=403, detail="Access denied")

    if session.status != "completed":
        session.status = "completed"
        session.ended_at = datetime.now(timezone.utc)
        answered = len(json.loads(session.answers)) if session.answers else 0
        session.percentage = (session.score / answered * 100) if answered else 0

        if session.percentage >= 80:
            session.stars_earned = 3
        elif session.percentage >= 60:
            session.stars_earned = 2
        else:
            session.stars_earned = 1

        child.total_stars += session.stars_earned
        child.total_games_played += 1

        if session.id in _trackers:
            del _trackers[session.id]

        db.commit()
        db.refresh(session)

    return session


@router.get("/sessions/{session_id}", response_model=SessionResponse)
def get_session(session_id: int, db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user)):
    session = db.query(GameSession).filter(GameSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    child = db.query(ChildPlayer).filter(
        ChildPlayer.id == session.child_player_id, ChildPlayer.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=403, detail="Access denied")

    return session
