from collections import deque
from typing import List, Optional, Tuple
from models.question import Question
import bisect


class AdaptiveDifficultyTracker:
    """
    Sliding window performance tracker using a circular buffer (deque of size 5).
    Adjusts difficulty based on recent performance.
    """

    def __init__(self, initial_difficulty: int = 3, window_size: int = 5):
        self.window = deque(maxlen=window_size)
        self.current_difficulty = initial_difficulty
        self.adjustments = []

    def record_answer(self, is_correct: bool) -> dict:
        self.window.append(1 if is_correct else 0)

        if len(self.window) < self.window.maxlen:
            return {"changed": False, "direction": None, "difficulty": self.current_difficulty}

        accuracy = sum(self.window) / len(self.window)
        old_difficulty = self.current_difficulty

        if accuracy >= 0.9:
            self.current_difficulty = min(5, self.current_difficulty + 1)
            direction = "up"
        elif accuracy <= 0.4:
            self.current_difficulty = max(1, self.current_difficulty - 1)
            direction = "down"
        else:
            return {"changed": False, "direction": None, "difficulty": self.current_difficulty}

        changed = old_difficulty != self.current_difficulty
        if changed:
            self.adjustments.append({
                "from": old_difficulty,
                "to": self.current_difficulty,
                "accuracy": accuracy,
                "direction": direction,
            })

        return {"changed": changed, "direction": direction if changed else None, "difficulty": self.current_difficulty}


def select_question_by_difficulty(
    questions: List[Question],
    target_difficulty: int,
    used_ids: set,
) -> Optional[Question]:
    """
    Binary search on sorted question pool to find next question
    matching target difficulty. O(log n) lookup.
    """
    available = [q for q in questions if q.id not in used_ids]
    if not available:
        return None

    # Sort by difficulty_level
    available.sort(key=lambda q: q.difficulty_level)
    difficulties = [q.difficulty_level for q in available]

    # Binary search for target
    idx = bisect.bisect_left(difficulties, target_difficulty)

    # Find closest match
    candidates = []
    for i in range(max(0, idx - 1), min(len(available), idx + 2)):
        candidates.append(available[i])

    if not candidates:
        return available[0]

    # Pick the one closest to target
    candidates.sort(key=lambda q: abs(q.difficulty_level - target_difficulty))
    return candidates[0]
