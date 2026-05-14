import { createBrowserRouter } from "react-router";
import { Login } from "./components/Login";
import { Layout } from "./components/Layout";
import { Dashboard } from "./components/Dashboard";
import { StudentCourses } from "./components/StudentCourses";
import { StudentGrades } from "./components/StudentGrades";
import { NotFound } from "./components/NotFound"; // <-- 1. Import your new error page

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
    errorElement: <NotFound /> // <-- Catch errors on the login page
  },
  {
    path: "/dashboard",
    element: <Layout />,
    errorElement: <NotFound />, // <-- Catch errors inside the layout
    children: [
      {
        path: "", 
        element: <Dashboard />,
      },
      {
        path: "courses", 
        element: <StudentCourses />,
      },
      {
        path: "grades", 
        element: <StudentGrades />,
      },
      {
        path: "*", // <-- Catch-all: Any unknown /dashboard/... link goes here
        element: <NotFound />
      }
    ]
  },
  {
    path: "*", // <-- Catch-all for any completely random URLs
    element: <NotFound />
  }
]);