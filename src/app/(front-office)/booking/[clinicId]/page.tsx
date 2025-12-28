import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Stethoscope } from "lucide-react";
import { db } from "@/db";
import { clinics, polies } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export const dynamic = "force-dynamic";

interface Props {
    params: Promise<{ clinicId: string }>;
}

async function getClinicWithPolies(clinicId: string) {
    const clinic = await db.query.clinics.findFirst({
        where: and(eq(clinics.id, clinicId), eq(clinics.isActive, true)),
    });

    if (!clinic) return null;

    const poliList = await db.query.polies.findMany({
        where: and(eq(polies.clinicId, clinicId), eq(polies.isActive, true)),
    });

    return { clinic, polies: poliList };
}

export default async function BookingClinicPage({ params }: Props) {
    const { clinicId } = await params;
    const data = await getClinicWithPolies(clinicId);

    if (!data) {
        notFound();
    }

    const { clinic, polies: poliList } = data;

    return (
        <div className="space-y-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm">
                <Link href="/klinik" className="hover:underline flex items-center gap-1">
                    <ArrowLeft size={16} />
                    Kembali
                </Link>
                <span className="opacity-50">/</span>
                <span className="font-bold">{clinic.name}</span>
            </div>

            {/* Progress */}
            <div className="brutal-card bg-white p-4">
                <div className="flex items-center gap-2 text-sm">
                    <span className="w-8 h-8 bg-[var(--pastel-mint)] border-2 border-black rounded-full flex items-center justify-center font-bold">
                        1
                    </span>
                    <span className="font-bold">Pilih Klinik</span>
                    <div className="h-1 flex-1 bg-[var(--pastel-mint)] rounded" />
                    <span className="w-8 h-8 bg-[var(--pastel-yellow)] border-2 border-black rounded-full flex items-center justify-center font-bold">
                        2
                    </span>
                    <span className="font-medium">Pilih Poli</span>
                    <div className="h-1 flex-1 bg-gray-200 rounded" />
                    <span className="w-8 h-8 bg-gray-200 border-2 border-gray-300 rounded-full flex items-center justify-center font-bold text-gray-400">
                        3
                    </span>
                    <span className="text-gray-400">Pilih Jadwal</span>
                </div>
            </div>

            <div>
                <h1 className="text-2xl font-bold">Pilih Poliklinik</h1>
                <p className="text-sm opacity-70">
                    {clinic.name} - Pilih poliklinik yang Anda tuju
                </p>
            </div>

            {poliList.length === 0 ? (
                <div className="brutal-card bg-[var(--pastel-yellow)] p-8 text-center">
                    <Stethoscope size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="font-bold">Belum ada poliklinik</p>
                    <p className="text-sm opacity-70 mt-1">
                        Klinik ini belum memiliki poliklinik aktif
                    </p>
                </div>
            ) : (
                <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {poliList.map((poli) => (
                        <Link
                            key={poli.id}
                            href={`/booking/${clinicId}/${poli.id}`}
                            className="brutal-card bento-item bg-white hover:bg-[var(--pastel-lavender)] transition-colors"
                        >
                            <div className="w-14 h-14 bg-[var(--pastel-periwinkle)] border-2 border-black rounded-xl flex items-center justify-center mb-3">
                                <Stethoscope size={28} />
                            </div>
                            <h2 className="font-bold text-center">{poli.name}</h2>
                            {poli.description && (
                                <p className="text-xs opacity-70 text-center mt-1 line-clamp-2">
                                    {poli.description}
                                </p>
                            )}
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
