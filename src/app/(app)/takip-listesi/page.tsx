import Link from "next/link";
import { AlertTriangle, Baby, ChevronDown } from "lucide-react";
import type { Lead, LeadNote } from "@prisma/client";
import { prisma } from "@/lib/db";
import { parseTurkeyDateTime, turkeyDateStr } from "@/lib/time";
import {
  Badge,
  badgeLabels,
  Card,
  EmptyState,
  LastEditedBy,
  PageHeader,
  SummaryButton,
  Button,
  inputClass,
  labelClass,
} from "@/components/ui";
import { addLeadNote, createLead, deleteLead, deleteLeadNote, updateLead } from "./actions";
import { LeadStatusFields } from "@/components/lead-status-fields";
import { LeadEditor, type LeadWithNotes, toISOInput, toTRDisplay } from "@/components/lead-editor";

export const dynamic = "force-dynamic";

const OPEN_STATUSES = ["Yeni", "Aranacak", "TakipAramasi", "Havuz", "OfiseDavet", "DonusBekleniyor", "Ulasilamadi"];
const CLOSED_STATUSES = ["Olumlu", "Olumsuz", "Kapandi"];

const STATUS_OPTIONS = [
  "Yeni",
  "Aranacak",
  "TakipAramasi",
  "OfiseDavet",
  "DonusBekleniyor",
  "Havuz",
  "Ulasilamadi",
  "Olumlu",
  "Olumsuz",
  "Kapandi",
];

const TYPE_OPTIONS = ["Normal", "OkulOncesi"];

// Durum | Veli/Ad | Telefon | Öğrenci | İlk Temas | Son Temas | Not | ok
const rowCols =
  "grid grid-cols-[122px_minmax(120px,1fr)_110px_minmax(100px,0.8fr)_104px_104px_minmax(130px,1.2fr)_20px] items-center gap-3";

function daysSince(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  return Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
}

function hoursSince(date: Date) {
  return (Date.now() - date.getTime()) / (1000 * 60 * 60);
}

function isTakipOverdue(l: Lead) {
  return l.status === "TakipAramasi" && hoursSince(l.updatedAt) > 72;
}

function isCallOverdue(l: Lead) {
  if (l.status !== "Aranacak" || !l.callDate) return false;
  const dt = parseTurkeyDateTime(l.callDate, l.callTime || "23:59");
  if (!dt) return false;
  return dt.getTime() < Date.now();
}

function isUrgent(l: Lead) {
  return isTakipOverdue(l) || isCallOverdue(l);
}

