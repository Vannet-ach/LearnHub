import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  try {
    const { lesson_id, question } = req.body;
    if (!lesson_id || !question) {
      return res.status(400).json({ error: "lesson_id and question are required" });
    }
    const data = await prisma.quiz.create({
      data: { lesson_id: Number(lesson_id), question },
    });
    res.status(201).json(data);
  } catch (error) {
    console.error("CREATE QUIZ ERROR:", error);
    res.status(500).json({ error: "Failed to create quiz" });
  }
});

router.get("/", async (_req: Request, res: Response) => {
  try {
    const data = await prisma.quiz.findMany({
      include: { lesson: true, answers: true },
    });
    res.json(data);
  } catch (error) {
    console.error("GET QUIZZES ERROR:", error);
    res.status(500).json({ error: "Failed to fetch quizzes" });
  }
});

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid quiz ID" });
    const data = await prisma.quiz.findUnique({
      where: { quiz_id: id },
      include: { lesson: true, answers: true },
    });
    if (!data) return res.status(404).json({ error: "Quiz not found" });
    res.json(data);
  } catch (error) {
    console.error("GET QUIZ ERROR:", error);
    res.status(500).json({ error: "Failed to fetch quiz" });
  }
});

router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid quiz ID" });
    const { question } = req.body;
    const data = await prisma.quiz.update({
      where: { quiz_id: id },
      data: { question },
    });
    res.json(data);
  } catch (error) {
    console.error("UPDATE QUIZ ERROR:", error);
    res.status(500).json({ error: "Failed to update quiz" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid quiz ID" });
    const data = await prisma.quiz.delete({ where: { quiz_id: id } });
    res.json(data);
  } catch (error) {
    console.error("DELETE QUIZ ERROR:", error);
    res.status(500).json({ error: "Failed to delete quiz" });
  }
});

router.get("/:id/answers", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid quiz ID" });
    const data = await prisma.answer.findMany({ where: { quiz_id: id } });
    res.json(data);
  } catch (error) {
    console.error("QUIZ ANSWERS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch answers" });
  }
});

export default router;
