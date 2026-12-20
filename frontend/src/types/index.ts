export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: "USER" | "ADMIN";
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface User {
  user_id: number;
  name: string;
  email: string;
  password?: string;
  role: "USER" | "ADMIN" | "user" | "admin";
}

export interface Category {
  category_id: number;
  name: string;
  description: string;
  courses?: Course[];
}

export interface Course {
  course_id: number;
  title: string;
  description: string;
  image_url?: string;
  price?: number | string;
  user_id: number;
  category_id?: number | null;
  user?: User;
  category?: Category | null;
  lessons?: Lesson[];
  enrollments?: Enrollment[];
  reviews?: Review[];
  certificates?: Certificate[];
  payments?: Payment[];
}

export interface Lesson {
  lesson_id: number;
  title: string;
  video_url: string;
  lesson_order: number;
  course_id: number;
  course?: Course;
  quizzes?: Quiz[];
  progress?: Progress[];
}

export interface Enrollment {
  enrollment_id: number;
  user_id: number;
  course_id: number;
  enrolled_at: string;
  user?: User;
  course?: Course;
}

export interface Progress {
  progress_id: number;
  user_id: number;
  lesson_id: number;
  status: string;
  user?: User;
  lesson?: Lesson;
}

export interface Quiz {
  quiz_id: number;
  lesson_id: number;
  question: string;
  lesson?: Lesson;
  answers?: Answer[];
}

export interface Answer {
  answer_id: number;
  quiz_id: number;
  answer: string;
  is_correct: boolean;
  quiz?: Quiz;
}

// ==========================================
// NEW INTERFACES (តារាងថ្មីទាំង 6)
// ==========================================

export interface QuizAttemptAnswer {
  id: number;
  attempt_id: number;
  quiz_id: number;
  answer_id: number;
  is_correct: boolean;
  quiz?: Quiz;
  answer?: Answer;
}

export interface QuizAttempt {
  attempt_id: number;
  user_id: number;
  lesson_id: number;
  score: number;
  total_quiz: number;
  passed: boolean;
  attempted_at: string;
  user?: Pick<User, "user_id" | "name" | "email">;
  answers?: QuizAttemptAnswer[];
}

export interface SubmitQuizPayload {
  user_id: number;
  lesson_id: number;
  answers: { quiz_id: number; answer_id: number }[];
}

export interface Review {
  review_id: number;
  user_id: number;
  course_id: number;
  rating: number;
  comment: string;
  created_at: string;
  user?: Pick<User, "user_id" | "name" | "email">;
  course?: Pick<Course, "course_id" | "title">;
}

export interface Certificate {
  certificate_id: number;
  user_id: number;
  course_id: number;
  certificate_code: string;
  issued_at: string;
  user?: Pick<User, "user_id" | "name" | "email">;
  course?: Pick<Course, "course_id" | "title" | "image_url">;
}

export interface Payment {
  payment_id: number;
  user_id: number;
  course_id: number;
  amount: number | string;
  currency: string;
  payment_method: string;
  status: "PENDING" | "COMPLETED" | "FAILED" | string;
  transaction_id?: string | null;
  paid_at: string;
  user?: Pick<User, "user_id" | "name" | "email">;
  course?: Pick<Course, "course_id" | "title" | "price">;
}