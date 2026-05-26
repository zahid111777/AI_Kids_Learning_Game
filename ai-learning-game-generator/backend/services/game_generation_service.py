import json
import hashlib
from typing import List
from sqlalchemy.orm import Session
from models.game import Game
from models.question import Question
from services.llm_service import call_llm


AGE_RANGES = {
    "early": "5-7",
    "middle": "8-11",
    "advanced": "12-14",
}


def _build_generation_prompt(subject: str, topic: str, age_group: str, difficulty: str,
                              question_types: List[str], question_count: int) -> tuple:
    age_range = AGE_RANGES.get(age_group, "5-14")

    system_prompt = "You are an expert educational content creator for children. You always return valid JSON."

    user_content = f"""Create {question_count} quiz questions for:
- Subject: {subject}
- Topic: {topic}
- Age group: {age_group} (ages {age_range})
- Difficulty: {difficulty}
- Question types to include: {', '.join(question_types)}

Age-group rules:
- Early (5-7): Short sentences, simple vocabulary, concrete concepts, fun context (animals, toys, food)
- Middle (8-11): Moderate complexity, some abstract concepts, real-world examples
- Advanced (12-14): Complex reasoning, multi-step problems, academic vocabulary

For each question return:
{{
  "question_text": "The question",
  "question_type": "multiple_choice|true_false|fill_blank",
  "options": ["A", "B", "C", "D"] or null for fill_blank/true_false,
  "correct_answer": "exact correct answer",
  "explanation": "Why this is correct — age-appropriate explanation",
  "hint": "optional helpful hint without giving away the answer",
  "difficulty_level": 1-5,
  "topic_tag": "specific sub-topic"
}}

Rules:
- Multiple choice: exactly 4 options, only 1 correct, plausible distractors
- True/False: balanced mix of true and false answers
- Fill in blank: one clear blank, single correct answer
- Never repeat questions
- Make them engaging and fun
- For math: vary between calculation, word problems, and pattern recognition

Return ONLY a valid JSON array of {question_count} question objects. No markdown, no explanation, just the JSON array."""

    return system_prompt, user_content


def _parse_questions(raw_content: str) -> List[dict]:
    content = raw_content.strip()
    # Strip markdown code fences if present
    if content.startswith("```"):
        lines = content.split("\n")
        lines = [l for l in lines if not l.strip().startswith("```")]
        content = "\n".join(lines)

    return json.loads(content)


def _validate_questions(questions: List[dict], expected_count: int) -> tuple:
    errors = []
    valid = []
    seen_hashes = set()

    for i, q in enumerate(questions):
        required = ["question_text", "question_type", "correct_answer", "explanation", "difficulty_level", "topic_tag"]
        missing = [f for f in required if f not in q]
        if missing:
            errors.append(f"Q{i}: missing fields {missing}")
            continue

        q_hash = hashlib.md5(q["question_text"].encode()).hexdigest()
        if q_hash in seen_hashes:
            errors.append(f"Q{i}: duplicate question")
            continue
        seen_hashes.add(q_hash)

        if q["question_type"] == "multiple_choice":
            opts = q.get("options")
            if not opts or len(opts) != 4:
                errors.append(f"Q{i}: MC must have 4 options")
                continue

        dl = q.get("difficulty_level", 3)
        if not (1 <= dl <= 5):
            q["difficulty_level"] = max(1, min(5, dl))

        valid.append(q)

    return valid, errors


def generate_game(
    db: Session,
    user_id: int,
    subject: str,
    topic: str,
    age_group: str,
    difficulty: str,
    question_count: int,
    question_types: List[str],
    time_limit: int = None,
    preferred_provider: str = "auto",
) -> Game:
    # Generate 2x for adaptive pool
    pool_size = question_count * 2
    system_prompt, user_content = _build_generation_prompt(
        subject, topic, age_group, difficulty, question_types, pool_size
    )

    result = call_llm(system_prompt, user_content, preferred_provider)
    raw_questions = _parse_questions(result["content"])
    valid_questions, errors = _validate_questions(raw_questions, pool_size)

    # If not enough, try once more for missing
    if len(valid_questions) < question_count:
        shortfall = question_count - len(valid_questions)
        system_prompt2, user_content2 = _build_generation_prompt(
            subject, topic, age_group, difficulty, question_types, shortfall + 5
        )
        result2 = call_llm(system_prompt2, user_content2, preferred_provider)
        extra = _parse_questions(result2["content"])
        extra_valid, _ = _validate_questions(extra, shortfall + 5)
        valid_questions.extend(extra_valid)

    title = f"{subject.title()} - {topic.title()}"
    game = Game(
        user_id=user_id,
        title=title,
        subject=subject,
        topic=topic,
        age_group=age_group,
        difficulty=difficulty,
        question_count=question_count,
        question_types=json.dumps(question_types),
        time_limit_per_question=time_limit,
        llm_provider_used=result["provider"],
    )
    db.add(game)
    db.flush()

    # Sort by difficulty for adaptive binary search
    valid_questions.sort(key=lambda q: q.get("difficulty_level", 3))

    for pos, q_data in enumerate(valid_questions):
        question = Question(
            game_id=game.id,
            question_text=q_data["question_text"],
            question_type=q_data["question_type"],
            options=json.dumps(q_data.get("options")) if q_data.get("options") else None,
            correct_answer=q_data["correct_answer"],
            explanation=q_data["explanation"],
            hint=q_data.get("hint"),
            difficulty_level=q_data.get("difficulty_level", 3),
            topic_tag=q_data.get("topic_tag", topic),
            position=pos,
        )
        db.add(question)

    db.commit()
    db.refresh(game)
    return game
