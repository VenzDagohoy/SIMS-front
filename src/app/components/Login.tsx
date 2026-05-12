import { useState } from "react";
import { useNavigate } from "react-router";
import { GraduationCap, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function Login() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [institutionalId, setInstitutionalId] = useState("");
  const [role, setRole] = useState("Student");

  const roles = ["Student", "Faculty", "Registrar/Admin"];

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Simulate network request
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (isSignUp) {
        // Mock Sign Up
        toast.success("Account created! You can now log in.");
        setIsSignUp(false); // Switch back to login view
      } else {
        // Mock Login
        // In a real app we'd fetch this from the database based on the auth session
        const actualRole = isSignUp ? role : "Student"; // Defaulting mock login to Student, but we can save it to localStorage
        
        // For the sake of the mock, if user selects a role during signup, we won't have it on login. 
        // We'll just hardcode it or use the selected role in the state for now.
        const activeRole = "Student"; 

        localStorage.setItem("userRole", role);
        localStorage.setItem("userName", fullName || "Student User");
        localStorage.setItem("userId", "mock-uuid-1234");

        toast.success(`Welcome back!`);
        navigate("/dashboard");
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred during authentication.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white font-sans">
      {/* Left Half - Branding & Trust */}
      <div className="relative w-full md:w-1/2 h-64 md:h-screen flex-shrink-0 bg-blue-950">
        <img 
          src="https://images.unsplash.com/photo-1763890498955-13f109b2fbd7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiZWF1dGlmdWwlMjB1bml2ZXJzaXR5JTIwY2FtcHVzJTIwc3R1ZGVudHMlMjB3YWxraW5nfGVufDF8fHx8MTc3Nzk4MjcxMHww&ixlib=rb-4.1.0&q=80&w=1080" 
          alt="Lakeview Campus" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Semi-transparent Academic Blue Overlay */}
        <div className="absolute inset-0 bg-blue-900/85"></div>
        
        {/* Content */}
        <div className="relative z-10 h-full flex flex-col justify-center items-center text-center px-8 md:px-16">
          <div className="w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-8 border border-white/20 shadow-xl">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white tracking-tight mb-6">
            Welcome to<br/>Lakeview College SIMS
          </h1>
          <p className="text-blue-100 text-lg md:text-xl max-w-md leading-relaxed font-light">
            Empowering academic excellence through centralized management.
          </p>
        </div>
      </div>

      {/* Right Half - Authentication Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 md:p-12 lg:p-24 bg-white overflow-y-auto max-h-screen">
        <div className="w-full max-w-md space-y-8 my-auto py-8">
          
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
              {isSignUp ? "Create SIMS Account" : "Login to your account"}
            </h2>
            <p className="mt-3 text-slate-500">
              {isSignUp 
                ? "Register for a new role-based account." 
                : "Please securely log in with your institutional credentials."}
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleAuth}>
            
            {/* Show extra fields ONLY when signing up */}
            {isSignUp && (
              <>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="fullName" className="block text-sm font-semibold text-slate-700 mb-2">
                      Full Name
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      placeholder="e.g. Juan Dela Cruz"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-blue-800 sm:text-sm transition-colors bg-gray-50/50 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="instId" className="block text-sm font-semibold text-slate-700 mb-2">
                      Institutional ID
                    </label>
                    <input
                      id="instId"
                      type="text"
                      required
                      placeholder="e.g. LC-2026-001"
                      value={institutionalId}
                      onChange={(e) => setInstitutionalId(e.target.value)}
                      className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-blue-800 sm:text-sm transition-colors bg-gray-50/50 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Account Role
                    </label>
                    <div className="flex p-1 bg-slate-100 rounded-lg shadow-inner">
                      {roles.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRole(r)}
                          className={`flex-1 py-2.5 text-sm font-semibold rounded-md transition-all duration-200 ${
                            role === r
                              ? "bg-white text-blue-900 shadow-sm border border-gray-200/50"
                              : "text-slate-500 hover:text-slate-700"
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <hr className="border-gray-200" />
              </>
            )}

            <div className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@lakeview.edu.ph"
                  className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-blue-800 sm:text-sm transition-colors bg-gray-50/50 focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-2">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-blue-800 sm:text-sm transition-colors bg-gray-50/50 focus:bg-white"
                />
              </div>
            </div>

            {/* Secondary Options */}
            {!isSignUp && (
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-blue-800 focus:ring-blue-800 border-gray-300 rounded cursor-pointer"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600 cursor-pointer">
                    Remember me
                  </label>
                </div>

                <div className="text-sm">
                  <a href="#" className="font-semibold text-blue-800 hover:text-blue-900 transition-colors">
                    Forgot password?
                  </a>
                </div>
              </div>
            )}

            {/* Primary Action */}
            <div className="pt-2 space-y-4">
              <button
                type="submit"
                disabled={isLoading}
                className="group w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-blue-900 hover:bg-blue-950 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-900 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : isSignUp ? (
                  "Create Account"
                ) : (
                  <>
                    Login
                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-sm font-medium text-slate-600 hover:text-blue-800 transition-colors"
                >
                  {isSignUp 
                    ? "Already have an account? Log in." 
                    : "Need an account? Sign up."}
                </button>
              </div>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
