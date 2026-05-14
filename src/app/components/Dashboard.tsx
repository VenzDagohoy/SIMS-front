import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";
import { LogOut, GraduationCap, Users, BookOpen, Settings } from "lucide-react";

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

import { CourseManagement } from "./CourseManagement";
import { EnrollmentManagement } from "./EnrollmentManagement";

export function Dashboard() {
  const navigate = useNavigate();
  
  // User Context
  const userRole = localStorage.getItem("userRole") || "Student";
  const userName = localStorage.getItem("userName") || "User";
  const userId = localStorage.getItem("userId");

  // Dynamic State
  const [studentGrades, setStudentGrades] = useState<any[]>([]);
  const [studentGpa, setStudentGpa] = useState<string>("0.00");
  const [totalUnits, setTotalUnits] = useState<number>(0);
  const [facultyRoster, setFacultyRoster] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [gradeInputs, setGradeInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!userId) {
      navigate("/");
      return;
    }

    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        if (userRole === "Student") {
          // Fetch Student Grades from Supabase
          const { data: gradesData, error } = await supabase
            .from("grades")
            .select(`final_grade, courses(course_code, description, units)`)
            .eq("student_id", userId);
          
          if (error) throw error;
          if (gradesData) {
            setStudentGrades(gradesData);
            
            // Calculate the total enrolled units
            const calculatedUnits = gradesData.reduce((sum, record) => {
              return sum + (record.courses?.units || 0);
            }, 0);
            setTotalUnits(calculatedUnits);
          }

          // Fetch GPA dynamically from Python FastAPI Backend
          // Fetch GPA dynamically from Python FastAPI Backend
          try {
            // 1. Get the current user's secure token
            const { data: { session } } = await supabase.auth.getSession();
            
            if (session) {
              // 2. Attach the token to the Headers
              const gpaResponse = await fetch(`http://localhost:8000/api/students/${userId}/gpa`, {
                headers: {
                  "Authorization": `Bearer ${session.access_token}`
                }
              });
              
              if (gpaResponse.ok) {
                const gpaData = await gpaResponse.json();
                setStudentGpa(gpaData.gpa.toFixed(2));
              }
            }
          } catch (backendError) {
            console.warn("Backend not running or unreachable for GPA calc.");
          }
        } 
        else if (userRole === "Faculty") {
          // Fetch Roster (Enrollments without a final grade yet)
          const { data: rosterData, error } = await supabase
            .from("enrollments")
            .select(`id, semester, status, profiles(id, full_name, institutional_id), courses(id, course_code, description)`)
            .neq("status", "Graduated"); 
          
          if (error) throw error;
          if (rosterData) setFacultyRoster(rosterData);
        }
      } catch (error: any) {
        console.error("Error fetching data:", error.message);
        toast.error("Failed to sync with the database.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [userId, userRole, navigate]);

  const handleGradeSubmit = async (studentId: string, courseId: string) => {
    const inputKey = `${studentId}-${courseId}`;
    const gradeInput = gradeInputs[inputKey];
    const finalGrade = parseFloat(gradeInput);

    if (isNaN(finalGrade) || finalGrade < 1.0 || finalGrade > 5.0) {
      toast.error("Invalid grade. Must be between 1.0 and 5.0");
      return;
    }

    try {
      // 1. Get the current user's secure token from Supabase
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast.error("Security Error: You must be logged in to submit grades.");
        return;
      }

      // 2. Send request to FastAPI with the token securely attached in the Headers
      const response = await fetch("http://localhost:8000/api/grades/submit", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}` // <--- SECURE TOKEN ADDED HERE
        },
        body: JSON.stringify({
          student_id: studentId,
          course_id: courseId,
          encoded_by: userId,
          final_grade: finalGrade
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Failed to submit grade");
      }

      toast.success("Grade securely recorded and validated!");
      
      // Remove student from local UI roster immediately
      setFacultyRoster(prev => prev.filter(req => !(req.profiles.id === studentId && req.courses.id === courseId)));
      setGradeInputs(prev => { const updated = {...prev}; delete updated[inputKey]; return updated; });

    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.clear();
    navigate("/");
  };

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading SIMS Data...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8 max-w-6xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lakeview SIMS</h1>
          <p className="text-muted-foreground flex items-center gap-2 mt-1">
            {userRole === "Student" ? <GraduationCap className="w-4 h-4"/> : userRole === "Registrar" ? <Settings className="w-4 h-4"/> : <Users className="w-4 h-4"/>}
            Welcome, {userName} ({userRole})
          </p>
        </div>
        <Button variant="outline" onClick={handleLogout} className="gap-2">
          <LogOut className="w-4 h-4" /> Logout
        </Button>
      </div>

      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* --- STUDENT VIEW --- */}
        {userRole === "Student" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Cumulative GWA</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-blue-600">{studentGpa}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Enrolled Units</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-blue-900">{totalUnits}</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><BookOpen className="w-5 h-5"/> My Grades</CardTitle>
                <CardDescription>Your official academic records</CardDescription>
              </CardHeader>
              <CardContent>
                {studentGrades.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">No grades posted yet.</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Course Code</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Units</TableHead>
                        <TableHead className="text-right">Final Grade</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {studentGrades.map((record, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{record.courses.course_code}</TableCell>
                          <TableCell>{record.courses.description}</TableCell>
                          <TableCell>{record.courses.units}</TableCell>
                          <TableCell className="text-right">
                            <Badge variant={record.final_grade <= 3.0 ? "default" : "destructive"}>
                              {record.final_grade.toFixed(2)}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {/* --- FACULTY VIEW --- */}
        {userRole === "Faculty" && (
          <Card>
            <CardHeader>
              <CardTitle>Active Class Roster</CardTitle>
              <CardDescription>Students pending final grade submission</CardDescription>
            </CardHeader>
            <CardContent>
              {facultyRoster.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">All grades have been submitted for your classes.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead>ID Number</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead className="w-[150px]">Enter Grade</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {facultyRoster.map((req) => {
                      const inputKey = `${req.profiles.id}-${req.courses.id}`;
                      return (
                        <TableRow key={req.id}>
                          <TableCell className="font-medium">{req.profiles.full_name}</TableCell>
                          <TableCell>{req.profiles.institutional_id}</TableCell>
                          <TableCell>{req.courses.course_code}</TableCell>
                          <TableCell>
                            <Input 
                              type="number" 
                              step="0.25" 
                              min="1.00" 
                              max="5.00" 
                              placeholder="1.0 - 5.0"
                              value={gradeInputs[inputKey] || ""}
                              onChange={(e) => setGradeInputs({...gradeInputs, [inputKey]: e.target.value})}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <Button 
                              size="sm" 
                              onClick={() => handleGradeSubmit(req.profiles.id, req.courses.id)}
                            >
                              Submit
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}

        {/* --- REGISTRAR VIEW (Tabbed Interface) --- */}
        {userRole === "Registrar" && (
          <Tabs defaultValue="courses" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-[400px] mb-6">
              <TabsTrigger value="courses">Course Management</TabsTrigger>
              <TabsTrigger value="enrollment">Student Enrollment</TabsTrigger>
            </TabsList>
            <TabsContent value="courses">
              <CourseManagement />
            </TabsContent>
            <TabsContent value="enrollment">
              <EnrollmentManagement />
            </TabsContent>
          </Tabs>
        )}

      </div>
    </div>
  );
}