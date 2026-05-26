"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/api";
import QuestionDisplay from "@/components/QuestionDisplay";
import MultipleChoiceOptions from "@/components/MultipleChoiceOptions";
import TrueFalseButtons from "@/components/TrueFalseButtons";
import FillBlankInput from "@/components/FillBlankInput";
import AnswerFeedback from "@/components/AnswerFeedback";
import ScoreBar from "@/components/ScoreBar";
import StreakCounter from "@/components/StreakCounter";
import TimerBar from "@/components/TimerBar";
import { playCorrectSound, playWrongSound } from "@/lib/sounds";

export default function PlayPage() {
  const params = useParams();
  const router = useRouter();
  const gameId = Number(params.id);

  const [game, setGame] = useState<any>(null);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [feedback, setFeedback] = useState<any>(null);
  const [answered, setAnswered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [childId, setChildId] = useState<number | null>(null);
  const [startTime, setStartTime] = useState(Date.now());
  const [difficultyMsg, setDifficultyMsg] = useState("");

  useEffect(() => {
    loadGame();
  }, [gameId]);

  const loadGame = async () => {
    const res = await api.get(`/games/${gameId}`);
    setGame(res.data);
    setTotalQuestions(res.data.question_count);

    // Get first child
    const childRes = await api.get("/children");
    if (childRes.data.length > 0) {
      const cid = childRes.data[0].id;
      setChildId(cid);
      // Start session
      const sessionRes = await api.post("/play/start", { child_id: cid, game_id: gameId });
      setSessionId(sessionRes.data.id);
      // First question
      if (res.data.questions && res.data.questions.length > 0) {
        const q = res.data.questions[0];
        setCurrentQuestion({
          ...q,
          options: q.options ? JSON.parse(q.options) : null,
        });
      }
    }
    setLoading(false);
    setStartTime(Date.now());
  };

  const submitAnswer = useCallback(async (answer: string) => {
    if (answered || !sessionId || !currentQuestion) return;
    setAnswered(true);

    const timeTaken = Math.round((Date.now() - startTime) / 1000);

    try {
      const res = await api.post(`/play/${sessionId}/answer`, {
        question_id: currentQuestion.id,
        user_answer: answer,
        time_taken_seconds: timeTaken,
      });

      const data = res.data;
      setScore(data.score);
      setStreak(data.streak);
      setFeedback(data);

      if (data.is_correct) {
        playCorrectSound();
      } else {
        playWrongSound();
      }

      if (data.difficulty_changed) {
        setDifficultyMsg(data.difficulty_direction === "up" ? "🔥 Harder now!" : "💪 Keep going!");
        setTimeout(() => setDifficultyMsg(""), 2000);
      }

      // Move to next question after 2 seconds
      setTimeout(() => {
        if (data.game_finished) {
          router.push(`/dashboard/results/${sessionId}`);
        } else if (data.next_question) {
          setCurrentQuestion(data.next_question);
          setQuestionIndex((prev) => prev + 1);
          setFeedback(null);
          setAnswered(false);
          setStartTime(Date.now());
        }
      }, 2000);
    } catch (err) {
      console.error("Error submitting answer:", err);
      setAnswered(false);
    }
  }, [answered, sessionId, currentQuestion, startTime, router]);

  const handleTimerExpire = useCallback(() => {
    if (!answered) {
      submitAnswer("__TIMER_EXPIRED__");
    }
  }, [answered, submitAnswer]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-orange-100 to-amber-100">
        <div className="text-2xl font-bold text-orange-500 animate-pulse">Loading game...</div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-orange-100 to-amber-100">
        <div className="text-xl text-gray-600">No questions available</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-amber-50 to-yellow-50 flex flex-col">
      {/* Top Bar */}
      <div className="bg-white shadow-sm px-6 py-3 flex items-center justify-between">
        <div className="font-bold text-lg text-gray-800">{game?.title}</div>
        <div className="flex items-center gap-4">
          <ScoreBar score={score} total={totalQuestions} />
          <StreakCounter streak={streak} />
        </div>
      </div>

      {/* Timer */}
      {game?.time_limit_per_question && !answered && (
        <TimerBar duration={game.time_limit_per_question} onExpire={handleTimerExpire} key={questionIndex} />
      )}

      {/* Progress */}
      <div className="px-6 py-2">
        <div className="flex items-center justify-between text-sm text-gray-500 mb-1">
          <span>Question {questionIndex + 1} of {totalQuestions}</span>
          {difficultyMsg && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-lg font-bold"
            >
              {difficultyMsg}
            </motion.span>
          )}
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-orange-400 rounded-full"
            animate={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-3xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="w-full"
          >
            <QuestionDisplay
              questionNumber={questionIndex + 1}
              questionText={currentQuestion.question_text}
              hint={currentQuestion.hint}
            />

            {!feedback && (
              <div className="mt-8">
                {currentQuestion.question_type === "multiple_choice" && (
                  <MultipleChoiceOptions
                    options={currentQuestion.options || []}
                    onSelect={submitAnswer}
                    disabled={answered}
                  />
                )}
                {currentQuestion.question_type === "true_false" && (
                  <TrueFalseButtons onSelect={submitAnswer} disabled={answered} />
                )}
                {currentQuestion.question_type === "fill_blank" && (
                  <FillBlankInput onSubmit={submitAnswer} disabled={answered} />
                )}
              </div>
            )}

            {feedback && (
              <AnswerFeedback
                isCorrect={feedback.is_correct}
                correctAnswer={feedback.correct_answer}
                explanation={feedback.explanation}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
