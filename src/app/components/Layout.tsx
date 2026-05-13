import { Outlet, Link, useLocation, useNavigate } from "react-router";
import { 
  BookOpen, 
  FileEdit, 
  Users, 
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  BookMarked
} from "lucide-react";

const NAV_CONFIG: Record<string, any[]> = {
  "Faculty": [
    { name: "My Classes", path: "/dashboard", icon: BookOpen },
    { name: "Grade Entry", path: "/dashboard/grades", icon: FileEdit },
    { name: "Advisees", path: "/dashboard/advisees", icon: Users },
  ],
  "Student": [
    { name: "My Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "My Courses", path: "/dashboard/courses", icon: BookMarked },
    { name: "Academic Record", path: "/dashboard/grades", icon: FileEdit },
  ],
  "Registrar/Admin": [
    { name: "System Overview", path: "/dashboard", icon: LayoutDashboard },
    { name: "Student Records", path: "/dashboard/students", icon: Users },
    { name: "Grade Approvals", path: "/dashboard/approvals", icon: ShieldCheck },
  ]
};

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Safely get the role or default to Faculty
  const userRole = typeof window !== 'undefined' ? (localStorage.getItem("userRole") || "Faculty") : "Faculty";
  const NAV_ITEMS = NAV_CONFIG[userRole] || NAV_CONFIG["Faculty"];

  const handleSignOut = (e: React.MouseEvent) => {
    e.preventDefault();
    localStorage.removeItem("userRole");
    navigate("/");
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800 font-sans">
      {/* Sidebar - Dark Theme */}
      <aside className="w-64 flex-shrink-0 bg-blue-950 border-r border-blue-900 flex flex-col z-10">
        {/* Logo */}
        <div className="h-20 flex items-center px-6 border-b border-blue-900">
          <span className="text-xl font-bold text-white tracking-tight">Lakeview SIMS</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-6">
          <ul className="space-y-1.5 px-3">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors ${
                      isActive
                        ? "bg-blue-800 text-white"
                        : "text-blue-200 hover:bg-blue-900/50 hover:text-white"
                    }`}
                  >
                    <item.icon className={`w-5 h-5 mr-3 ${isActive ? "text-white" : "text-blue-300"}`} />
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-20 flex-shrink-0 bg-white border-b border-gray-200 flex items-center justify-between px-8 z-0">
          <div className="flex-1">
            <h1 className="text-xl font-semibold text-gray-900">
              {NAV_ITEMS.find((n) => n.path === location.pathname)?.name || "Faculty Portal"}
            </h1>
          </div>
      
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-8 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
