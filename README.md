# LearnHub — Full-Stack (Front-End & Back-End Fixed)

## រចនាសម្ព័ន្ធថត (Folder Structure)
- `backend/` — Back-End ពេញលេញ (`Server.ts`, `lib/prisma.ts`, `middleware/auth.ts`, `Router/*.ts` ទាំង ៨, `types/prisma-config.d.ts`, `.env.example`)
- `frontend/` — Front-End ទាំងអស់ដែលបានកែសម្រួលរួច (`index.html`, `src/App.tsx`, `src/main.tsx`, `src/index.css`, `src/styles.ts`, `src/types/index.ts`, `src/context/*`, `src/services/api.ts`, `src/components/*`, `src/pages/LoginPage.tsx`, `RegisterPage.tsx`, `DashboardLayout.tsx`, និង `src/pages/admin/*`)
- `prisma/schema.prisma` — រចនាសម្ព័ន្ធ Database ដែលបានបន្ថែម `onDelete: Cascade` និង `@@unique`
- `.gitignore` — ការពារកុំឱ្យជាប់ `node_modules/`, `dist/`, `.env`, និង `uploads/`

## ចំណាំ
ទំព័រសិស្ស (`src/pages/user/*`: `UserDashboard.tsx`, `CoursesPage.tsx`, `LessonPage.tsx`, `UserProgress.tsx`) មិនទាន់ត្រូវបានផ្ញើមកទេ ដូច្នេះសូមរក្សាទុកថត `src/pages/user/` ដើមរបស់អ្នក។
