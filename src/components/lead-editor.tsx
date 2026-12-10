import type { Lead, LeadNote } from "@prisma/client";
import { Button, LastEditedBy, inputClass, labelClass } from "@/components/ui";
import { LeadStatusFields } from "@/components/lead-status-fields";
import { addLeadNote, deleteLead, deleteLeadNote, updateLead } from "@/app/(app)/takip-listesi/actions";

export type LeadWithNotes = Lead & { notes: LeadNote[] };

/** Serbest metin tarihleri <input type="date"> için ISO'ya çevirir. */
export function toISOInput(dateStr?: string | null): string {
  if (!dateStr) return "";
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const tr = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(dateStr.trim());
  if (tr) return `${tr[3]}-${tr[2].padStart(2, "0")}-${tr[1].padStart(2, "0")}`;
  return "";
}

export function toTRDisplay(dateStr?: string | null): string {
  if (!dateStr) return "";
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (iso) return `${iso[3]}.${iso[2]}.${iso[1]}`;
  return dateStr;
}

/**
 * Talep düzenleme + notlar. Hem Takip Listesi'ndeki açılır satırda hem de
 * talebin kendi detay sayfasında aynı bileşen kullanılıyor.
 */
export function LeadEditor({
  lead: l,
  authorNames,
  todayISO,
  statusOptions,
  typeOptions,
  showDelete = true,
}: {
  lead: LeadWithNotes;
  authorNames: Map<string, string>;
  todayISO: string;
  statusOptions: string[];
  typeOptions: string[];
  showDelete?: boolean;
}) {
  const authorLabel = (email?: string | null) =>
    email ? (authorNames.get(email) ?? email) : null;

  return (
    <>
      <form action={updateLead.bind(null, l.id)} className="space-y-3">
        <LeadStatusFields
          statusOptions={statusOptions}
          typeOptions={typeOptions}
          defaultStatus={l.status}
          defaultType={l.type}
          defaultCallDate={l.callDate ?? ""}
          defaultCallTime={l.callTime ?? ""}
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className={labelClass}>Veli / İletişim Adı</label>
            <input name="contactName" defaultValue={l.contactName ?? ""} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Telefon</label>
            <input name="phone" defaultValue={l.phone ?? ""} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Öğrenci</label>
            <input name="studentName" defaultValue={l.studentName ?? ""} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Yaş</label>
            <input name="age" type="number" defaultValue={l.age ?? ""} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Sınıf</label>
            <input name="grade" defaultValue={l.grade ?? ""} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Okul</label>
            <input name="school" defaultValue={l.school ?? ""} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Yaşadığı Yer</label>
            <input name="location" defaultValue={l.location ?? ""} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>İlk Temas Tarihi</label>
            <input
              type="date"
              name="firstContactDate"
              defaultValue={toISOInput(l.firstContactDate)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Son Temas Tarihi</label>
            <input
              type="date"
              name="lastContactDate"
              defaultValue={toISOInput(l.lastContactDate)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Randevu Tarihi</label>
            <input
              type="date"
              name="appointmentDate"
              defaultValue={toISOInput(l.appointmentDate)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Randevu Saati</label>
            <input
              name="appointmentTime"
              defaultValue={l.appointmentTime ?? ""}
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <Button variant="primary">Kaydet</Button>
          <LastEditedBy email={l.updatedByEmail} date={l.updatedAt} />
        </div>
      </form>

      <div className="mt-5 pt-4 border-t border-slate-200">
        <div className="text-xs font-semibold text-slate-600 mb-2">
          Notlar {l.notes.length > 0 && `(${l.notes.length})`}
        </div>

        {l.notes.length > 0 && (
          <div className="space-y-1.5 mb-3 max-w-3xl">
            {l.notes.map((n) => (
              <div
                key={n.id}
                className="group/note flex items-start gap-3 rounded-lg bg-white ring-1 ring-slate-200 px-3 py-2"
              >
                <span className="shrink-0 w-28 pt-px">
                  <span className="block text-[11px] font-medium text-brand-600 tabular-nums">
                    {toTRDisplay(n.date)}
                  </span>
                  {authorLabel(n.createdByEmail) && (
                    <span
                      className="block text-[10px] text-slate-400 truncate"
                      title={n.createdByEmail ?? ""}
                    >
                      {authorLabel(n.createdByEmail)}
                    </span>
                  )}
                </span>
                <span className="flex-1 text-xs leading-relaxed text-slate-700 whitespace-pre-wrap break-words min-w-0">
                  {n.text}
                </span>
                <form action={deleteLeadNote.bind(null, n.id)} className="shrink-0">
                  <button
                    className="text-xs leading-none text-slate-300 hover:text-rose-500 opacity-0 group-hover/note:opacity-100 focus:opacity-100 transition-opacity"
                    title="Notu sil"
                  >
                    ✕
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}

        <form
          action={addLeadNote.bind(null, l.id)}
          className="rounded-lg bg-white ring-1 ring-slate-200 p-3 max-w-3xl"
        >
          <div className="flex flex-col sm:flex-row sm:items-start gap-3">
            <div className="sm:w-40 shrink-0">
              <label className={labelClass}>Tarih</label>
              <input type="date" name="date" defaultValue={todayISO} className={inputClass} />
            </div>
            <div className="flex-1 min-w-0">
              <label className={labelClass}>Yeni not</label>
              <textarea
                name="text"
                rows={2}
                required
                placeholder="Görüşmede konuşulanlar..."
                className={`${inputClass} resize-y`}
              />
            </div>
            <div className="shrink-0">
              {/* Butonun üstü diğer alanların input hizasına gelsin diye
                  etiket yüksekliğinde görünmez bir boşluk */}
              <span aria-hidden className={`${labelClass} hidden sm:block invisible`}>
                &nbsp;
              </span>
              <Button variant="secondary" className="w-full sm:w-auto">
                Not Ekle
              </Button>
            </div>
          </div>
        </form>
      </div>

      {showDelete && (
        <form action={deleteLead.bind(null, l.id)} className="mt-4">
          <button className="text-xs text-rose-500 hover:underline">Talebi Sil</button>
        </form>
      )}
    </>
  );
}
