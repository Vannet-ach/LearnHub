import { Router } from "express";
import type { Request, Response } from "express";
import crypto from "crypto";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const certificates = await prisma.certificate.findMany({
      include: {
        user: { select: { user_id: true, name: true, email: true } },
        course: { select: { course_id: true, title: true } },
      },
      orderBy: { issued_at: "desc" },
    });
    res.json(certificates);
  } catch (error) {
    console.error("GET CERTIFICATES ERROR:", error);
    res.status(500).json({ error: "Failed to fetch certificates" });
  }
});

router.get("/user/:userId", async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.userId);
    if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });
    const certificates = await prisma.certificate.findMany({
      where: { user_id: userId },
      include: { course: { select: { course_id: true, title: true, image_url: true } } },
      orderBy: { issued_at: "desc" },
    });
    res.json(certificates);
  } catch (error) {
    console.error("GET USER CERTIFICATES ERROR:", error);
    res.status(500).json({ error: "Failed to fetch user certificates" });
  }
});

router.post("/issue", async (req: Request, res: Response) => {
  try {
    const { user_id, course_id } = req.body;
    if (!user_id || !course_id) {
      return res.status(400).json({ error: "user_id and course_id are required" });
    }

    const existing = await prisma.certificate.findUnique({
      where: {
        user_id_course_id: {
          user_id: Number(user_id),
          course_id: Number(course_id),
        },
      },
    });
    if (existing) return res.json(existing);

    const code = `LH-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const certificate = await prisma.certificate.create({
      data: {
        user_id: Number(user_id),
        course_id: Number(course_id),
        certificate_code: code,
      },
      include: {
        user: { select: { user_id: true, name: true, email: true } },
        course: { select: { course_id: true, title: true } },
      },
    });
    res.status(201).json(certificate);
  } catch (error) {
    console.error("ISSUE CERTIFICATE ERROR:", error);
    res.status(500).json({ error: "Failed to issue certificate" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid certificate ID" });
    const deleted = await prisma.certificate.delete({ where: { certificate_id: id } });
    res.json(deleted);
  } catch (error) {
    console.error("DELETE CERTIFICATE ERROR:", error);
    res.status(500).json({ error: "Failed to delete certificate" });
  }
});

export default router;