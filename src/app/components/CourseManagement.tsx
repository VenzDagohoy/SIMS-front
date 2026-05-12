import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { BookOpen, Plus } from "lucide-react";

export function CourseManagement() {
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // New Course State
  const [courseCode, setCourseCode] = useState("");
  const [description, setDescription] = useState("");
  const [units, setUnits] = useState("");

  const fetchCourses = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .order("course_code");
      
      if (error) throw error;
      if (data) setCourses(data);
    } catch (error: any) {
      toast.error("Failed to fetch courses: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!courseCode || !description || !units) {
      toast.error("Please fill in all fields.");
      return;
    }

    try {
      const { error } = await supabase
        .from("courses")
        .insert({
          course_code: courseCode.toUpperCase(),
          description: description,
          units: parseInt(units)
        });

      if (error) throw error;

      toast.success(`Course ${courseCode} added successfully!`);
      
      // Reset form and refresh list
      setCourseCode("");
      setDescription("");
      setUnits("");
      fetchCourses();

    } catch (error: any) {
      toast.error("Error adding course: " + error.message);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Plus className="w-5 h-5"/> Add New Course</CardTitle>
          <CardDescription>Enter the details for a new subject.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddCourse} className="flex gap-4 items-end">
            <div className="space-y-2 flex-1">
              <Label htmlFor="courseCode">Course Code</Label>
              <Input 
                id="courseCode" 
                placeholder="e.g., CS 322" 
                value={courseCode} 
                onChange={(e) => setCourseCode(e.target.value)} 
                required 
              />
            </div>
            <div className="space-y-2 flex-[2]">
              <Label htmlFor="description">Description</Label>
              <Input 
                id="description" 
                placeholder="e.g., Software Engineering 1" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                required 
              />
            </div>
            <div className="space-y-2 w-24">
              <Label htmlFor="units">Units</Label>
              <Input 
                id="units" 
                type="number" 
                min="1" 
                max="6" 
                value={units} 
                onChange={(e) => setUnits(e.target.value)} 
                required 
              />
            </div>
            <Button type="submit">Add</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><BookOpen className="w-5 h-5"/> Course Catalog</CardTitle>
          <CardDescription>All courses currently available at Lakeview College.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center text-muted-foreground py-4">Loading courses...</p>
          ) : courses.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">No courses found. Add one above!</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course Code</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Units</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.map((course) => (
                  <TableRow key={course.id}>
                    <TableCell className="font-medium">{course.course_code}</TableCell>
                    <TableCell>{course.description}</TableCell>
                    <TableCell className="text-right">{course.units}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}