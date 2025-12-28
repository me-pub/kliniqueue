import Link from "next/link";
import { Building2, MapPin, Phone, Clock } from "lucide-react";
import { db } from "@/db";
import { clinics } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

async function getClinics() {
    return await db.query.clinics.findMany({
        where: eq(clinics.isActive, true),
    });
}

export default async function KlinikPage() {
    const clinicList = await getClinics();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Pilih Klinik</h1>
                <p className="text-sm opacity-70">
                    Pilih klinik tujuan untuk memulai booking
                </p>
            </div>

            {clinicList.length === 0 ? (
                <div className="brutal-card bg-[var(--pastel-yellow)] p-8 text-center">
                    <Building2 size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="font-bold">Belum ada klinik terdaftar</p>
                    <p className="text-sm opacity-70 mt-1">
                        Hubungi administrator untuk menambahkan klinik
                    </p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {clinicList.map((clinic) => (
                        <Link
                            key={clinic.id}
                            href={`/booking/${clinic.id}`}
                            className="brutal-card bg-white p-6 hover:bg-[var(--pastel-mint)] transition-colors"
                        >
                            <div className="flex items-start gap-4">
                                <div className="w-16 h-16 bg-[var(--pastel-lavender)] border-2 border-black rounded-xl flex items-center justify-center shrink-0">
                                    <Building2 size={32} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h2 className="font-bold text-lg truncate">{clinic.name}</h2>
                                    {clinic.address && (
                                        <p className="text-sm opacity-70 flex items-start gap-1 mt-1">
                                            <MapPin size={14} className="shrink-0 mt-0.5" />
                                            <span className="line-clamp-2">{clinic.address}</span>
                                        </p>
                                    )}
                                    {clinic.phone && (
                                        <p className="text-sm opacity-70 flex items-center gap-1 mt-1">
                                            <Phone size={14} />
                                            {clinic.phone}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="mt-4 flex items-center gap-2 text-sm">
                                <Clock size={14} />
                                <span>Lihat jadwal & booking →</span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
