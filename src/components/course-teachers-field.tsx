import { labelClass } from "@/components/ui";

export type TeacherOption = { id: string; name: string; isActive: boolean };

/** Kura giren öğretmenlerin çoklu seçimi. */
export function CourseTeachersField({
  teachers,
  selectedIds = [],
}: {
  teachers: TeacherOption[];
  selectedIds?: string[];
}) {
  // Pasif öğretmen yalnızca bu kura zaten atanmışsa listelensin ki
  // kaydederken sessizce kopmasın.
  const visible = teachers.filter((t) => t.isActive || selectedIds.includes(t.id));

  return (
    <div>
      <label className={labelClass}>Bu Kura Giren Öğretmenler</label>
      {visible.length === 0 ? (
        <p className="text-xs text-slate-400">Önce öğretmen eklemelisiniz.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1.5 rounded-lg border border-slate-200 bg-white p-2.5">
          {visible.map((t) => (
            <label
              key={t.id}
              className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer hover:text-slate-900"
            >
              <input
                type="checkbox"
                name="teacherIds"
                value={t.id}
                defaultChecked={selectedIds.includes(t.id)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 shrink-0"
              />
              <span className="truncate">
                {t.name}
                {!t.isActive && <span className="text-slate-400"> (pasif)</span>}
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

/** Kur listesinde atanmış öğretmenleri özetler. */
export function CourseTeacherChips({ teachers }: { teachers: TeacherOption[] }) {
  if (teachers.length === 0) {
    return <span className="text-xs text-slate-300">—</span>;
  }
  return (
    <span className="flex flex-wrap items-center gap-1">
      {teachers.map((t) => (
        <span
          key={t.id}
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${
            t.isActive
              ? "bg-brand-50 text-brand-700 ring-brand-200"
              : "bg-slate-100 text-slate-500 ring-slate-300"
          }`}
        >
          {t.name}
        </span>
      ))}
    </span>
  );
}
