import { Cake, Phone, ShieldAlert, ShieldCheck } from "lucide-react";
import { BIRTHDAY_SOON_DAYS, birthdayLabel, birthdayNote, daysUntilBirthday } from "@/lib/birthday";
import { inputClass, labelClass } from "@/components/ui";

type StudentLike = {
  isPreschool: boolean;
  healthConditions: string[];
  birthday?: string | null;
};

export function isBirthdaySoon(birthday?: string | null) {
  const d = daysUntilBirthday(birthday);
  return d !== null && d <= BIRTHDAY_SOON_DAYS;
}

/** İsim rengi: sağlık durumu > yaklaşan doğum günü > okul öncesi > normal. */
export function studentNameClass(s: StudentLike) {
  if (s.healthConditions.length > 0) return "text-rose-700";
  if (isBirthdaySoon(s.birthday)) return "text-amber-600";
  if (s.isPreschool)
    return "bg-gradient-to-r from-pink-600 via-purple-600 to-amber-600 bg-clip-text text-transparent";
  return "text-slate-800";
}

export function BirthdayBadge({ birthday, size = 12 }: { birthday?: string | null; size?: number }) {
  const days = daysUntilBirthday(birthday);
  if (days === null || days > BIRTHDAY_SOON_DAYS) return null;
  return (
    <span
      title={`Doğum günü: ${birthdayLabel(birthday)} — ${birthdayNote(days)}`}
      className="inline-flex items-center justify-center rounded-full bg-amber-100 text-amber-600 ring-1 ring-amber-300 shrink-0"
      style={{ width: size + 8, height: size + 8 }}
    >
      <Cake size={size} />
    </span>
  );
}

export function AllergyBadge({
  allergies,
  hasNoAllergies,
  size = 12,
}: {
  allergies?: string | null;
  hasNoAllergies: boolean;
  size?: number;
}) {
  if (allergies?.trim()) {
    return (
      <span
        title={`Alerji: ${allergies.trim()}`}
        className="inline-flex items-center justify-center rounded-full bg-orange-100 text-orange-600 ring-1 ring-orange-300 shrink-0"
        style={{ width: size + 8, height: size + 8 }}
      >
        <ShieldAlert size={size} />
      </span>
    );
  }
  if (hasNoAllergies) {
    return (
      <span
        title="Alerjisi yok"
        className="inline-flex items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200 shrink-0"
        style={{ width: size + 8, height: size + 8 }}
      >
        <ShieldCheck size={size} />
      </span>
    );
  }
  return null;
}

export function AllergyFields({
  allergies,
  hasNoAllergies,
}: {
  allergies?: string | null;
  hasNoAllergies?: boolean;
}) {
  return (
    <div>
      <label className={labelClass}>Alerji Bilgisi</label>
      <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer mb-1.5">
        <input
          type="checkbox"
          name="hasNoAllergies"
          defaultChecked={hasNoAllergies}
          className="rounded border-slate-300 text-emerald-500 focus:ring-emerald-400"
        />
        <span className="inline-flex items-center gap-1">
          <ShieldCheck size={13} className="text-emerald-500" />
          Alerjisi yok
        </span>
      </label>
      <textarea
        name="allergies"
        rows={2}
        defaultValue={allergies ?? ""}
        placeholder="Hangi besin, madde veya etkenlere alerjisi var?"
        className={`${inputClass} resize-y`}
      />
    </div>
  );
}

export function EmergencyFields({
  name,
  relation,
  phone,
}: {
  name?: string | null;
  relation?: string | null;
  phone?: string | null;
}) {
  return (
    <div>
      <label className={labelClass}>Acil Durumda Ulaşılacak Kişi</label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input
          name="emergencyName"
          defaultValue={name ?? ""}
          placeholder="Adı Soyadı"
          className={inputClass}
        />
        <input
          name="emergencyRelation"
          defaultValue={relation ?? ""}
          placeholder="Yakınlığı (anne, baba…)"
          className={inputClass}
        />
        <input
          name="emergencyPhone"
          defaultValue={phone ?? ""}
          placeholder="Telefon"
          className={inputClass}
        />
      </div>
    </div>
  );
}

/** Öğrenci detayında acil durum bilgisi — numaraya tek dokunuşla aranabiliyor. */
export function EmergencyContactCard({
  name,
  relation,
  phone,
}: {
  name?: string | null;
  relation?: string | null;
  phone?: string | null;
}) {
  if (!name?.trim() && !phone?.trim()) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg bg-rose-50 ring-1 ring-rose-200 px-3 py-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
        <Phone size={13} />
        Acil Durum
      </span>
      {name?.trim() && (
        <span className="text-sm font-medium text-slate-800">
          {name}
          {relation?.trim() && (
            <span className="text-xs font-normal text-slate-500"> ({relation})</span>
          )}
        </span>
      )}
      {phone?.trim() && (
        <a
          href={`tel:${phone.replace(/\s/g, "")}`}
          className="text-sm font-semibold text-rose-700 hover:underline tabular-nums"
        >
          {phone}
        </a>
      )}
    </div>
  );
}
