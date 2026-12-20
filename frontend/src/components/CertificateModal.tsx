import { btnPrimary, btnGhost } from "../styles";

interface CertificateModalProps {
  studentName: string;
  courseTitle: string;
  certificateCode: string;
  issuedAt: string;
  onClose: () => void;
}

export default function CertificateModal({
  studentName,
  courseTitle,
  certificateCode,
  issuedAt,
  onClose,
}: CertificateModalProps) {
  const formattedDate = new Date(issuedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl space-y-4">
        {/* Printable Certificate Canvas */}
        <div
          id="certificate-print-area"
          className="relative w-full aspect-[1.414/1] bg-linear-to-r from-[#cfe5f8] via-[#f2f8fd] to-white shadow-2xl overflow-hidden text-slate-900 select-none"
        >
          {/* Decorative Top-Right Geometric Shapes */}
          <div className="pointer-events-none absolute -top-24 right-24 w-56 h-56 rounded-[3rem] rotate-45 bg-[#d9eaf8]/70" />
          <div className="pointer-events-none absolute -top-20 -right-10 w-64 h-64 rounded-[3.2rem] rotate-45 bg-linear-to-bl from-[#4a90d2]/75 to-[#8ec1eb]/45" />
          <div className="pointer-events-none absolute top-12 -right-24 w-48 h-48 rounded-[2.5rem] rotate-45 bg-[#b8d8f3]/60" />

          {/* Decorative Bottom-Left Geometric Shapes */}
          <div className="pointer-events-none absolute -bottom-16 -left-16 w-44 h-44 rounded-[2.8rem] rotate-12 bg-[#4b92d4]/80" />
          <div className="pointer-events-none absolute -bottom-24 -left-10 w-44 h-36 rounded-[2.5rem] -rotate-12 bg-[#125eb3]/90" />

          {/* Main Content */}
          <div className="relative z-10 h-full flex flex-col justify-between px-10 sm:px-16 py-8 sm:py-12">
            {/* Top Brand Header */}
            <div className="flex items-center gap-2.5">
              {/* Two-diamond logo mark */}
              <div className="flex items-center">
                <span className="w-3.5 h-3.5 bg-slate-900 rotate-45 inline-block rounded-[2px]" />
                <span className="w-3.5 h-3.5 bg-slate-900 rotate-45 inline-block -ml-1 rounded-[2px]" />
              </div>
              <span className="text-xs sm:text-sm tracking-[0.15em] uppercase text-slate-700">
                LEARN<strong className="font-extrabold text-slate-900">HUB</strong>
              </span>
            </div>

            {/* Middle Section: Title + Award Badge */}
            <div className="flex items-start justify-between gap-6 my-auto">
              <div className="space-y-2 sm:space-y-3 max-w-xl">
                <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#1e48d5] leading-none">
                  Certificate
                </h1>
                <div className="space-y-0.5 pt-1">
                  <p className="text-xs sm:text-sm font-bold tracking-[0.16em] uppercase text-slate-900">
                    OF ACHIEVEMENT
                  </p>
                  <p className="text-[10px] sm:text-xs tracking-[0.14em] uppercase text-slate-500">
                    THIS CERTIFICATE IS PRESENTED TO
                  </p>
                </div>

                {/* Student Name */}
                <h2 className="text-2xl sm:text-4xl font-bold text-[#1e48d5] pt-3 sm:pt-5">
                  {studentName}
                </h2>

                {/* Course Title & Description */}
                <div className="pt-2 sm:pt-3 space-y-1.5">
                  <p className="text-xs sm:text-sm font-bold text-slate-800">
                    For successfully completing {courseTitle}
                  </p>
                  <p className="text-[11px] sm:text-xs leading-relaxed text-slate-500 max-w-md">
                    In recognition of dedication, hard work, and mastery of all
                    course lessons and assessments on the LearnHub E-Learning
                    Platform.
                  </p>
                </div>
              </div>

              {/* Right Side: BEST AWARD Ribbon Badge */}
              <div className="hidden sm:flex flex-col items-center shrink-0 pt-2 pr-4">
                <div className="relative flex flex-col items-center">
                  {/* Ribbons */}
                  <div className="absolute -bottom-8 flex gap-2">
                    <div className="w-6 h-12 bg-linear-to-b from-[#6ab0eb] to-[#b5dcfb] rotate-18 rounded-b-sm" />
                    <div className="w-6 h-12 bg-linear-to-b from-[#6ab0eb] to-[#b5dcfb] -rotate-18 rounded-b-sm" />
                  </div>
                  {/* Outer Scalloped/Ring Circle */}
                  <div className="relative z-10 w-32 h-32 rounded-full bg-linear-to-b from-[#8cc5f5] via-[#4a95dc] to-[#7cbef4] p-2 shadow-lg flex items-center justify-center">
                    <div className="w-full h-full rounded-full bg-white p-1 flex items-center justify-center">
                      <div className="w-full h-full rounded-full border-2 border-[#4a95dc] bg-linear-to-b from-[#eef6fd] to-[#d9ebfa] flex flex-col items-center justify-center text-center">
                        <span className="text-[10px] tracking-widest text-[#1e48d5]">
                          ★ ★ ★
                        </span>
                        <span className="text-lg font-extrabold leading-none text-[#1e48d5] mt-0.5">
                          BEST
                        </span>
                        <span className="text-xs font-semibold tracking-wider text-slate-600">
                          AWARD
                        </span>
                        <span className="text-[10px] tracking-widest text-[#1e48d5] mt-0.5">
                          ★ ★ ★
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Footer: Date, Code, Signature */}
            <div className="flex items-end justify-between gap-4 pt-4">
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-bold uppercase tracking-wide text-slate-900">
                  {formattedDate}
                </p>
                <div className="w-36 border-t border-slate-400 pt-1 flex flex-col">
                  <span className="text-[10px] tracking-[0.18em] uppercase text-slate-500">
                    DATE
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5">
                    ID: {certificateCode}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-center">
                {/* Stylized Signature SVG */}
                <svg
                  viewBox="0 0 180 60"
                  className="w-32 sm:w-40 h-10 sm:h-12 text-slate-800 -mb-1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 44 C26 10, 42 8, 36 38 C32 54, 48 18, 54 34 C58 44, 68 24, 72 36 C78 48, 92 26, 108 32 C122 36, 145 30, 165 30" />
                </svg>
                <div className="w-40 sm:w-44 border-t border-slate-400 pt-1 text-center">
                  <span className="text-[10px] tracking-[0.18em] uppercase text-slate-500">
                    SIGNATURE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons (hidden when printing) */}
        <div className="flex gap-3 print:hidden">
          <button onClick={onClose} className={btnGhost + " flex-1 bg-white dark:bg-gray-900"}>
            Close
          </button>
          <button
            onClick={() => window.print()}
            className={btnPrimary + " flex-1"}
          >
            🖨️ Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}