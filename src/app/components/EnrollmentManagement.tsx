import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Input } from "./ui/input";
import { UserPlus } from "lucide-react";

export function EnrollmentManagement() {
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  
  // Form State
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [semester, setSemester] = useState("2026-1st");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch only users with the 'Student' role
        const { data: studentData } = await supabase.from("profiles").select("*").eq("role", "Student");
        if (studentData) setStudents(studentData);

        // Fetch all available courses
        const { data: courseData } = await supabase.from("courses").select("*").order("course_code");
        if (courseData) setCourses(courseData);
      } catch (error: any) {
        toast.error("Error loading data: " + error.message);
      }
    };
    fetchData();
  }, []);

  const handleEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !selectedCourse || !semester) {
      toast.error("Please select a student, course, and semester.");
      return;
    }

    try {
      const { error } = await supabase.from("enrollments").insert({
        student_id: selectedStudent,
        course_id: selectedCourse,
        semester: semester,
        status: "Enrolled"
      });

      if (error) throw error;

      toast.success("Student successfully enrolled!");
      
      // Reset selections
      setSelectedStudent("");
      setSelectedCourse("");

    } catch (error: any) {
      toast.error("Failed to enroll: " + error.message);
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><UserPlus className="w-5 h-5"/> Enroll Student</CardTitle>
        <CardDescription>Assign a student to an active course for the semester.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleEnrollment} className="flex gap-4 items-end">
          
          <div className="space-y-2 flex-[2]">
            <Label>Student</Label>
            <Select onValueChange={setSelectedStudent} value={selectedStudent}>
              <SelectTrigger><SelectValue placeholder="Select a student..." /></SelectTrigger>
              <SelectContent>
                {students.map((s) => (
                  <SelectItem key={s.id} value={s.id}>{s.full_name} ({s.institutional_id})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 flex-[2]">
            <Label>Course</Label>
            <Select onValueChange={setSelectedCourse} value={selectedCourse}>
              <SelectTrigger><SelectValue placeholder="Select a course..." /></SelectTrigger>
              <SelectContent>
                {courses.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.course_code} - {c.description}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 flex-1">
            <Label>Semester</Label>
            <Input value={semester} onChange={(e) => setSemester(e.target.value)} required />
          </div>

          <Button type="submit">Enroll</Button>
        </form>
      </CardContent>
    </Card>
  );
}