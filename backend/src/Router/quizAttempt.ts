import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const attempts = await prisma.quizAttempt.findMany({
      include: {
        user: { select: { user_id: true, name: true, email: true } },
        answers: { include: { quiz: true, answer: true } },
      },
      orderBy: { attempted_at: "desc" },
    });
    res.json(attempts);
  } catch (error) {
    console.error("GET QUIZ ATTEMPTS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch quiz attempts" });
  }
});

router.get("/user/:userId", async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.userId);
    if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });
    const attempts = await prisma.quizAttempt.findMany({
      where: { user_id: userId },
      include: { answers: { include: { quiz: true, answer: true } } },
      orderBy: { attempted_at: "desc" },
    });
    res.json(attempts);
  } catch (error) {
    console.error("GET USER QUIZ ATTEMPTS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch user quiz attempts" });
  }
});

router.post("/submit", async (req: Request, res: Response) => {
  try {
    const { user_id, lesson_id, answers } = req.body as {
      user_id: number;
      lesson_id: number;
      answers: { quiz_id: number; answer_id: number }[];
    };

    if (!user_id || !lesson_id || !Array.isArray(answers)) {
      return res.status(400).json({ error: "user_id, lesson_id, and answers array are required" });
    }

    const total_quiz = await prisma.quiz.count({ where: { lesson_id: Number(lesson_id) } });
    const selectedAnswerIds = answers.map((a) => Number(a.answer_id));
    const dbAnswers = await prisma.answer.findMany({
      where: { answer_id: { in: selectedAnswerIds } },
    });
    const answerMap = new Map(dbAnswers.map((a) => [a.answer_id, a.is_correct]));

    let correctCount = 0;
    const attemptAnswersData = answers.map((item) => {
      const is_correct = Boolean(answerMap.get(Number(item.answer_id)));
      if (is_correct) correctCount++;
      return {
        quiz_id: Number(item.quiz_id),
        answer_id: Number(item.answer_id),
        is_correct,
      };
    });

    const score = total_quiz > 0 ? Math.round((correctCount / total_quiz) * 100) : 0;
    const passed = score >= 60;

    const attempt = await prisma.quizAttempt.create({
      data: {
        user_id: Number(user_id),
        lesson_id: Number(lesson_id),
        score,
        total_quiz,
        passed,
        answers: {
          create: attemptAnswersData,
        },
      },
      include: { answers: { include: { quiz: true, answer: true } } },
    });

    res.status(201).json(attempt);
  } catch (error) {
    console.error("SUBMIT QUIZ ATTEMPT ERROR:", error);
    res.status(500).json({ error: "Failed to submit quiz attempt" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid attempt ID" });
    const deleted = await prisma.quizAttempt.delete({ where: { attempt_id: id } });
    res.json(deleted);
  } catch (error) {
    console.error("DELETE QUIZ ATTEMPT ERROR:", error);
    res.status(500).json({ error: "Failed to delete quiz attempt" });
  }
});

export default router;