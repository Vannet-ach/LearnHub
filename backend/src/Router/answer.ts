import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const data = await prisma.answer.findMany({ include: { quiz: true } });
    res.json(data);
  } catch (error) {
    console.error("GET ANSWERS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch answers" });
  }
});

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid answer ID" });
    const data = await prisma.answer.findUnique({
      where: { answer_id: id },
      include: { quiz: true },
    });
    if (!data) return res.status(404).json({ error: "Answer not found" });
    res.json(data);
  } catch (error) {
    console.error("GET ANSWER ERROR:", error);
    res.status(500).json({ error: "Failed to fetch answer" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { quiz_id, answer, is_correct } = req.body;
    if (!quiz_id || !answer) {
      return res.status(400).json({ error: "quiz_id and answer are required" });
    }
    const data = await prisma.answer.create({
      data: {
        quiz_id: Number(quiz_id),
        answer,
        is_correct: Boolean(is_correct),
      },
    });
    res.status(201).json(data);
  } catch (error) {
    console.error("CREATE ANSWER ERROR:", error);
    res.status(500).json({ error: "Failed to create answer" });
  }
});

router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid answer ID" });
    const { answer, is_correct } = req.body;
    const data = await prisma.answer.update({
      where: { answer_id: id },
      data: {
        answer,
        is_correct: is_correct !== undefined ? Boolean(is_correct) : undefined,
      },
    });
    res.json(data);
  } catch (error) {
    console.error("UPDATE ANSWER ERROR:", error);
    res.status(500).json({ error: "Failed to update answer" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid answer ID" });
    const data = await prisma.answer.delete({ where: { answer_id: id } });
    res.json(data);
  } catch (error) {
    console.error("DELETE ANSWER ERROR:", error);
    res.status(500).json({ error: "Failed to delete answer" });
  }
});

router.get("/quiz/:quizId", async (req: Request, res: Response) => {
  try {
    const quizId = Number(req.params.quizId);
    if (isNaN(quizId)) return res.status(400).json({ error: "Invalid quiz ID" });
    const data = await prisma.answer.findMany({ where: { quiz_id: quizId } });
    res.json(data);
  } catch (error) {
    console.error("QUIZ ANSWERS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch quiz answers" });
  }
});

export default router;
