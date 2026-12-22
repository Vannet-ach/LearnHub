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

// ១. អនុញ្ញាតឱ្យទាំង localhost និងគ្រប់ Vercel URL (Production & Preview) ភ្ជាប់មកបាន
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://learn-hub-sg7j.vercel.app",
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      // អនុញ្ញាត Postman/curl (គ្មាន origin), allowedOrigins, ឬគ្រប់ *.vercel.app
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith(".vercel.app")
      ) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/", (_req: Request, res: Response) => res.send("✅ Server is running"));

// ២. ភ្ជាប់ Routes ដោយមាន /api នៅខាងមុខ (ត្រូវគ្នាជាមួយ VITE_API_URL)
const apiRouter = express.Router();
apiRouter.use("/users", usersRouter);
apiRouter.use("/courses", coursesRouter);
apiRouter.use("/lessons", lessonsRouter);
apiRouter.use("/enrollments", enrollmentsRouter);
apiRouter.use("/progress", progressRouter);
apiRouter.use("/quizzes", quizzesRouter);
apiRouter.use("/answers", answersRouter);
apiRouter.use("/upload", uploadRouter);
apiRouter.use("/categories", categoriesRouter);
apiRouter.use("/quiz-attempts", quizAttemptsRouter);
apiRouter.use("/reviews", reviewsRouter);
apiRouter.use("/certificates", certificatesRouter);
apiRouter.use("/payments", paymentsRouter);

app.use("/api", apiRouter);
// ទុកផ្លូវដើមផង ការពារករណីកូដចាស់ហៅដោយគ្មាន /api
app.use("/", apiRouter);

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled Error:", err);
  res.status(500).json({ error: "Internal Server Error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});