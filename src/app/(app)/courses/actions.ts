"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getActorEmail } from "@/lib/session";
import { logAudit } from "@/lib/audit";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

function teacherIds(formData: FormData) {
  return formData
    .getAll("teacherIds")
    .filter((v): v is string => typeof v === "string" && v.trim() !== "");
}

export async function createCourse(formData: FormData) {
  const name = str(formData, "name");
  if (!name) throw new Error("Kur adı zorunludur");

  await prisma.course.create({
    data: {
      name,
      color: str(formData, "color") ?? "#502e9f",
      icon: str(formData, "icon") ?? "BookOpen",
      teachers: { connect: teacherIds(formData).map((id) => ({ id })) },
    },
  });
  await logAudit({ entity: "Course", action: "create", label: name });

  revalidatePath("/courses");
  revalidatePath("/students");
  revalidatePath("/teachers");
}

export async function updateCourse(courseId: string, formData: FormData) {
  const name = str(formData, "name");
  if (!name) throw new Error("Kur adı zorunludur");

  await prisma.course.update({
    where: { id: courseId },
    data: {
      name,
      color: str(formData, "color") ?? "#502e9f",
      icon: str(formData, "icon") ?? "BookOpen",
      // set: işaretlenmeyenlerin bağlantısı kalkar, işaretlenenler kurulur.
      teachers: { set: teacherIds(formData).map((id) => ({ id })) },
      updatedByEmail: await getActorEmail(),
    },
  });
  await logAudit({ entity: "Course", action: "update", label: name });

  revalidatePath("/courses");
  revalidatePath("/students");
  revalidatePath("/teachers");
}

export async function deleteCourse(courseId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  await prisma.course.delete({ where: { id: courseId } });
  await logAudit({ entity: "Course", action: "delete", label: course?.name });
  revalidatePath("/courses");
  revalidatePath("/students");
  revalidatePath("/teachers");
}
