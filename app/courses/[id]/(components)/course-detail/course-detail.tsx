"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import { findCourse } from "@/lib/courses";
import { CourseScreen } from "../course-screen/course-screen";

export function CourseDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const course = findCourse(id);

  if (!course) {
    notFound();
  }

  return <CourseScreen course={course} />;
}
