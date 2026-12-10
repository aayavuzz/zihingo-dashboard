import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, Baby, Phone } from "lucide-react";
import { prisma } from "@/lib/db";
import { Badge, Card, PageHeader } from "@/components/ui";
import { LeadEditor, toTRDisplay } from "@/components/lead-editor";
import { turkeyDateStr } from "@/lib/time";

export const dynamic = "force-dynamic";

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

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [lead, users] = await Promise.all([
    prisma.lead.findUnique({
      where: { id },
      include: { notes: { orderBy: { date: "desc" } } },
    }),
    prisma.user.findMany({ select: { email: true, name: true } }),
  ]);

  if (!lead) notFound();

  const authorNames = new Map(
    users.filter((u) => u.name?.trim()).map((u) => [u.email, u.name!.trim()])
  );

  const title = lead.contactName ?? lead.studentName ?? "İsimsiz talep";
  const details = [
    lead.studentName && `Öğrenci: ${lead.studentName}`,
    lead.age && `${lead.age} yaş`,
    lead.grade && `${lead.grade}. sınıf`,
    lead.school,
    lead.location,
  ].filter(Boolean);

  return (
    <div>
      <Link href="/takip-listesi" className="text-xs text-brand-600 hover:underline">
        ← Takip Listesi
      </Link>

      <PageHeader
        title={title}
        description={details.length > 0 ? details.join(" · ") : undefined}
        action={
          <span className="flex items-center gap-2">
            {lead.type === "OkulOncesi" && (
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-pink-400 via-purple-400 to-amber-400 text-white">
                <Baby size={13} />
              </span>
            )}
            <Badge value={lead.status} />
          </span>
        }
      />

      <div className="flex flex-wrap items-center gap-2 -mt-4 mb-4">
        {lead.phone?.trim() && (
          <a
            href={`tel:${lead.phone.replace(/\s/g, "")}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 ring-1 ring-brand-200 px-2.5 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-100"
          >
            <Phone size={13} />
            {lead.phone}
          </a>
        )}
        {lead.status === "Aranacak" && lead.callDate && (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-50 ring-1 ring-cyan-200 px-2.5 py-1.5 text-xs font-medium text-cyan-700">
            <AlertTriangle size={13} />
            Aranacak: {toTRDisplay(lead.callDate)}
            {lead.callTime ? ` · ${lead.callTime}` : ""}
          </span>
        )}
        {lead.appointmentDate && (
          <Link
            href="/randevular"
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 ring-1 ring-violet-200 px-2.5 py-1.5 text-xs font-medium text-violet-700 hover:bg-violet-100"
          >
            Randevu: {toTRDisplay(lead.appointmentDate)}
            {lead.appointmentTime ? ` · ${lead.appointmentTime}` : ""}
          </Link>
        )}
      </div>

      <Card className="p-5">
        <LeadEditor
          lead={lead}
          authorNames={authorNames}
          todayISO={turkeyDateStr()}
          statusOptions={STATUS_OPTIONS}
          typeOptions={TYPE_OPTIONS}
        />
      </Card>
    </div>
  );
}
