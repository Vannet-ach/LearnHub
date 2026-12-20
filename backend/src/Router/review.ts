import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const reviews = await prisma.review.findMany({
      include: {
        user: { select: { user_id: true, name: true, email: true } },
        course: { select: { course_id: true, title: true } },
      },
      orderBy: { created_at: "desc" },
    });
    res.json(reviews);
  } catch (error) {
    console.error("GET REVIEWS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

router.get("/course/:courseId", async (req: Request, res: Response) => {
  try {
    const courseId = Number(req.params.courseId);
    if (isNaN(courseId)) return res.status(400).json({ error: "Invalid course ID" });
    const reviews = await prisma.review.findMany({
      where: { course_id: courseId },
      include: { user: { select: { user_id: true, name: true } } },
      orderBy: { created_at: "desc" },
    });
    res.json(reviews);
  } catch (error) {
    console.error("GET COURSE REVIEWS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch course reviews" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { user_id, course_id, rating, comment } = req.body;
    const numericRating = Number(rating);
    if (!user_id || !course_id || isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: "user_id, course_id, and rating (1-5) are required" });
    }
    const review = await prisma.review.upsert({
      where: {
        user_id_course_id: {
          user_id: Number(user_id),
          course_id: Number(course_id),
        },
      },
      update: { rating: numericRating, comment: comment ?? "" },
      create: {
        user_id: Number(user_id),
        course_id: Number(course_id),
        rating: numericRating,
        comment: comment ?? "",
      },
    });
    res.status(201).json(review);
  } catch (error) {
    console.error("CREATE REVIEW ERROR:", error);
    res.status(500).json({ error: "Failed to save review" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid review ID" });
    const deleted = await prisma.review.delete({ where: { review_id: id } });
    res.json(deleted);
  } catch (error) {
    console.error("DELETE REVIEW ERROR:", error);
    res.status(500).json({ error: "Failed to delete review" });
  }
});

export default router;