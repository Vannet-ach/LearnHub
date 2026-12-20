import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const data = await prisma.enrollment.findMany({
      include: {
        user: { select: { user_id: true, name: true, email: true, role: true } },
        course: true,
      },
    });
    res.json(data);
  } catch (error) {
    console.error("GET ENROLLMENTS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch enrollments" });
  }
});

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid enrollment ID" });
    const data = await prisma.enrollment.findUnique({
      where: { enrollment_id: id },
      include: {
        user: { select: { user_id: true, name: true, email: true, role: true } },
        course: true,
      },
    });
    if (!data) return res.status(404).json({ error: "Enrollment not found" });
    res.json(data);
  } catch (error) {
    console.error("GET ENROLLMENT ERROR:", error);
    res.status(500).json({ error: "Failed to fetch enrollment" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { user_id, course_id } = req.body;
    if (!user_id || !course_id) {
      return res.status(400).json({ error: "user_id and course_id are required" });
    }

    const course = await prisma.course.findUnique({
      where: { course_id: Number(course_id) },
    });
    if (!course) return res.status(404).json({ error: "Course not found" });

    // បើវគ្គសិក្សាមានតម្លៃ (> 0) ត្រូវពិនិត្យថាបានបង់លុយ COMPLETED ហើយឬនៅ
    if (Number(course.price) > 0) {
      const paid = await prisma.payment.findFirst({
        where: {
          user_id: Number(user_id),
          course_id: Number(course_id),
          status: "COMPLETED",
        },
      });
      if (!paid) {
        return res.status(402).json({
          error: "សូមបង់ប្រាក់សម្រាប់វគ្គសិក្សានេះជាមុនសិន។",
        });
      }
    }

    const data = await prisma.enrollment.upsert({
      where: {
        user_id_course_id: {
          user_id: Number(user_id),
          course_id: Number(course_id),
        },
      },
      update: {},
      create: { user_id: Number(user_id), course_id: Number(course_id) },
    });
    res.status(201).json(data);
  } catch (error) {
    console.error("CREATE ENROLLMENT ERROR:", error);
    res.status(500).json({ error: "Failed to create enrollment" });
  }
});

router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid enrollment ID" });
    const { user_id, course_id } = req.body;
    const data = await prisma.enrollment.update({
      where: { enrollment_id: id },
      data: { user_id: Number(user_id), course_id: Number(course_id) },
    });
    res.json(data);
  } catch (error) {
    console.error("UPDATE ENROLLMENT ERROR:", error);
    res.status(500).json({ error: "Failed to update enrollment" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid enrollment ID" });
    const data = await prisma.enrollment.delete({ where: { enrollment_id: id } });
    res.json(data);
  } catch (error) {
    console.error("DELETE ENROLLMENT ERROR:", error);
    res.status(500).json({ error: "Failed to delete enrollment" });
  }
});

router.get("/user/:userId", async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.userId);
    if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });
    const data = await prisma.enrollment.findMany({
      where: { user_id: userId },
      include: { course: true },
    });
    res.json(data);
  } catch (error) {
    console.error("USER ENROLLMENTS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch user enrollments" });
  }
});

export default router;