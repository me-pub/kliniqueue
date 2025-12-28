import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, User, Calendar } from "lucide-react";
import { db } from "@/db";
import { clinics, polies, schedules, employees, employeeTypes } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import BookingForm from "./booking-form";

export const dynamic = "force-dynamic";

interface Props {
    params: Promise<{ clinicId: string; poliId: string }>;
}

async function getBookingData(clinicId: string, poliId: string) {
    const clinic = await db.query.clinics.findFirst({
        where: and(eq(clinics.id, clinicId), eq(clinics.isActive, true)),
    });

    if (!clinic) return null;

    const poli = await db.query.polies.findFirst({
        where: and(
            eq(polies.id, poliId),
            eq(polies.clinicId, clinicId),
            eq(polies.isActive, true)
        ),
    });

    if (!poli) return null;

    // Get schedules with employees for this poli
    const scheduleList = await db.query.schedules.findMany({
        where: and(eq(schedules.poliId, poliId), eq(schedules.isActive, true)),
        with: {
            employee: {
                with: {
                    employeeType: true,
                },
            },
        },
    });

    return { clinic, poli, schedules: scheduleList };
}

export default async function BookingSchedulePage({ params }: Props) {
    const { clinicId, poliId } = await params;
    const data = await getBookingData(clinicId, poliId);

    if (!data) {
        notFound();
    }

    const { clinic, poli, schedules: scheduleList } = data;

    // Group schedules by employee
    const employeeSchedules = scheduleList.reduce((acc, schedule) => {
        const empId = schedule.employee.id;
        if (!acc[empId]) {
            acc[empId] = {
                employee: schedule.employee,
                schedules: [],
            };
        }
        acc[empId].schedules.push(schedule);
        return acc;
    }, {} as Record<string, { employee: typeof scheduleList[0]["employee"]; schedules: typeof scheduleList }>);

    return (
        <div className="space-y-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm flex-wrap">
                <Link href="/klinik" className="hover:underline">
                    Klinik
                </Link>
                <span className="opacity-50">/</span>
                <Link href={`/booking/${clinicId}`} className="hover:underline">
                    {clinic.name}
                </Link>
                <span className="opacity-50">/</span>
                <span className="font-bold">{poli.name}</span>
            </div>

            {/* Progress */}
            <div className="brutal-card bg-white p-4">
                <div className="flex items-center gap-2 text-sm">
                    <span className="w-8 h-8 bg-[var(--pastel-mint)] border-2 border-black rounded-full flex items-center justify-center font-bold">
                        ✓
                    </span>
                    <span>Klinik</span>
                    <div className="h-1 flex-1 bg-[var(--pastel-mint)] rounded" />
                    <span className="w-8 h-8 bg-[var(--pastel-mint)] border-2 border-black rounded-full flex items-center justify-center font-bold">
                        ✓
                    </span>
                    <span>Poli</span>
                    <div className="h-1 flex-1 bg-[var(--pastel-mint)] rounded" />
                    <span className="w-8 h-8 bg-[var(--pastel-yellow)] border-2 border-black rounded-full flex items-center justify-center font-bold">
                        3
                    </span>
                    <span className="font-bold">Pilih Jadwal</span>
                </div>
            </div>

            <div>
                <h1 className="text-2xl font-bold">Pilih Dokter & Jadwal</h1>
                <p className="text-sm opacity-70">
                    {poli.name} - {clinic.name}
                </p>
            </div>

            {Object.keys(employeeSchedules).length === 0 ? (
                <div className="brutal-card bg-[var(--pastel-yellow)] p-8 text-center">
                    <Calendar size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="font-bold">Tidak ada jadwal tersedia</p>
                    <p className="text-sm opacity-70 mt-1">
                        Belum ada dokter/tenaga medis yang tersedia di poliklinik ini
                    </p>
                </div>
            ) : (
                <BookingForm
                    clinicId={clinicId}
                    poliId={poliId}
                    employeeSchedules={Object.values(employeeSchedules)}
                />
            )}
        </div>
    );
}
