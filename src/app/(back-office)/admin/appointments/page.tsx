"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Clock, Play, SkipForward, CheckCircle, Loader2, Users } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface QueueItem {
    id: string;
    queueNumber: number;
    status: string;
    paymentType: string;
    patient: {
        name: string;
        rekamMedisId: string;
    };
}

interface PoliQueue {
    poliId: string;
    poliName: string;
    currentNumber: number;
    waiting: QueueItem[];
}

export default function AppointmentsPage() {
    const { data: session } = useSession();
    const [queues, setQueues] = useState<PoliQueue[]>([]);
    const [loading, setLoading] = useState(true);
    const [calling, setCalling] = useState<string | null>(null);

    const today = format(new Date(), "yyyy-MM-dd");

    const fetchQueues = async () => {
        try {
            const res = await fetch(`/api/admin/appointments?date=${today}`);
            const data = await res.json();
            if (Array.isArray(data)) setQueues(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQueues();
        const interval = setInterval(fetchQueues, 15000); // Refresh every 15s
        return () => clearInterval(interval);
    }, []);

    const callNext = async (poliId: string) => {
        setCalling(poliId);
        try {
            await fetch("/api/admin/appointments/call-next", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ poliId, date: today }),
            });
            fetchQueues();
        } finally {
            setCalling(null);
        }
    };

    const markComplete = async (appointmentId: string) => {
        await fetch(`/api/admin/appointments/${appointmentId}/complete`, {
            method: "POST",
        });
        fetchQueues();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 size={48} className="animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Manajemen Antrian</h1>
                <p className="text-sm opacity-70">
                    {format(new Date(), "EEEE, d MMMM yyyy", { locale: id })}
                </p>
            </div>

            {queues.length === 0 ? (
                <div className="brutal-card bg-[var(--pastel-yellow)] p-8 text-center">
                    <Users size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="font-bold">Tidak ada antrian hari ini</p>
                </div>
            ) : (
                <div className="grid gap-6 lg:grid-cols-2">
                    {queues.map((poli) => (
                        <div key={poli.poliId} className="brutal-card bg-white p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="font-bold text-lg">{poli.poliName}</h2>
                                <button
                                    onClick={() => callNext(poli.poliId)}
                                    disabled={calling === poli.poliId || poli.waiting.length === 0}
                                    className="brutal-btn brutal-btn-primary text-sm"
                                >
                                    {calling === poli.poliId ? (
                                        <Loader2 size={16} className="animate-spin" />
                                    ) : (
                                        <SkipForward size={16} />
                                    )}
                                    Panggil Berikutnya
                                </button>
                            </div>

                            {/* Current Number */}
                            <div className="queue-card text-center mb-4">
                                <p className="text-xs opacity-70 mb-1">Nomor Saat Ini</p>
                                <div className="queue-number text-5xl">{poli.currentNumber}</div>
                            </div>

                            {/* Waiting List */}
                            <div className="space-y-2">
                                <p className="text-sm font-bold opacity-70">
                                    Menunggu ({poli.waiting.length})
                                </p>
                                {poli.waiting.length === 0 ? (
                                    <p className="text-sm opacity-50 text-center py-4">
                                        Tidak ada pasien menunggu
                                    </p>
                                ) : (
                                    poli.waiting.slice(0, 5).map((item) => (
                                        <div
                                            key={item.id}
                                            className={`flex items-center justify-between p-3 border-2 border-black rounded-lg ${item.status === "in_progress"
                                                    ? "bg-[var(--pastel-mint)]"
                                                    : "bg-gray-50"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="w-10 h-10 bg-white border-2 border-black rounded-lg flex items-center justify-center font-bold">
                                                    {item.queueNumber}
                                                </span>
                                                <div>
                                                    <p className="font-bold text-sm">{item.patient.name}</p>
                                                    <p className="text-xs opacity-70">
                                                        {item.patient.rekamMedisId}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`brutal-badge text-xs ${item.paymentType === "bpjs"
                                                            ? "bg-[var(--pastel-mint)]"
                                                            : "bg-[var(--pastel-peach)]"
                                                        }`}
                                                >
                                                    {item.paymentType.toUpperCase()}
                                                </span>
                                                {item.status === "in_progress" && (
                                                    <button
                                                        onClick={() => markComplete(item.id)}
                                                        className="brutal-btn bg-[var(--pastel-sage)] p-2"
                                                        title="Selesai"
                                                    >
                                                        <CheckCircle size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
