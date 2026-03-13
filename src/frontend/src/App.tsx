import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import Layout from "./components/Layout";
import BooksPage from "./pages/BooksPage";
import DashboardPage from "./pages/DashboardPage";
import IssueBooksPage from "./pages/IssueBooksPage";
import LoginPage from "./pages/LoginPage";
import StudentsPage from "./pages/StudentsPage";

type Page = "dashboard" | "books" | "students" | "issues";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");

  useEffect(() => {
    const auth = localStorage.getItem("vlibrary_auth");
    if (auth === "true") {
      setIsLoggedIn(true);
    }
  }, []);

  if (!isLoggedIn) {
    return (
      <>
        <LoginPage onLogin={() => setIsLoggedIn(true)} />
        <Toaster richColors />
      </>
    );
  }

  return (
    <>
      <Layout
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onLogout={() => setIsLoggedIn(false)}
      >
        {currentPage === "dashboard" && <DashboardPage />}
        {currentPage === "books" && <BooksPage />}
        {currentPage === "students" && <StudentsPage />}
        {currentPage === "issues" && <IssueBooksPage />}
      </Layout>
      <Toaster richColors />
    </>
  );
}
