import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const lessons = await prisma.lesson.findMany({
      include: { course: true },
      orderBy: { lesson_order: "asc" },
    });
    res.json(lessons);
  } catch (error) {
    console.error("GET LESSONS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch lessons" });
  }
});

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid lesson ID" });
    const lesson = await prisma.lesson.findUnique({
      where: { lesson_id: id },
      include: { course: true },
    });
    if (!lesson) return res.status(404).json({ error: "Lesson not found" });
    res.json(lesson);
  } catch (error) {
    console.error("GET LESSON ERROR:", error);
    res.status(500).json({ error: "Failed to fetch lesson" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { title, video_url, lesson_order, course_id } = req.body;
    if (!title || !course_id) {
      return res.status(400).json({ error: "Title and course_id are required" });
    }
    const lesson = await prisma.lesson.create({
      data: {
        title,
        video_url: video_url ?? "",
        lesson_order: Number(lesson_order) || 1,
        course_id: Number(course_id),
      },
    });
    res.status(201).json(lesson);
  } catch (error) {
    console.error("CREATE LESSON ERROR:", error);
    res.status(500).json({ error: "Failed to create lesson" });
  }
});

router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid lesson ID" });
    const { title, video_url, lesson_order, course_id } = req.body;
    const lesson = await prisma.lesson.update({
      where: { lesson_id: id },
      data: {
        title,
        video_url,
        lesson_order: lesson_order !== undefined ? Number(lesson_order) : undefined,
        course_id: course_id !== undefined ? Number(course_id) : undefined,
      },
    });
    res.json(lesson);
  } catch (error) {
    console.error("UPDATE LESSON ERROR:", error);
    res.status(500).json({ error: "Failed to update lesson" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid lesson ID" });
    const lesson = await prisma.lesson.delete({ where: { lesson_id: id } });
    res.json(lesson);
  } catch (error) {
    console.error("DELETE LESSON ERROR:", error);
    res.status(500).json({ error: "Failed to delete lesson" });
  }
});

router.get("/:id/quizzes", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid lesson ID" });
    const quizzes = await prisma.quiz.findMany({
      where: { lesson_id: id },
      include: { answers: true },
    });
    res.json(quizzes);
  } catch (error) {
    console.error("GET LESSON QUIZZES ERROR:", error);
    res.status(500).json({ error: "Failed to fetch quizzes" });
  }
});

export default router;
