import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";
import { BookMarked, Loader2 } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";

export function StudentCourses() {
  const userId = localStorage.getItem("userId");
  const [activeCourses, setActiveCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      if (!userId) return;
      try {
        // Fetch active enrollments for this student
        const { data, error } = await supabase
          .from("enrollments")
          .select(`semester, status, courses(course_code, description, units)`)
          .eq("student_id", userId)
          .eq("status", "Active");

        if (error) throw error;
        setActiveCourses(data || []);
      } catch (error: any) {
        toast.error("Failed to load your courses.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, [userId]);

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-blue-900" /></div>;
  }

  return (
    <Card className="max-w-4xl mt-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookMarked className="w-5 h-5 text-blue-700" />
          My Current Courses
        </CardTitle>
        <CardDescription>Classes you are actively enrolled in this semester.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Course Code</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Semester</TableHead>
              <TableHead className="text-right">Units</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activeCourses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                  You are not currently enrolled in any active courses.
                </TableCell>
              </TableRow>
            ) : (
              activeCourses.map((record, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium text-blue-900">{record.courses.course_code}</TableCell>
                  <TableCell>{record.courses.description}</TableCell>
                  <TableCell>{record.semester}</TableCell>
                  <TableCell className="text-right">{record.courses.units}</TableCell>
                  <TableCell className="text-right">
                    <Badge className="bg-green-600 hover:bg-green-700">{record.status}</Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}