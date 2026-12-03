import { HeartPulse } from "lucide-react";
import { HEALTH_CONDITIONS } from "@/lib/health-conditions";
import { labelClass } from "@/components/ui";

/** Öğrenci formlarında sağlık/gelişim durumu seçimi (çoklu). */
export function HealthConditionsField({ selected = [] }: { selected?: string[] }) {
  return (
    <div>
      <label className={labelClass}>Sağlık / Gelişim Durumu</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5 rounded-lg border border-slate-200 bg-white p-2.5 max-h-56 overflow-y-auto">
        {HEALTH_CONDITIONS.map((c) => (
          <label
            key={c}
            className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer hover:text-slate-900"
          >
            <input
              type="checkbox"
              name="healthConditions"
              value={c}
              defaultChecked={selected.includes(c)}
              className="mt-0.5 rounded border-slate-300 text-rose-500 focus:ring-rose-400 shrink-0"
            />
            <span className="leading-snug">{c}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

/** Listelerde öğrencinin yanında görünen sağlık durumu rozeti. */
export function HealthBadge({ conditions, size = 12 }: { conditions: string[]; size?: number }) {
  if (conditions.length === 0) return null;
  return (
    <span
      title={`Sağlık / gelişim durumu:\n• ${conditions.join("\n• ")}`}
      className="inline-flex items-center justify-center rounded-full bg-rose-100 text-rose-600 ring-1 ring-rose-300 shrink-0"
      style={{ width: size + 8, height: size + 8 }}
    >
      <HeartPulse size={size} />
    </span>
  );
}

/** Sağlık durumu olan öğrencinin adına uygulanan renk. */
export function studentNameClass(s: { isPreschool: boolean; healthConditions: string[] }) {
  if (s.healthConditions.length > 0) return "text-rose-700";
  if (s.isPreschool)
    return "bg-gradient-to-r from-pink-600 via-purple-600 to-amber-600 bg-clip-text text-transparent";
  return "text-slate-800";
}
