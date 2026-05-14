import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";
import { Loader2, UserPlus } from "lucide-react";

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export function EnrollmentManagement() {
  // State for dropdown options
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  
  // State for form selections
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [semester, setSemester] = useState<string>("1st Sem 2026");
  
  // State for loading
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Fetch Students and Courses when the component loads
  useEffect(() => {
    const fetchDropdownData = async () => {
      setIsLoading(true);
      try {
        // Fetch only users who are Students
        const { data: studentData, error: studentError } = await supabase
          .from("profiles")
          .select("id, full_name, institutional_id")
          .eq("role", "Student")
          .order("full_name");
        
        if (studentError) throw studentError;
        setStudents(studentData || []);

        // Fetch all active courses
        const { data: courseData, error: courseError } = await supabase
          .from("courses")
          .select("id, course_code, description")
          .order("course_code");
          
        if (courseError) throw courseError;
        setCourses(courseData || []);
        
      } catch (error: any) {
        toast.error("Failed to load database records.");
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDropdownData();
  }, []);

  // 2. Handle the "Enroll Student" form submission
  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedStudent || !selectedCourse || !semester) {
      toast.error("Please fill out all fields.");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Security Check: Prevent enrolling the same student in the same class twice
      const { data: existingEnrollment } = await supabase
        .from("enrollments")
        .select("id")
        .eq("student_id", selectedStudent)
        .eq("course_id", selectedCourse)
        .eq("semester", semester)
        .single();

      if (existingEnrollment) {
        toast.error("Student is already enrolled in this course for this semester!");
        setIsSubmitting(false);
        return;
      }

      // Insert the new enrollment record
      const { error } = await supabase.from("enrollments").insert({
        student_id: selectedStudent,
        course_id: selectedCourse,
        semester: semester,
        status: "Active"
      });

      if (error) throw error;

      toast.success("Student successfully enrolled!");
      
      // Reset dropdowns for the next enrollment
      setSelectedStudent("");
      setSelectedCourse("");
      
    } catch (error: any) {
      toast.error(error.message || "Failed to enroll student.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12 text-blue-900">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <Card className="max-w-2xl mt-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-blue-700" />
          Enroll Student in Course
        </CardTitle>
        <CardDescription>
          Assign a student to an active class roster. This will instantly appear on the faculty dashboard.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleEnroll} className="space-y-6">
          
          {/* STUDENT SELECTOR */}
          <div className="space-y-2">
            <Label htmlFor="student">Select Student</Label>
            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a student..." />
              </SelectTrigger>
              <SelectContent>
                {students.map((student) => (
                  <SelectItem key={student.id} value={student.id}>
                    {student.full_name} ({student.institutional_id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* COURSE SELECTOR */}
          <div className="space-y-2">
            <Label htmlFor="course">Select Course</Label>
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a course..." />
              </SelectTrigger>
              <SelectContent>
                {courses.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.course_code} - {course.description}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* SEMESTER INPUT */}
          <div className="space-y-2">
            <Label htmlFor="semester">Academic Semester</Label>
            <Input 
              id="semester"
              value={semester} 
              onChange={(e) => setSemester(e.target.value)}
              placeholder="e.g. 1st Sem 2026"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full bg-blue-900 hover:bg-blue-800"
            disabled={isSubmitting || !selectedStudent || !selectedCourse}
          >
            {isSubmitting ? (
              <> <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing... </>
            ) : (
              "Confirm Enrollment"
            )}
          </Button>

        </form>
      </CardContent>
    </Card>
  );
}