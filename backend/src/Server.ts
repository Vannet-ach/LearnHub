import express from "express";
import cors from "cors";
import path from "path";
import type { Request, Response, NextFunction } from "express";
import usersRouter from "./Router/user.js";
import coursesRouter from "./Router/course.js";
import lessonsRouter from "./Router/lesson.js";
import enrollmentsRouter from "./Router/enrollment.js";
import progressRouter from "./Router/progress.js";
import quizzesRouter from "./Router/quiz.js";
import answersRouter from "./Router/answer.js";
import uploadRouter from "./Router/upload.js";
// Routers ថ្មីទាំង 5
import categoriesRouter from "./Router/category.js";
import quizAttemptsRouter from "./Router/quizAttempt.js";
import reviewsRouter from "./Router/review.js";
import certificatesRouter from "./Router/certificate.js";
import paymentsRouter from "./Router/payment.js";

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/", (_req: Request, res: Response) => res.send("✅ Server is running"));

app.use("/users", usersRouter);
app.use("/courses", coursesRouter);
app.use("/lessons", lessonsRouter);
app.use("/enrollments", enrollmentsRouter);
app.use("/progress", progressRouter);
app.use("/quizzes", quizzesRouter);
app.use("/answers", answersRouter);
app.use("/upload", uploadRouter);
// ចុះឈ្មោះ Routes ថ្មីទាំង 5
app.use("/categories", categoriesRouter);
app.use("/quiz-attempts", quizAttemptsRouter);
app.use("/reviews", reviewsRouter);
app.use("/certificates", certificatesRouter);
app.use("/payments", paymentsRouter);

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled Error:", err);
  res.status(500).json({ error: "Internal Server Error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});