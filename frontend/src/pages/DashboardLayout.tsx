import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <main className="ml-0 pt-14 px-4 pb-6 sm:px-6 md:ml-56 md:pt-0 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
