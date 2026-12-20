import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        user: { select: { user_id: true, name: true, email: true } },
        course: { select: { course_id: true, title: true, price: true } },
      },
      orderBy: { paid_at: "desc" },
    });
    res.json(payments);
  } catch (error) {
    console.error("GET PAYMENTS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch payments" });
  }
});

router.get("/user/:userId", async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.userId);
    if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });
    const payments = await prisma.payment.findMany({
      where: { user_id: userId },
      include: { course: { select: { course_id: true, title: true, price: true } } },
      orderBy: { paid_at: "desc" },
    });
    res.json(payments);
  } catch (error) {
    console.error("GET USER PAYMENTS ERROR:", error);
    res.status(500).json({ error: "Failed to fetch user payments" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { user_id, course_id, amount, currency, payment_method, status, transaction_id } = req.body;
    if (!user_id || !course_id || amount === undefined) {
      return res.status(400).json({ error: "user_id, course_id, and amount are required" });
    }

    // ការពារកុំឱ្យសិស្សបង្កើត Payment PENDING ស្ទួនលើវគ្គដដែល
    const existingPending = await prisma.payment.findFirst({
      where: {
        user_id: Number(user_id),
        course_id: Number(course_id),
        status: "PENDING",
      },
    });
    if (existingPending) {
      return res.status(409).json({
        error: "អ្នកមានសំណើបង់ប្រាក់កំពុងរង់ចាំការអនុម័ត (PENDING) សម្រាប់វគ្គនេះរួចហើយ។",
      });
    }

    const payment = await prisma.payment.create({
      data: {
        user_id: Number(user_id),
        course_id: Number(course_id),
        amount: Number(amount),
        currency: currency ?? "USD",
        payment_method: payment_method ?? "KHQR",
        status: status ?? "PENDING",
        transaction_id: transaction_id ?? null,
      },
    });
    res.status(201).json(payment);
  } catch (error: any) {
    if (error.code === "P2002") {
      return res.status(409).json({ error: "Transaction ID already exists" });
    }
    console.error("CREATE PAYMENT ERROR:", error);
    res.status(500).json({ error: "Failed to create payment" });
  }
});

router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid payment ID" });
    const { status, transaction_id } = req.body;

    const payment = await prisma.payment.update({
      where: { payment_id: id },
      data: { status, transaction_id },
    });

    // ពេល Admin ចុច Approve (status === "COMPLETED") → Auto-Enroll សិស្សភ្លាម
    if (status === "COMPLETED") {
      await prisma.enrollment.upsert({
        where: {
          user_id_course_id: {
            user_id: payment.user_id,
            course_id: payment.course_id,
          },
        },
        update: {},
        create: {
          user_id: payment.user_id,
          course_id: payment.course_id,
        },
      });
    }

    res.json(payment);
  } catch (error) {
    console.error("UPDATE PAYMENT ERROR:", error);
    res.status(500).json({ error: "Failed to update payment" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid payment ID" });
    const deleted = await prisma.payment.delete({ where: { payment_id: id } });
    res.json(deleted);
  } catch (error) {
    console.error("DELETE PAYMENT ERROR:", error);
    res.status(500).json({ error: "Failed to delete payment" });
  }
});

export default router;