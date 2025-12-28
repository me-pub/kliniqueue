"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Clock, Users, RefreshCw, CheckCircle, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Suspense } from "react";

interface QueueData {
    clinicName: string;
    poliName: string;
    currentNumber: number;
    myNumber: number | null;
    myStatus: string | null;
    totalWaiting: number;
    estimatedWait: number;
}

function AntrianContent() {
    const searchParams = useSearchParams();
    const appointmentId = searchParams.get("id");

    const [queueData, setQueueData] = useState<QueueData | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const fetchQueue = async (showRefresh = false) => {
        if (showRefresh) setRefreshing(true);

        try {
            const url = appointmentId
                ? `/api/queue?appointmentId=${appointmentId}`
                : "/api/queue";

            const response = await fetch(url);
            const data = await response.json();

            if (response.ok) {
                setQueueData(data);
                setError("");
            } else {
                setError(data.error || "Gagal memuat data antrian");
            }
        } catch {
            setError("Terjadi kesalahan");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchQueue();

        // Auto refresh every 30 seconds
        const interval = setInterval(() => fetchQueue(), 30000);
        return () => clearInterval(interval);
    }, [appointmentId]);

    if (loading) {
        return (
            <div className="brutal-card bg-white p-8 text-center">
                <Loader2 size={48} className="animate-spin mx-auto mb-4" />
                <p>Memuat data antrian...</p>
            </div>
        );
    }

    if (error || !queueData) {
        return (
            <div className="space-y-6">
                <div className="brutal-card bg-[var(--pastel-yellow)] p-8 text-center">
                    <Clock size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="font-bold">
                        {appointmentId ? "Booking tidak ditemukan" : "Tidak ada antrian aktif"}
                    </p>
                    <p className="text-sm opacity-70 mt-1">
                        {appointmentId
                            ? "ID booking tidak valid atau sudah selesai"
                            : "Anda belum memiliki antrian hari ini"}
                    </p>
                </div>
                <Link href="/booking" className="brutal-btn brutal-btn-primary w-full">
                    Buat Booking Baru
                </Link>
            </div>
        );
    }

    const isMyTurn = queueData.myNumber === queueData.currentNumber;
    const isPast = queueData.myNumber && queueData.myNumber < queueData.currentNumber;

    return (
        <div className="space-y-6">
            {/* Current Queue Display */}
            <div className="brutal-card bg-[var(--pastel-mint)] p-6 text-center">
                <p className="text-sm font-bold mb-2 opacity-70">ANTRIAN SAAT INI</p>
                <div className="queue-number text-7xl mb-2">{queueData.currentNumber}</div>
                <p className="font-bold">{queueData.poliName}</p>
                <p className="text-sm opacity-70">{queueData.clinicName}</p>

                <button
                    onClick={() => fetchQueue(true)}
                    disabled={refreshing}
                    className="brutal-btn bg-white mt-4 text-sm"
                >
                    {refreshing ? (
                        <Loader2 size={16} className="animate-spin" />
                    ) : (
                        <RefreshCw size={16} />
                    )}
                    Refresh
                </button>
            </div>

            {/* My Queue Number */}
            {queueData.myNumber && (
                <div className={`brutal-card p-6 text-center ${isMyTurn
                        ? "bg-[var(--pastel-yellow)] animate-pulse-slow"
                        : isPast
                            ? "bg-[var(--pastel-sage)]"
                            : "bg-white"
                    }`}>
                    {isMyTurn ? (
                        <>
                            <CheckCircle size={48} className="mx-auto mb-2" />
                            <p className="text-xl font-bold">GILIRAN ANDA!</p>
                            <p className="text-sm opacity-70">Silakan menuju loket</p>
                        </>
                    ) : isPast ? (
                        <>
                            <CheckCircle size={32} className="mx-auto mb-2 opacity-50" />
                            <p className="font-bold opacity-70">Nomor Anda sudah dipanggil</p>
                        </>
                    ) : (
                        <>
                            <p className="text-sm opacity-70 mb-2">Nomor Antrian Anda</p>
                            <div className="text-5xl font-bold mb-2">{queueData.myNumber}</div>
                            <div className="brutal-badge bg-[var(--pastel-periwinkle)]">
                                {queueData.myNumber - queueData.currentNumber} antrian lagi
                            </div>
                            <p className="text-sm opacity-70 mt-3">
                                Estimasi: ~{queueData.estimatedWait} menit
                            </p>
                        </>
                    )}
                </div>
            )}

            {/* Queue Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="brutal-card bg-white p-4 text-center">
                    <Users size={24} className="mx-auto mb-2 opacity-50" />
                    <p className="text-2xl font-bold">{queueData.totalWaiting}</p>
                    <p className="text-xs opacity-70">Menunggu</p>
                </div>
                <div className="brutal-card bg-white p-4 text-center">
                    <Clock size={24} className="mx-auto mb-2 opacity-50" />
                    <p className="text-2xl font-bold">~{queueData.estimatedWait}</p>
                    <p className="text-xs opacity-70">Menit/Pasien</p>
                </div>
            </div>

            {/* Today's Date */}
            <div className="text-center text-sm opacity-70">
                {format(new Date(), "EEEE, d MMMM yyyy", { locale: id })}
            </div>
        </div>
    );
}

export default function AntrianPage() {
    return (
        <div className="max-w-lg mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl font-bold">Live Antrian</h1>
                <p className="text-sm opacity-70">Pantau nomor antrian secara real-time</p>
            </div>

            <Suspense fallback={
                <div className="brutal-card bg-white p-8 text-center">
                    <Loader2 size={48} className="animate-spin mx-auto" />
                </div>
            }>
                <AntrianContent />
            </Suspense>
        </div>
    );
}
