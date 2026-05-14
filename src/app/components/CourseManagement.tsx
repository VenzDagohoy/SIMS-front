import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";
import { Loader2, Plus, BookOpen } from "lucide-react";

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

export function CourseManagement() {
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [courseCode, setCourseCode] = useState("");
  const [description, setDescription] = useState("");
  const [units, setUnits] = useState("");

  // 1. Fetch existing courses
  const fetchCourses = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .order("course_code");

      if (error) throw error;
      setCourses(data || []);
    } catch (error: any) {
      toast.error("Failed to load courses.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // 2. Handle creating a new course
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!courseCode || !description || !units) {
      toast.error("Please fill in all fields.");
      return;
    }

    const parsedUnits = parseInt(units);
    if (isNaN(parsedUnits) || parsedUnits <= 0) {
      toast.error("Units must be a valid positive number.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Security Check: Make sure course code doesn't already exist
      const { data: existing } = await supabase
        .from("courses")
        .select("id")
        .eq("course_code", courseCode.toUpperCase())
        .single();

      if (existing) {
        toast.error(`Course ${courseCode.toUpperCase()} already exists!`);
        setIsSubmitting(false);
        return;
      }

      // Insert new course into Supabase
      const { error } = await supabase.from("courses").insert({
        course_code: courseCode.toUpperCase(), // Standardize to uppercase (e.g., pe101 -> PE101)
        description: description,
        units: parsedUnits,
      });

      if (error) throw error;

      toast.success("Course successfully created!");
      
      // Reset form, close modal, and refresh table
      setCourseCode("");
      setDescription("");
      setUnits("");
      setIsDialogOpen(false);
      fetchCourses();

    } catch (error: any) {
      toast.error(error.message || "Failed to create course.");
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
    <Card className="mt-4">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-700" />
            Course Catalog
          </CardTitle>
          <CardDescription>
            Manage the school's curriculum. Add new subjects and view unit counts.
          </CardDescription>
        </div>
        
        {/* ADD COURSE MODAL (Dialog) */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-900 hover:bg-blue-800 gap-2">
              <Plus className="w-4 h-4" /> Add New Course
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Course</DialogTitle>
              <DialogDescription>
                Add a new subject to the curriculum. Click save when you're done.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateCourse} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="courseCode">Course Code</Label>
                <Input 
                  id="courseCode" 
                  placeholder="e.g. MATH201" 
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Course Description</Label>
                <Input 
                  id="description" 
                  placeholder="e.g. Advanced Calculus" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="units">Units</Label>
                <Input 
                  id="units" 
                  type="number" 
                  min="1" 
                  max="6"
                  placeholder="e.g. 3" 
                  value={units}
                  onChange={(e) => setUnits(e.target.value)}
                />
              </div>
              <DialogFooter className="pt-4">
                <Button 
                  type="submit" 
                  className="bg-blue-900 hover:bg-blue-800 w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <> <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving... </>
                  ) : (
                    "Save Course"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>

      <CardContent>
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course Code</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Units</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-6 text-muted-foreground">
                    No courses found in the database.
                  </TableCell>
                </TableRow>
              ) : (
                courses.map((course) => (
                  <TableRow key={course.id}>
                    <TableCell className="font-medium text-blue-900">{course.course_code}</TableCell>
                    <TableCell>{course.description}</TableCell>
                    <TableCell className="text-right">{course.units}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}