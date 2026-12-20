import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const progress = await prisma.progress.findMany({
      include: {
        user: { select: { user_id: true, name: true, email: true, role: true } },
        lesson: true,
      },
    });
    res.json(progress);
  } catch (error) {
    console.error("GET PROGRESS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch progress" });
  }
});

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid progress ID" });
    const progress = await prisma.progress.findUnique({
      where: { progress_id: id },
      include: {
        user: { select: { user_id: true, name: true, email: true, role: true } },
        lesson: true,
      },
    });
    if (!progress) return res.status(404).json({ error: "Progress not found" });
    res.json(progress);
  } catch (error) {
    console.error("GET PROGRESS BY ID ERROR:", error);
    res.status(500).json({ error: "Failed to fetch progress" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { user_id, lesson_id, status } = req.body;
    if (!user_id || !lesson_id) {
      return res.status(400).json({ error: "user_id and lesson_id are required" });
    }
    const progress = await prisma.progress.create({
      data: {
        user_id: Number(user_id),
        lesson_id: Number(lesson_id),
        status: status || "COMPLETED",
      },
    });
    res.status(201).json(progress);
  } catch (error) {
    console.error("CREATE PROGRESS ERROR:", error);
    res.status(500).json({ error: "Failed to create progress" });
  }
});

router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid progress ID" });
    const { status } = req.body;
    const progress = await prisma.progress.update({
      where: { progress_id: id },
      data: { status },
    });
    res.json(progress);
  } catch (error) {
    console.error("UPDATE PROGRESS ERROR:", error);
    res.status(500).json({ error: "Failed to update progress" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid progress ID" });
    const progress = await prisma.progress.delete({ where: { progress_id: id } });
    res.json(progress);
  } catch (error) {
    console.error("DELETE PROGRESS ERROR:", error);
    res.status(500).json({ error: "Failed to delete progress" });
  }
});

router.get("/user/:userId", async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.userId);
    if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });
    const progress = await prisma.progress.findMany({
      where: { user_id: userId },
      include: { lesson: true },
    });
    res.json(progress);
  } catch (error) {
    console.error("USER PROGRESS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch user progress" });
  }
});

export default router;
