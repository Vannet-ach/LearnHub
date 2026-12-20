import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface Props { mode: "login" | "register"; children: ReactNode }

export default function AuthShell({ mode, children }: Props) {
  const login = mode === "login";
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#1b1b1b]">
      <div className={`w-full max-w-3xl md:min-h-[30rem] flex flex-col rounded-3xl overflow-hidden bg-white dark:bg-gray-900 shadow-2xl ${login ? "md:flex-row" : "md:flex-row-reverse"}`}>
        <div className="md:w-1/2 p-8 md:p-10 flex flex-col justify-center text-center [&_label]:sr-only [&_input]:bg-gray-100 [&_input]:border-transparent dark:[&_input]:bg-gray-800">
          {children}
        </div>
        <div key={mode} className={`md:w-1/2 p-10 flex flex-col items-center justify-center text-center text-white bg-indigo-600 rounded-3xl ${login ? "animate-from-left" : "animate-from-right"}`}>
          <h2 className="text-3xl font-bold">{login ? "Hello, student" : "Welcome back"}</h2>
          <p className="mt-3 text-sm">{login ? "Sign up now and start learning" : "Already have an account? Sign in"}</p>
          <Link to={login ? "/register" : "/login"} className="mt-6 px-10 py-2.5 rounded-lg border border-white text-xs font-bold hover:bg-white hover:text-indigo-700 transition">
            {login ? "SIGN UP" : "SIGN IN"}
          </Link>
        </div>
      </div>
    </div>
  );
}
