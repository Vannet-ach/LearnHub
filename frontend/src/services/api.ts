import axios from "axios";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  Course,
  User,
  Enrollment,
  Progress,
  Lesson,
  Quiz,
  Answer,
  Category,
  QuizAttempt,
  SubmitQuizPayload,
  Review,
  Certificate,
  Payment,
} from "../types";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const apiBaseUrl = configuredApiUrl
  ? configuredApiUrl.replace(/\/+$/, "")
  : "/api";

const api = axios.create({
  baseURL: apiBaseUrl,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLoginRequest = err.config?.url?.includes("/users/login");
    if (err.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (payload: LoginPayload) => api.post<AuthResponse>("/users/login", payload),
  register: (payload: RegisterPayload) =>
    api.post<User>("/users/register", { ...payload, role: payload.role ?? "USER" }),
};

export const usersApi = {
  getAll: () => api.get<User[]>("/users"),
  getById: (id: number) => api.get<User>(`/users/${id}`),
  update: (id: number, data: Partial<User>) => api.put<User>(`/users/${id}`, data),
  delete: (id: number) => api.delete<User>(`/users/${id}`),
};

export const coursesApi = {
  getAll: () => api.get<Course[]>("/courses"),
  getById: (id: number) => api.get<Course>(`/courses/${id}`),
  create: (data: Partial<Course>) => api.post<Course>("/courses", data),
  update: (id: number, data: Partial<Course>) => api.put<Course>(`/courses/${id}`, data),
  delete: (id: number) => api.delete<Course>(`/courses/${id}`),
  getLessons: (id: number) => api.get<Lesson[]>(`/courses/${id}/lessons`),
};

export const lessonsApi = {
  getAll: () => api.get<Lesson[]>("/lessons"),
  getById: (id: number) => api.get<Lesson>(`/lessons/${id}`),
  create: (data: Partial<Lesson>) => api.post<Lesson>("/lessons", data),
  update: (id: number, data: Partial<Lesson>) => api.put<Lesson>(`/lessons/${id}`, data),
  delete: (id: number) => api.delete<Lesson>(`/lessons/${id}`),
  getQuizzes: (id: number) => api.get<Quiz[]>(`/lessons/${id}/quizzes`),
};

export const enrollmentsApi = {
  getAll: () => api.get<Enrollment[]>("/enrollments"),
  getById: (id: number) => api.get<Enrollment>(`/enrollments/${id}`),
  enroll: (user_id: number, course_id: number) =>
    api.post<Enrollment>("/enrollments", { user_id, course_id }),
  update: (id: number, data: Partial<Enrollment>) =>
    api.put<Enrollment>(`/enrollments/${id}`, data),
  delete: (id: number) => api.delete<Enrollment>(`/enrollments/${id}`),
  getByUser: (userId: number) => api.get<Enrollment[]>(`/enrollments/user/${userId}`),
};

export const progressApi = {
  getAll: () => api.get<Progress[]>("/progress"),
  getById: (id: number) => api.get<Progress>(`/progress/${id}`),
  create: (data: Partial<Progress>) => api.post<Progress>("/progress", data),
  update: (id: number, data: Partial<Progress>) => api.put<Progress>(`/progress/${id}`, data),
  delete: (id: number) => api.delete<Progress>(`/progress/${id}`),
  getByUser: (userId: number) => api.get<Progress[]>(`/progress/user/${userId}`),
};

export const quizzesApi = {
  getAll: () => api.get<Quiz[]>("/quizzes"),
  getById: (id: number) => api.get<Quiz>(`/quizzes/${id}`),
  create: (data: Partial<Quiz>) => api.post<Quiz>("/quizzes", data),
  update: (id: number, data: Partial<Quiz>) => api.put<Quiz>(`/quizzes/${id}`, data),
  delete: (id: number) => api.delete<Quiz>(`/quizzes/${id}`),
  getAnswers: (id: number) => api.get<Answer[]>(`/quizzes/${id}/answers`),
};

export const answersApi = {
  getAll: () => api.get<Answer[]>("/answers"),
  getById: (id: number) => api.get<Answer>(`/answers/${id}`),
  create: (data: Partial<Answer>) => api.post<Answer>("/answers", data),
  update: (id: number, data: Partial<Answer>) => api.put<Answer>(`/answers/${id}`, data),
  delete: (id: number) => api.delete<Answer>(`/answers/${id}`),
  getByQuiz: (quizId: number) => api.get<Answer[]>(`/answers/quiz/${quizId}`),
};

// ==========================================
// NEW APIs (Categories, QuizAttempts, Reviews, Certificates, Payments)
// ==========================================

export const categoriesApi = {
  getAll: () => api.get<Category[]>("/categories"),
  getById: (id: number) => api.get<Category>(`/categories/${id}`),
  create: (data: { name: string; description?: string }) =>
    api.post<Category>("/categories", data),
  update: (id: number, data: { name?: string; description?: string }) =>
    api.put<Category>(`/categories/${id}`, data),
  delete: (id: number) => api.delete<Category>(`/categories/${id}`),
};

export const quizAttemptsApi = {
  getAll: () => api.get<QuizAttempt[]>("/quiz-attempts"),
  getByUser: (userId: number) => api.get<QuizAttempt[]>(`/quiz-attempts/user/${userId}`),
  submit: (payload: SubmitQuizPayload) =>
    api.post<QuizAttempt>("/quiz-attempts/submit", payload),
  delete: (id: number) => api.delete<QuizAttempt>(`/quiz-attempts/${id}`),
};

export const reviewsApi = {
  getAll: () => api.get<Review[]>("/reviews"),
  getByCourse: (courseId: number) => api.get<Review[]>(`/reviews/course/${courseId}`),
  save: (data: { user_id: number; course_id: number; rating: number; comment?: string }) =>
    api.post<Review>("/reviews", data),
  delete: (id: number) => api.delete<Review>(`/reviews/${id}`),
};

export const certificatesApi = {
  getAll: () => api.get<Certificate[]>("/certificates"),
  getByUser: (userId: number) => api.get<Certificate[]>(`/certificates/user/${userId}`),
  issue: (user_id: number, course_id: number) =>
    api.post<Certificate>("/certificates/issue", { user_id, course_id }),
  delete: (id: number) => api.delete<Certificate>(`/certificates/${id}`),
};

export const paymentsApi = {
  getAll: () => api.get<Payment[]>("/payments"),
  getByUser: (userId: number) => api.get<Payment[]>(`/payments/user/${userId}`),
  create: (data: {
    user_id: number;
    course_id: number;
    amount: number;
    currency?: string;
    payment_method?: string;
    status?: string;
    transaction_id?: string | null;
  }) => api.post<Payment>("/payments", data),
  update: (id: number, data: { status?: string; transaction_id?: string | null }) =>
    api.put<Payment>(`/payments/${id}`, data),
  delete: (id: number) => api.delete<Payment>(`/payments/${id}`),
};

export const uploadApi = {
  image: async (file: File): Promise<string> => {
    const form = new FormData();
    form.append("image", file);
    const res = await api.post<{ url: string }>("/upload/image", form);
    return res.data.url;
  },

  video: async (file: File, onProgress?: (pct: number) => void): Promise<string> => {
    const form = new FormData();
    form.append("video", file);
    const res = await api.post<{ url: string }>("/upload/video", form, {
      timeout: 30 * 60 * 1000,
      onUploadProgress: (event) => {
        if (onProgress && event.total) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
    });
    return res.data.url;
  },
};

export default api;