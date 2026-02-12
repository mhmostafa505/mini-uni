import { Button } from "./Button";
import { Users, Calendar, Clock } from "lucide-react";
import type { Course } from "../types/api";

interface CourseCardProps {
  course: Course;
  onEnroll: (courseId: number) => void;
  isEnrolling: boolean;
}

export function CourseCard({ course, onEnroll, isEnrolling }: CourseCardProps) {
  const isFull = course.enrollment_count >= course.max_capacity;

  return (
    <div className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{course.name}</h3>
          <p className="text-sm text-slate-500">Prof. ID: {course.professor_id}</p>
        </div>
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${isFull ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
            }`}
        >
          {isFull ? "Full" : "Open"}
        </span>
      </div>

      <div className="mb-6 space-y-2 text-sm text-slate-600">
        <div className="flex items-center">
          <Users className="mr-2 h-4 w-4 text-slate-400" />
          <span>
            {course.enrollment_count} / {course.max_capacity} enrolled
          </span>
        </div>
        <div className="flex items-center">
          <Calendar className="mr-2 h-4 w-4 text-slate-400" />
          <span>{course.days}</span>
        </div>
        <div className="flex items-center">
          <Clock className="mr-2 h-4 w-4 text-slate-400" />
          <span>
            {course.start_time} - {course.end_time}
          </span>
        </div>
      </div>

      <div className="mt-auto">
        <Button
          onClick={() => onEnroll(course.id)}
          disabled={isFull || isEnrolling}
          className="w-full justify-center"
          isLoading={isEnrolling}
          variant={isFull ? "outline" : "primary"}
        >
          {isFull ? "Waitlist (Full)" : "Enroll Now"}
        </Button>
      </div>
    </div>
  );
}
