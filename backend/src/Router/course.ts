import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const courses = await prisma.course.findMany({
      include: {
        user: { select: { user_id: true, name: true, email: true, role: true } },
        category: true,
        lessons: true,
      },
    });
    res.json(courses);
  } catch (error) {
    console.error("GET COURSES ERROR:", error);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid course ID" });
    const course = await prisma.course.findUnique({
      where: { course_id: id },
      include: {
        user: { select: { user_id: true, name: true, email: true, role: true } },
        category: true,
        lessons: true,
      },
    });
    if (!course) return res.status(404).json({ error: "Course not found" });
    res.json(course);
  } catch (error) {
    console.error("GET COURSE ERROR:", error);
    res.status(500).json({ error: "Failed to fetch course" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { title, description, image_url, price, category_id, user_id } = req.body;
    if (!title || !user_id) {
      return res.status(400).json({ error: "Title and user_id are required" });
    }
    const numericPrice = Number(price ?? 0);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ error: "Price must be a non-negative number" });
    }
    const numericCategoryId =
      category_id === null || category_id === "" || category_id === undefined
        ? null
        : Number(category_id);
    if (numericCategoryId !== null && (!Number.isInteger(numericCategoryId) || numericCategoryId < 1)) {
      return res.status(400).json({ error: "Invalid category ID" });
    }
    const course = await prisma.course.create({
      data: {
        title,
        description: description ?? "",
        image_url: image_url ?? "",
        price: numericPrice,
        category_id: numericCategoryId,
        user_id: Number(user_id),
      },
      include: { category: true, lessons: true },
    });
    res.status(201).json(course);
  } catch (error) {
    console.error("CREATE COURSE ERROR:", error);
    res.status(500).json({ error: "Failed to create course" });
  }
});

router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid course ID" });
    const { title, description, image_url, price, category_id } = req.body;
    if (price !== undefined) {
      const numericPrice = Number(price);
      if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ error: "Price must be a non-negative number" });
      }
    }
    let numericCategoryId: number | null | undefined;
    if (category_id !== undefined) {
      numericCategoryId =
        category_id === null || category_id === ""
          ? null
          : Number(category_id);
      if (
        numericCategoryId !== null &&
        (!Number.isInteger(numericCategoryId) || numericCategoryId < 1)
      ) {
        return res.status(400).json({ error: "Invalid category ID" });
      }
    }
    const course = await prisma.course.update({
      where: { course_id: id },
      data: {
        title,
        description,
        image_url,
        ...(price !== undefined ? { price: Number(price) } : {}),
        ...(numericCategoryId !== undefined ? { category_id: numericCategoryId } : {}),
      },
      include: { category: true, lessons: true },
    });
    res.json(course);
  } catch (error) {
    console.error("UPDATE COURSE ERROR:", error);
    res.status(500).json({ error: "Failed to update course" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid course ID" });
    const course = await prisma.course.delete({ where: { course_id: id } });
    res.json(course);
  } catch (error) {
    console.error("DELETE COURSE ERROR:", error);
    res.status(500).json({ error: "Failed to delete course" });
  }
});

router.get("/:id/lessons", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid course ID" });
    const lessons = await prisma.lesson.findMany({
      where: { course_id: id },
      orderBy: { lesson_order: "asc" },
    });
    res.json(lessons);
  } catch (error) {
    console.error("GET COURSE LESSONS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch lessons" });
  }
});

export default router;
