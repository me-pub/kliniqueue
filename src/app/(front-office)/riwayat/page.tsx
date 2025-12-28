"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Calendar, Clock, User, Building2, Loader2, FileText } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface Appointment {
    id: string;
    appointmentDate: string;
    queueNumber: number;
    status: string;
    paymentType: string;
    clinic: { name: string };
    poli: { name: string };
    employee: {
        name: string;
        employeeType: { name: string };
    };
}

const statusColors: Record<string, string> = {
    pending: "bg-[var(--pastel-yellow)]",
    confirmed: "bg-[var(--pastel-periwinkle)]",
    in_queue: "bg-[var(--pastel-peach)]",
    in_progress: "bg-[var(--pastel-mint)]",
    completed: "bg-[var(--pastel-sage)]",
    cancelled: "bg-[var(--pastel-pink)]",
    no_show: "bg-gray-200",
};

const statusLabels: Record<string, string> = {
    pending: "Menunggu Konfirmasi",
    confirmed: "Terkonfirmasi",
    in_queue: "Dalam Antrian",
    in_progress: "Sedang Dilayani",
    completed: "Selesai",
    cancelled: "Dibatalkan",
    no_show: "Tidak Hadir",
};

export default function RiwayatPage() {
    const { data: session, status } = useSession();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === "authenticated") {
            fetch("/api/appointments")
                .then((res) => res.json())
                .then((data) => {
                    if (Array.isArray(data)) {
                        setAppointments(data);
                    }
                })
                .finally(() => setLoading(false));
        } else if (status === "unauthenticated") {
            setLoading(false);
        }
    }, [status]);

    if (status === "loading" || loading) {
        return (
            <div className="brutal-card bg-white p-8 text-center">
                <Loader2 size={48} className="animate-spin mx-auto mb-4" />
                <p>Memuat riwayat...</p>
            </div>
        );
    }

    if (status === "unauthenticated") {
        return (
            <div className="max-w-lg mx-auto space-y-6">
                <div className="brutal-card bg-[var(--pastel-yellow)] p-8 text-center">
                    <User size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="font-bold">Login diperlukan</p>
                    <p className="text-sm opacity-70 mt-1">
                        Silakan login untuk melihat riwayat kunjungan
                    </p>
                </div>
                <Link href="/login" className="brutal-btn brutal-btn-primary w-full">
                    Login Sekarang
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Riwayat Kunjungan</h1>
                <p className="text-sm opacity-70">
                    Daftar semua booking dan kunjungan Anda
                </p>
            </div>

            {appointments.length === 0 ? (
                <div className="brutal-card bg-white p-8 text-center">
                    <FileText size={48} className="mx-auto mb-4 opacity-30" />
                    <p className="font-bold">Belum ada riwayat</p>
                    <p className="text-sm opacity-70 mt-1">
                        Anda belum pernah melakukan booking
                    </p>
                    <Link href="/booking" className="brutal-btn brutal-btn-primary mt-4">
                        Buat Booking Pertama
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {appointments.map((appointment) => (
                        <div key={appointment.id} className="brutal-card bg-white p-4">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-[var(--pastel-lavender)] border-2 border-black rounded-xl flex items-center justify-center font-bold text-lg">
                                        {appointment.queueNumber}
                                    </div>
                                    <div>
                                        <p className="font-bold">{appointment.poli.name}</p>
                                        <p className="text-sm opacity-70">{appointment.clinic.name}</p>
                                    </div>
                                </div>
                                <span className={`brutal-badge ${statusColors[appointment.status]}`}>
                                    {statusLabels[appointment.status]}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <div className="flex items-center gap-2">
                                    <Calendar size={14} className="opacity-50" />
                                    <span>
                                        {format(new Date(appointment.appointmentDate), "d MMM yyyy", {
                                            locale: id,
                                        })}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <User size={14} className="opacity-50" />
                                    <span>{appointment.employee.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Building2 size={14} className="opacity-50" />
                                    <span>{appointment.employee.employeeType.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`brutal-badge text-xs ${appointment.paymentType === "bpjs"
                                                ? "bg-[var(--pastel-mint)]"
                                                : "bg-[var(--pastel-peach)]"
                                            }`}
                                    >
                                        {appointment.paymentType.toUpperCase()}
                                    </span>
                                </div>
                            </div>

                            {["pending", "confirmed", "in_queue"].includes(appointment.status) && (
                                <Link
                                    href={`/antrian?id=${appointment.id}`}
                                    className="brutal-btn bg-[var(--pastel-yellow)] w-full mt-3 text-sm"
                                >
                                    <Clock size={16} />
                                    Lihat Antrian
                                </Link>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
