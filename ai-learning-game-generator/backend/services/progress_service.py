import json
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from models.game_session import GameSession
from models.game import Game
from models.question import Question


def get_child_progress(db: Session, child_id: int) -> dict:
    sessions = db.query(GameSession).filter(
        GameSession.child_player_id == child_id,
        GameSession.status == "completed"
    ).all()

    if not sessions:
        return {
            "total_sessions": 0,
            "subjects": {},
            "weak_topics": [],
            "strong_topics": [],
            "focus_areas": [],
            "recent_sessions": [],
        }

    subject_data = {}
    topic_scores = {}

    for session in sessions:
        game = db.query(Game).filter(Game.id == session.game_id).first()
        if not game:
            continue

        subject = game.subject
        if subject not in subject_data:
            subject_data[subject] = {"sessions": [], "accuracy": []}

        subject_data[subject]["sessions"].append(session)
        subject_data[subject]["accuracy"].append(session.percentage)

        answers = json.loads(session.answers) if session.answers else []
        for ans in answers:
            q = db.query(Question).filter(Question.id == ans.get("question_id")).first()
            if q:
                tag = q.topic_tag
                if tag not in topic_scores:
                    topic_scores[tag] = {"correct": 0, "total": 0, "subject": subject}
                topic_scores[tag]["total"] += 1
                if ans.get("is_correct"):
                    topic_scores[tag]["correct"] += 1

    weak_topics = []
    strong_topics = []
    for topic, data in topic_scores.items():
        if data["total"] < 2:
            continue
        accuracy = (data["correct"] / data["total"]) * 100
        entry = {"topic": topic, "subject": data["subject"], "accuracy": round(accuracy, 1), "attempts": data["total"]}
        if accuracy < 60:
            weak_topics.append(entry)
        elif accuracy > 85:
            strong_topics.append(entry)

    weak_topics.sort(key=lambda x: x["accuracy"])
    strong_topics.sort(key=lambda x: -x["accuracy"])

    focus_areas = [t["topic"] for t in weak_topics[:3]]

    subject_summary = {}
    for subj, data in subject_data.items():
        accs = data["accuracy"]
        subject_summary[subj] = {
            "total_sessions": len(accs),
            "average_accuracy": round(sum(accs) / len(accs), 1) if accs else 0,
            "trend": accs[-5:],
        }
        if len(accs) >= 3:
            first_3 = sum(accs[:3]) / 3
            last_3 = sum(accs[-3:]) / 3
            subject_summary[subj]["improvement_rate"] = round(last_3 - first_3, 1)

    recent = sorted(sessions, key=lambda s: s.started_at, reverse=True)[:10]
    recent_list = []
    for s in recent:
        game = db.query(Game).filter(Game.id == s.game_id).first()
        recent_list.append({
            "session_id": s.id,
            "game_title": game.title if game else "Unknown",
            "subject": game.subject if game else "",
            "score": s.score,
            "total": s.total_questions,
            "percentage": s.percentage,
            "stars": s.stars_earned,
            "date": s.started_at.isoformat() if s.started_at else None,
        })

    return {
        "total_sessions": len(sessions),
        "subjects": subject_summary,
        "weak_topics": weak_topics,
        "strong_topics": strong_topics,
        "focus_areas": focus_areas,
        "recent_sessions": recent_list,
    }


def get_weak_topics(db: Session, child_id: int) -> List[dict]:
    progress = get_child_progress(db, child_id)
    return progress["weak_topics"]