// Serbest metin tarihleri ("gg.aa.yyyy" eski kayıtlar, "yyyy-aa-gg" <input type="date">
// çıktısı) tek formatta gösterip input'a geri besleyebilmek için ortak yardımcılar.
function LeadTable({
  leads,
  showCallFields = false,
  authorNames,
}: {
  leads: LeadWithNotes[];
  showCallFields?: boolean;
  authorNames: Map<string, string>;
}) {
  const todayISO = turkeyDateStr();

  // Notu yazanın adı: kullanıcı silinmiş/adı girilmemişse e-postaya düşer.
  const authorLabel = (email?: string | null) =>
    email ? (authorNames.get(email) ?? email) : null;

  if (leads.length === 0) {
    return (
      <Card>
        <EmptyState text="Kayıt bulunamadı." />
      </Card>
    );
  }

  // Geciken kayıtlar (72 saat uyarısı / arama saati geçmiş) en üstte görünsün.
  const sortedLeads = [...leads].sort((a, b) => Number(isUrgent(b)) - Number(isUrgent(a)));

  return (
    <Card>
      <div>
        <div
          className={`hidden sm:grid ${rowCols} px-4 py-2.5 bg-slate-50/80 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wide`}
        >
          <span>Durum</span>
          <span>Veli / Ad</span>
          <span>Telefon</span>
          <span>Öğrenci</span>
          {showCallFields ? (
            <>
              <span>Arama Günü</span>
              <span>Arama Saati</span>
            </>
          ) : (
            <>
              <span>İlk Temas</span>
              <span>Son Temas</span>
            </>
          )}
          <span>Not</span>
          <span />
        </div>

        {sortedLeads.map((l) => {
          const updateLeadWithId = updateLead.bind(null, l.id);
          const deleteLeadWithId = deleteLead.bind(null, l.id);
          const contactDate = l.lastContactDate ?? l.firstContactDate;
          const takipOverdue = isTakipOverdue(l);
          const callOverdue = isCallOverdue(l);
          const stale =
            OPEN_STATUSES.includes(l.status) && l.status !== "TakipAramasi" && contactDate
              ? daysSince(
                  contactDate.split(".").length === 3
                    ? contactDate.split(".").reverse().join("-")
                    : contactDate
                )
              : null;

          return (
            <details key={l.id} className="group border-b border-slate-100 last:border-b-0">
              <summary
                className={`list-none cursor-pointer text-sm transition-colors ${
                  takipOverdue || callOverdue ? "bg-rose-50 hover:bg-rose-100" : "hover:bg-slate-50"
                }`}
              >
                {/* Mobil kart görünümü */}
                <div className="sm:hidden px-4 py-3 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 min-w-0">
                      <Badge value={l.status} />
                      {(takipOverdue || callOverdue) && (
                        <span className="relative inline-flex group/tip">
                          <AlertTriangle size={14} className="text-rose-600 shrink-0" />
                          <span className="pointer-events-none absolute left-0 top-full mt-1.5 w-56 whitespace-normal rounded-md bg-slate-900 text-white text-[11px] leading-snug px-2.5 py-1.5 opacity-0 scale-95 group-hover/tip:opacity-100 group-hover/tip:scale-100 transition-all duration-100 z-30">
                            {takipOverdue
                              ? "Bu talep “Takip Araması” durumunda ve 72 saatten uzun süredir aranmadı — bir an önce arayıp durumu güncelleyin."
                              : "Planlanan arama saati geçti — bir an önce arayıp durumu güncelleyin."}
                          </span>
                        </span>
                      )}
                    </span>
                    <ChevronDown
                      size={16}
                      className="text-slate-400 transition-transform group-open:rotate-180 shrink-0"
                    />
                  </div>
                  <span className="flex items-center gap-1.5 min-w-0">
                    {l.type === "OkulOncesi" && (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-br from-pink-400 via-purple-400 to-amber-400 text-white shrink-0">
                        <Baby size={12} />
                      </span>
                    )}
                    <span
                      className={`font-medium truncate ${
                        l.type === "OkulOncesi"
                          ? "bg-gradient-to-r from-pink-600 via-purple-600 to-amber-600 bg-clip-text text-transparent"
                          : "text-slate-800"
                      }`}
                    >
                      {l.contactName ?? "—"}
                    </span>
                  </span>
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                    {l.phone && <span>{l.phone}</span>}
                    {l.studentName && <span className="text-slate-600">{l.studentName}</span>}
                    {showCallFields ? (
                      <span>
                        {toTRDisplay(l.callDate) || "—"}
                        {l.callTime ? ` · ${l.callTime}` : ""}
                      </span>
                    ) : (
                      contactDate && (
                        <span className="flex items-center gap-1.5">
                          {toTRDisplay(contactDate)}
                          {stale !== null && stale > 14 && (
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                          )}
                        </span>
                      )
                    )}
                  </div>
                  {l.notes.length > 0 && (
                    <div className="text-xs text-slate-400 truncate">
                      {l.notes.length > 1 && (
                        <span className="text-slate-300">({l.notes.length} not) </span>
                      )}
                      {l.notes[0].text}
                    </div>
                  )}
                </div>

                {/* Masaüstü tablo görünümü */}
                <div className={`hidden sm:grid ${rowCols} items-center gap-3 px-4 py-2.5`}>
                  <span className="flex items-center gap-1.5">
                    <Badge value={l.status} />
                    {(takipOverdue || callOverdue) && (
                      <span className="relative inline-flex group/tip">
                        <AlertTriangle size={14} className="text-rose-600 shrink-0" />
                        <span className="pointer-events-none absolute left-1/2 top-full -translate-x-1/2 mt-1.5 w-56 whitespace-normal rounded-md bg-slate-900 text-white text-[11px] leading-snug px-2.5 py-1.5 opacity-0 scale-95 group-hover/tip:opacity-100 group-hover/tip:scale-100 transition-all duration-100 z-30">
                          {takipOverdue
                            ? "Bu talep “Takip Araması” durumunda ve 72 saatten uzun süredir aranmadı — bir an önce arayıp durumu güncelleyin."
                            : "Planlanan arama saati geçti — bir an önce arayıp durumu güncelleyin."}
                        </span>
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-1.5 min-w-0">
                    {l.type === "OkulOncesi" && (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-br from-pink-400 via-purple-400 to-amber-400 text-white shrink-0">
                        <Baby size={12} />
                      </span>
                    )}
                    <span
                      className={`font-medium truncate ${
                        l.type === "OkulOncesi"
                          ? "bg-gradient-to-r from-pink-600 via-purple-600 to-amber-600 bg-clip-text text-transparent"
                          : "text-slate-800"
                      }`}
                    >
                      {l.contactName ?? "—"}
                    </span>
                  </span>
                  <span className="text-slate-500 truncate">{l.phone ?? "—"}</span>
                  <span className="text-slate-600 truncate">{l.studentName ?? "—"}</span>
                  {showCallFields ? (
                    <>
                      <span className="text-slate-500 whitespace-nowrap">
                        {toTRDisplay(l.callDate) || "—"}
                      </span>
                      <span className="text-slate-500 whitespace-nowrap">
                        {l.callTime || "—"}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-slate-500 whitespace-nowrap">
                        {toTRDisplay(l.firstContactDate) || "—"}
                      </span>
                      <span className="text-slate-500 flex items-center gap-1.5 whitespace-nowrap">
                        {toTRDisplay(contactDate) || "—"}
                        {stale !== null && stale > 14 && (
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0"
                            title={`${stale} gündür güncellenmedi`}
                          />
                        )}
                      </span>
                    </>
                  )}
                  <span
                    className="text-slate-500 truncate"
                    title={l.notes.map((n) => `${toTRDisplay(n.date)} — ${n.text}`).join("\n\n")}
                  >
                    {l.notes.length === 0 ? (
                      "—"
                    ) : (
                      <>
                        {l.notes.length > 1 && (
                          <span className="text-slate-400">({l.notes.length}) </span>
                        )}
                        {l.notes[0].text}
                      </>
                    )}
                  </span>
                  <ChevronDown
                    size={16}
                    className="text-slate-400 transition-transform group-open:rotate-180 justify-self-end"
                  />
                </div>
              </summary>

              <div className="px-4 pb-5 pt-3 bg-slate-50/60 border-t border-slate-100">
                <div className="flex justify-end mb-2">
                  <Link
                    href={`/takip-listesi/${l.id}`}
                    className="text-xs text-brand-600 hover:underline"
                  >
                    Detay sayfasını aç →
                  </Link>
                </div>
                <LeadEditor
                  lead={l}
                  authorNames={authorNames}
                  todayISO={todayISO}
                  statusOptions={STATUS_OPTIONS}
                  typeOptions={TYPE_OPTIONS}
                />
              </div>
            </details>
          );
        })}
      </div>
    </Card>
  );
}

export default async function TakipListesiPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string; status?: string }>;
}) {
  const { tab, q, status } = await searchParams;
  const activeTab = tab ?? "acik";
  const activeStatus = status && status !== "all" ? status : undefined;

  const users = await prisma.user.findMany({ select: { email: true, name: true } });
  const authorNames = new Map(
    users.filter((u) => u.name?.trim()).map((u) => [u.email, u.name!.trim()])
  );

  const leads = await prisma.lead.findMany({
    where: {
      OR: q
        ? [
            { contactName: { contains: q } },
            { studentName: { contains: q } },
            { phone: { contains: q } },
            { notes: { some: { text: { contains: q } } } },
          ]
        : undefined,
    },
    include: { notes: { orderBy: { date: "desc" } } },
    orderBy: { updatedAt: "desc" },
  });

  const filtered = leads.filter((l) => {
    if (activeStatus) return l.status === activeStatus;
    if (activeTab === "kapanan") return CLOSED_STATUSES.includes(l.status);
    if (activeTab === "tumu") return true;
    return OPEN_STATUSES.includes(l.status);
  });

  // "Tümü" sekmesinde kapananları karıştırmak yerine ayrı bir tabloda göster.
  const showClosedDivider = activeTab === "tumu" && !activeStatus;
  const openPart = showClosedDivider
    ? filtered.filter((l) => OPEN_STATUSES.includes(l.status))
    : filtered;
  const closedPart = showClosedDivider
    ? filtered.filter((l) => CLOSED_STATUSES.includes(l.status))
    : [];

  const tabs = [
    { key: "acik", label: "Açık", count: leads.filter((l) => OPEN_STATUSES.includes(l.status)).length },
    { key: "kapanan", label: "Kapanan", count: leads.filter((l) => CLOSED_STATUSES.includes(l.status)).length },
    { key: "tumu", label: "Tümü", count: leads.length },
  ];
  const aranacakCount = leads.filter((l) => l.status === "Aranacak").length;
  const takipAramasiCount = leads.filter((l) => l.status === "TakipAramasi").length;

  return (
    <div>
      <PageHeader
        title="Takip Listesi"
        description={`${filtered.length} kayıt listeleniyor — bir satıra tıklayarak düzenle`}
        action={
          <details className="relative">
            <summary className="list-none">
              <SummaryButton variant="primary">+ Talep Ekle</SummaryButton>
            </summary>
            <Card className="absolute right-0 mt-2 w-96 max-w-[calc(100vw-2rem)] p-4 z-10">
              <form action={createLead} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Veli / İletişim Adı</label>
                    <input name="contactName" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Telefon</label>
                    <input name="phone" className={inputClass} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className={labelClass}>Öğrenci</label>
                    <input name="studentName" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Yaş</label>
                    <input name="age" type="number" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Sınıf</label>
                    <input name="grade" className={inputClass} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Okul</label>
                    <input name="school" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Yaşadığı Yer</label>
                    <input name="location" className={inputClass} />
                  </div>
                </div>
                <LeadStatusFields
                  statusOptions={STATUS_OPTIONS}
                  typeOptions={TYPE_OPTIONS}
                  defaultStatus="Yeni"
                  defaultType="Normal"
                />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>İlk Temas Tarihi</label>
                    <input type="date" name="firstContactDate" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Randevu Tarihi</label>
                    <input type="date" name="appointmentDate" className={inputClass} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className={labelClass}>Not Tarihi</label>
                    <input
                      type="date"
                      name="noteDate"
                      defaultValue={turkeyDateStr()}
                      className={inputClass}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className={labelClass}>Not</label>
                    <textarea name="note" rows={3} className={`${inputClass} resize-y`} />
                  </div>
                </div>
                <Button variant="primary" className="w-full">
                  Ekle
                </Button>
              </form>
            </Card>
          </details>
        }
      />

      <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-4 mb-4">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <a
              key={t.key}
              href={`/takip-listesi?tab=${t.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`text-xs font-medium px-3 py-1.5 rounded-full border ${
                !activeStatus && activeTab === t.key
                  ? "bg-brand-600 text-white border-brand-600"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {t.label} <span className="opacity-70">({t.count})</span>
            </a>
          ))}
          <a
            href={`/takip-listesi?tab=tumu&status=Aranacak${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            className={`text-xs font-medium px-3 py-1.5 rounded-full border ${
              activeStatus === "Aranacak"
                ? "bg-cyan-600 text-white border-cyan-600"
                : "bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100"
            }`}
          >
            Aranacaklar <span className="opacity-70">({aranacakCount})</span>
          </a>
          <a
            href={`/takip-listesi?tab=tumu&status=TakipAramasi${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            className={`text-xs font-medium px-3 py-1.5 rounded-full border ${
              activeStatus === "TakipAramasi"
                ? "bg-brand-600 text-white border-brand-600"
                : "bg-brand-50 text-brand-700 border-brand-200 hover:bg-brand-100"
            }`}
          >
            Takip Araması <span className="opacity-70">({takipAramasiCount})</span>
          </a>
        </div>
        <form className="flex-1 flex flex-wrap items-center gap-2">
          <input type="hidden" name="tab" value={activeTab} />
          <input
            name="q"
            defaultValue={q}
            placeholder="İsim, öğrenci veya telefonla ara..."
            className={inputClass + " w-full sm:w-auto sm:max-w-xs"}
          />
          <select
            name="status"
            defaultValue={activeStatus ?? "all"}
            className={inputClass + " flex-1 sm:flex-none sm:max-w-[170px]"}
          >
            <option value="all">Tüm durumlar</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {badgeLabels[s] ?? s}
              </option>
            ))}
          </select>
          <Button type="submit" variant="secondary">
            Filtrele
          </Button>
        </form>
      </div>

      {showClosedDivider ? (
        <div className="space-y-6">
          <LeadTable leads={openPart} authorNames={authorNames} />
          {closedPart.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                Kapananlar ({closedPart.length})
              </h2>
              <LeadTable leads={closedPart} authorNames={authorNames} />
            </div>
          )}
        </div>
      ) : (
        <LeadTable
          leads={filtered}
          showCallFields={activeStatus === "Aranacak"}
          authorNames={authorNames}
        />
      )}
    </div>
  );
}
