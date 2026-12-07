import Link from "next/link";
import { Baby, Cake, HeartPulse, ShieldAlert, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  LastEditedBy,
  PageHeader,
  SummaryButton,
  Table,
  Td,
  Th,
  inputClass,
  labelClass,
} from "@/components/ui";
import { CourseIcon } from "@/lib/course-icons";
import { installmentBreakdown } from "@/lib/payments";
import { HealthConditionsField } from "@/components/health-conditions-field";
import {
  BIRTHDAY_SOON_DAYS,
  birthdayLabel,
  birthdayNote,
  daysUntilBirthday,
} from "@/lib/birthday";
import {
  AllergyFields,
  EmergencyContactCard,
  EmergencyFields,
} from "@/components/student-extras";
import {
  addInstallment,
  deleteInstallment,
  deleteStudent,
  updateInstallmentStatus,
  updateStudent,
} from "../actions";

export const dynamic = "force-dynamic";

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [student, groups] = await Promise.all([
    prisma.student.findUnique({
      where: { id },
      include: {
        installments: { orderBy: { index: "asc" } },
        group: true,
        studentCourses: { include: { course: true }, orderBy: { createdAt: "asc" } },
      },
    }),
    prisma.group.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!student) notFound();

  const updateStudentWithId = updateStudent.bind(null, id);
  const deleteStudentWithId = deleteStudent.bind(null, id);
  const addInstallmentWithId = addInstallment.bind(null, id);

  const birthdaySoonDays = daysUntilBirthday(student.birthday);
  const breakdowns = student.installments.map(installmentBreakdown);
  const paid = breakdowns.reduce((a, b) => a + b.paid, 0);
  const rest = breakdowns.reduce((a, b) => a + b.pending + b.unpaid, 0);

  return (
    <div>
      <Link href="/students" className="text-xs text-brand-600 hover:underline">
        ← Öğrenciler
      </Link>
      <PageHeader
        title={student.name}
        description={student.group?.name ?? "Grup yok"}
        action={<Badge value={student.status} />}
      />

      <div className="-mt-4 mb-4 space-y-2">
        {birthdaySoonDays !== null && birthdaySoonDays <= BIRTHDAY_SOON_DAYS && (
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 ring-1 ring-amber-200 px-2.5 py-1.5 text-xs font-medium text-amber-700">
            <Cake size={13} />
            Doğum günü {birthdayLabel(student.birthday)} — {birthdayNote(birthdaySoonDays)}
          </div>
        )}
        <EmergencyContactCard
          name={student.emergencyName}
          relation={student.emergencyRelation}
          phone={student.emergencyPhone}
        />
        {(student.allergies?.trim() || student.hasNoAllergies) && (
          <div className="flex flex-wrap items-center gap-2">
            {student.allergies?.trim() ? (
              <span className="inline-flex items-start gap-1.5 rounded-lg bg-orange-50 ring-1 ring-orange-200 px-2.5 py-1.5 text-xs text-orange-800">
                <ShieldAlert size={13} className="shrink-0 mt-px" />
                <span>
                  <span className="font-semibold">Alerji:</span> {student.allergies}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 ring-1 ring-emerald-200 px-2.5 py-1.5 text-xs font-medium text-emerald-700">
                <ShieldCheck size={13} />
                Alerjisi yok
              </span>
            )}
          </div>
        )}
      </div>

      {student.healthConditions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 mr-1">
            <HeartPulse size={13} />
            Sağlık / Gelişim:
          </span>
          {student.healthConditions.map((c) => (
            <span
              key={c}
              className="inline-flex items-center rounded-full bg-rose-50 text-rose-700 ring-1 ring-rose-200 px-2 py-0.5 text-[11px] font-medium"
            >
              {c}
            </span>
          ))}
        </div>
      )}

      {student.studentCourses.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-6">
          <span className="text-xs text-slate-400 mr-1">Kurslar:</span>
          {student.studentCourses.map((sc) => (
            <span
              key={sc.id}
              title={sc.status === "Aktif" ? "Aktif" : "Tamamlandı"}
              className={`inline-flex items-center gap-1 pl-1.5 pr-2 py-0.5 rounded-full text-[11px] font-medium text-white ${
                sc.status === "Aktif" ? "ring-2 ring-offset-1 ring-emerald-500" : "opacity-80"
              }`}
              style={{ backgroundColor: sc.course.color }}
            >
              <CourseIcon name={sc.course.icon} size={11} />
              {sc.course.name}
            </span>
          ))}
          <Link href="/students" className="text-[11px] text-brand-600 hover:underline ml-1">
            düzenle →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5 lg:col-span-1">
          <h2 className="font-semibold text-slate-800 mb-4">Öğrenci Bilgileri</h2>
          <form action={updateStudentWithId} className="space-y-3">
            <div>
              <label className={labelClass}>Ad Soyad *</label>
              <input name="name" required defaultValue={student.name} className={inputClass} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className={labelClass}>Durum</label>
                <select name="status" className={inputClass} defaultValue={student.status}>
                  <option value="Aktif">Aktif</option>
                  <option value="Bekleyen">Bekleyen</option>
                  <option value="Pasif">Pasif</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Sınıf</label>
                <input name="grade" defaultValue={student.grade ?? ""} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Yaş</label>
                <input
                  name="age"
                  type="number"
                  defaultValue={student.age ?? ""}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Grup</label>
                <select name="groupId" className={inputClass} defaultValue={student.groupId ?? ""}>
                  <option value="">— Grup yok —</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                name="isPreschool"
                defaultChecked={student.isPreschool}
                className="rounded border-slate-300 text-pink-500 focus:ring-pink-400"
              />
              <span className="inline-flex items-center gap-1">
                <Baby size={13} className="text-pink-500" />
                Okul Öncesi öğrencisi
              </span>
            </label>
            <HealthConditionsField selected={student.healthConditions} />
            <AllergyFields allergies={student.allergies} hasNoAllergies={student.hasNoAllergies} />
            <EmergencyFields
              name={student.emergencyName}
              relation={student.emergencyRelation}
              phone={student.emergencyPhone}
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Başlangıç Tarihi</label>
                <input
                  name="startDate"
                  defaultValue={student.startDate ?? ""}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Doğum Günü</label>
                <input
                  name="birthday"
                  defaultValue={student.birthday ?? ""}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Veli Adı Soyadı</label>
                <input
                  name="parentName"
                  defaultValue={student.parentName ?? ""}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Veli Telefon Numarası</label>
                <input
                  name="parentPhone"
                  defaultValue={student.parentPhone ?? ""}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Not</label>
              <textarea
                name="note"
                rows={3}
                defaultValue={student.note ?? ""}
                className={inputClass}
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="primary" className="flex-1">
                Kaydet
              </Button>
            </div>
          </form>
          <div className="mt-2">
            <LastEditedBy email={student.updatedByEmail} date={student.updatedAt} />
          </div>
          <form action={deleteStudentWithId} className="mt-3">
            <Button variant="danger" className="w-full">
              Öğrenciyi Sil
            </Button>
          </form>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h2 className="font-semibold text-slate-800">Ödeme Takvimi</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Ödenen:{" "}
                <span className="text-emerald-600 font-medium">
                  {paid.toLocaleString("tr-TR")}₺
                </span>{" "}
                · Kalan:{" "}
                <span className="text-amber-600 font-medium">
                  {rest.toLocaleString("tr-TR")}₺
                </span>
              </p>
            </div>
            <details className="relative">
              <summary className="list-none">
                <SummaryButton variant="secondary">+ Taksit Ekle</SummaryButton>
              </summary>
              <Card className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] p-4 z-10">
                <form action={addInstallmentWithId} className="space-y-3">
                  <div>
                    <label className={labelClass}>Tutar (₺)</label>
                    <input name="amount" type="number" step="0.01" required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Durum</label>
                    <select name="status" className={inputClass} defaultValue="Bekliyor">
                      <option value="Odendi">Ödendi</option>
                      <option value="Bekliyor">Bekliyor</option>
                      <option value="Odenmedi">Ödenmedi</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Not</label>
                    <input name="note" className={inputClass} />
                  </div>
                  <Button variant="primary" className="w-full">
                    Ekle
                  </Button>
                </form>
              </Card>
            </details>
          </div>

          {student.installments.length === 0 ? (
            <EmptyState text="Henüz taksit girilmemiş." />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>#</Th>
                  <Th>Tutar</Th>
                  <Th>Durum</Th>
                  <Th>Not</Th>
                  <Th>Düzenleyen</Th>
                  <Th></Th>
                </tr>
              </thead>
              <tbody>
                {student.installments.map((inst) => (
                  <tr key={inst.id} className="hover:bg-slate-50">
                    <Td>{inst.index}. Kur</Td>
                    <Td className="font-medium">
                      <div>{inst.amount.toLocaleString("tr-TR")}₺</div>
                      {inst.status === "KismiOdendi" && (
                        <div
                          className="mt-1 h-1 w-16 rounded-full bg-slate-200 overflow-hidden"
                          title={`${(inst.paidAmount ?? 0).toLocaleString("tr-TR")}₺ ödendi · ${(inst.amount - (inst.paidAmount ?? 0)).toLocaleString("tr-TR")}₺ kaldı`}
                        >
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{
                              width: `${Math.min(100, Math.round(((inst.paidAmount ?? 0) / inst.amount) * 100))}%`,
                            }}
                          />
                        </div>
                      )}
                    </Td>
                    <Td>
                      <form
                        action={async (fd: FormData) => {
                          "use server";
                          await updateInstallmentStatus(
                            inst.id,
                            id,
                            fd.get("status") as string
                          );
                        }}
                        className="flex items-center gap-1.5"
                      >
                        <select
                          name="status"
                          defaultValue={inst.status}
                          className="text-xs rounded-md border border-slate-300 px-2 py-1"
                        >
                          <option value="Odendi">Ödendi</option>
                          <option value="Bekliyor">Bekliyor</option>
                          <option value="Odenmedi">Ödenmedi</option>
                          <option value="KismiOdendi">Kısmi Ödendi</option>
                        </select>
                        <button className="text-xs text-brand-600 hover:underline">
                          Kaydet
                        </button>
                      </form>
                    </Td>
                    <Td className="text-slate-500">{inst.note ?? "—"}</Td>
                    <Td className="text-xs text-slate-400">{inst.updatedByEmail ?? "—"}</Td>
                    <Td>
                      <form
                        action={async () => {
                          "use server";
                          await deleteInstallment(inst.id, id);
                        }}
                      >
                        <button className="text-xs text-rose-500 hover:underline">Sil</button>
                      </form>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      </div>
    </div>
  );
}
