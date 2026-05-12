import { createBrowserRouter, Navigate } from "react-router";
import { Layout } from "./components/Layout";
import { Dashboard } from "./components/Dashboard";
import { Login } from "./components/Login";

// For pages that aren't built yet, we can create a simple placeholder component
function PlaceholderPage() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-700">Coming Soon</h2>
        <p className="text-gray-500 mt-2">This module is currently under development.</p>
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Login,
  },
  {
    path: "/dashboard",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "classes", Component: PlaceholderPage },
      { path: "advisees", Component: PlaceholderPage },
      { path: "*", Component: PlaceholderPage },
    ],
  },
]);
