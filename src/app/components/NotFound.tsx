import { useNavigate } from "react-router";
import { Button } from "./ui/button";
import { AlertCircle, ArrowLeft } from "lucide-react";

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center px-4">
      <div className="bg-red-50 p-4 rounded-full mb-6">
        <AlertCircle className="w-12 h-12 text-red-500" />
      </div>
      <h1 className="text-4xl font-bold text-gray-900 mb-2">404</h1>
      <h2 className="text-xl font-semibold text-gray-700 mb-4">Page Not Found</h2>
      <p className="text-muted-foreground max-w-md mb-8">
        Oops! The page you are looking for doesn't exist, has been moved, or is still under construction.
      </p>
      <Button 
        onClick={() => navigate(-1)} 
        className="bg-blue-900 hover:bg-blue-800 gap-2"
      >
        <ArrowLeft className="w-4 h-4" /> Go Back
      </Button>
    </div>
  );
}