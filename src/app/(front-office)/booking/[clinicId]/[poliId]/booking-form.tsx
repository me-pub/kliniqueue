"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { User, Calendar, Clock, Loader2, CheckCircle, Check } from "lucide-react";
import { format, addDays } from "date-fns";
import { id } from "date-fns/locale";

interface Schedule {
    id: string;
    day: string;
    startTime: string;
    endTime: string;
    maxPatients: number | null;
}

interface Employee {
    id: string;
    name: string;
    specialization: string | null;
    photo: string | null;
    employeeType: {
        id: string;
        name: string;
    };
}

interface EmployeeSchedule {
    employee: Employee;
    schedules: Schedule[];
}

interface Props {
    clinicId: string;
    poliId: string;
    employeeSchedules: EmployeeSchedule[];
}

const dayNames: Record<string, string> = {
    monday: "Senin",
    tuesday: "Selasa",
    wednesday: "Rabu",
    thursday: "Kamis",
    friday: "Jumat",
    saturday: "Sabtu",
    sunday: "Minggu",
};

const dayOrder = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

// Get next N days with their day names
function getUpcomingDays(count: number) {
    const days = [];
    for (let i = 0; i < count; i++) {
        const date = addDays(new Date(), i);
        const dayName = dayOrder[date.getDay() === 0 ? 6 : date.getDay() - 1];
        days.push({
            date: format(date, "yyyy-MM-dd"),
            dayName,
            displayDate: format(date, "EEEE, d MMMM", { locale: id }),
            isToday: i === 0,
        });
    }
    return days;
}

export default function BookingForm({ clinicId, poliId, employeeSchedules }: Props) {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [step, setStep] = useState<"select" | "confirm" | "success">("select");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Form state
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeSchedule | null>(null);
    const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
    const [selectedDate, setSelectedDate] = useState("");
    const [paymentType, setPaymentType] = useState<"umum" | "bpjs">("umum");

    // Result
    const [queueNumber, setQueueNumber] = useState<number | null>(null);
    const [appointmentId, setAppointmentId] = useState<string | null>(null);

    const upcomingDays = getUpcomingDays(14);

    // Filter days based on selected schedule
    const availableDays = selectedSchedule
        ? upcomingDays.filter((day) => day.dayName === selectedSchedule.day)
        : [];

    const handleSubmit = async () => {
        if (!session?.user?.patientId) {
            router.push("/login?callbackUrl=" + encodeURIComponent(window.location.pathname));
            return;
        }

        if (!selectedEmployee || !selectedSchedule || !selectedDate) {
            setError("Silakan lengkapi semua pilihan");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/appointments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    clinicId,
                    poliId,
                    employeeId: selectedEmployee.employee.id,
                    scheduleId: selectedSchedule.id,
                    appointmentDate: selectedDate,
                    paymentType,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setQueueNumber(data.queueNumber);
                setAppointmentId(data.id);
                setStep("success");
            } else {
                setError(data.error || "Gagal membuat booking");
            }
        } catch {
            setError("Terjadi kesalahan. Silakan coba lagi.");
        } finally {
            setLoading(false);
        }
    };

    if (status === "loading") {
        return (
            <div className="brutal-card bg-white p-8 text-center">
                <Loader2 size={32} className="animate-spin mx-auto" />
                <p className="mt-2">Memuat...</p>
            </div>
        );
    }

    if (step === "success") {
        return (
            <div className="brutal-card bg-[var(--pastel-mint)] p-8 text-center">
                <CheckCircle size={64} className="mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Booking Berhasil!</h2>
                <p className="opacity-80 mb-6">Simpan nomor antrian Anda</p>

                <div className="brutal-card bg-white p-6 mb-6 inline-block">
                    <p className="text-sm font-bold mb-2">Nomor Antrian Anda:</p>
                    <div className="queue-number text-6xl">{queueNumber}</div>
                </div>

                <div className="space-y-2 text-sm mb-6">
                    <p>
                        <strong>Dokter:</strong> {selectedEmployee?.employee.name}
                    </p>
                    <p>
                        <strong>Tanggal:</strong>{" "}
                        {format(new Date(selectedDate), "EEEE, d MMMM yyyy", { locale: id })}
                    </p>
                    <p>
                        <strong>Jam:</strong> {selectedSchedule?.startTime} - {selectedSchedule?.endTime}
                    </p>
                    <p>
                        <strong>Pembayaran:</strong> {paymentType === "bpjs" ? "BPJS" : "Umum"}
                    </p>
                </div>

                <div className="space-y-3">
                    <Link href={`/antrian?id=${appointmentId}`} className="brutal-btn brutal-btn-primary w-full">
                        Lihat Status Antrian
                    </Link>
                    <Link href="/" className="brutal-btn bg-white w-full">
                        Kembali ke Beranda
                    </Link>
                </div>
            </div>
        );
    }

    if (step === "confirm") {
        return (
            <div className="space-y-4">
                <div className="brutal-card bg-white p-6">
                    <h2 className="font-bold text-lg mb-4">Konfirmasi Booking</h2>

                    <div className="space-y-3">
                        <div className="flex justify-between py-2 border-b-2 border-dashed">
                            <span className="opacity-70">Dokter</span>
                            <span className="font-bold">{selectedEmployee?.employee.name}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b-2 border-dashed">
                            <span className="opacity-70">Hari</span>
                            <span className="font-bold">
                                {format(new Date(selectedDate), "EEEE, d MMMM yyyy", { locale: id })}
                            </span>
                        </div>
                        <div className="flex justify-between py-2 border-b-2 border-dashed">
                            <span className="opacity-70">Jam</span>
                            <span className="font-bold">
                                {selectedSchedule?.startTime} - {selectedSchedule?.endTime}
                            </span>
                        </div>
                        <div className="flex justify-between py-2">
                            <span className="opacity-70">Pembayaran</span>
                            <span className="font-bold">{paymentType === "bpjs" ? "BPJS" : "Umum"}</span>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="brutal-card bg-[var(--pastel-pink)] p-3 text-sm">{error}</div>
                )}

                <div className="grid grid-cols-2 gap-3">
                    <button
                        onClick={() => setStep("select")}
                        className="brutal-btn bg-white"
                        disabled={loading}
                    >
                        Kembali
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="brutal-btn brutal-btn-primary"
                        disabled={loading}
                    >
                        {loading ? <Loader2 size={20} className="animate-spin" /> : "Konfirmasi"}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Employee Selection */}
            <div>
                <h3 className="font-bold mb-3">1. Pilih Dokter/Tenaga Medis</h3>
                <div className="grid gap-3 md:grid-cols-2">
                    {employeeSchedules.map(({ employee, schedules }) => (
                        <button
                            key={employee.id}
                            onClick={() => {
                                setSelectedEmployee({ employee, schedules });
                                setSelectedSchedule(null);
                                setSelectedDate("");
                            }}
                            className={`brutal-card p-4 text-left transition-all ${selectedEmployee?.employee.id === employee.id
                                ? "bg-[var(--pastel-mint)] border-[4px] shadow-[6px_6px_0_black] scale-[1.02]"
                                : "bg-white hover:bg-gray-50"
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 border-2 border-black rounded-full flex items-center justify-center ${selectedEmployee?.employee.id === employee.id ? "bg-green-400" : "bg-[var(--pastel-lavender)]"}`}>
                                    {selectedEmployee?.employee.id === employee.id ? <Check size={24} strokeWidth={3} /> : <User size={24} />}
                                </div>
                                <div className="flex-1">
                                    <p className="font-bold">{employee.name}</p>
                                    <p className="text-sm opacity-70">{employee.employeeType.name}</p>
                                    {employee.specialization && (
                                        <p className="text-xs opacity-50">{employee.specialization}</p>
                                    )}
                                </div>
                                {selectedEmployee?.employee.id === employee.id && (
                                    <div className="brutal-badge bg-green-400 text-xs">Dipilih</div>
                                )}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Schedule Selection */}
            {selectedEmployee && (
                <div>
                    <h3 className="font-bold mb-3">2. Pilih Jadwal</h3>
                    <div className="grid gap-2 grid-cols-2 md:grid-cols-4">
                        {selectedEmployee.schedules.map((schedule) => (
                            <button
                                key={schedule.id}
                                onClick={() => {
                                    setSelectedSchedule(schedule);
                                    setSelectedDate("");
                                }}
                                className={`brutal-card p-3 text-center transition-all relative ${selectedSchedule?.id === schedule.id
                                    ? "bg-yellow-300 border-[4px] shadow-[5px_5px_0_black]"
                                    : "bg-white hover:bg-gray-50"
                                    }`}
                            >
                                {selectedSchedule?.id === schedule.id && (
                                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 border-2 border-black rounded-full flex items-center justify-center">
                                        <Check size={14} strokeWidth={3} />
                                    </div>
                                )}
                                <p className="font-bold">{dayNames[schedule.day]}</p>
                                <p className="text-sm opacity-70">
                                    {schedule.startTime} - {schedule.endTime}
                                </p>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Date Selection */}
            {selectedSchedule && (
                <div>
                    <h3 className="font-bold mb-3">3. Pilih Tanggal</h3>
                    <div className="grid gap-2 grid-cols-1 md:grid-cols-2">
                        {availableDays.map((day) => (
                            <button
                                key={day.date}
                                onClick={() => setSelectedDate(day.date)}
                                className={`brutal-card p-3 text-left transition-all relative ${selectedDate === day.date
                                    ? "bg-blue-200 border-[4px] shadow-[5px_5px_0_black]"
                                    : "bg-white hover:bg-gray-50"
                                    }`}
                            >
                                {selectedDate === day.date && (
                                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 border-2 border-black rounded-full flex items-center justify-center">
                                        <Check size={14} strokeWidth={3} />
                                    </div>
                                )}
                                <div className="flex items-center gap-3">
                                    <Calendar size={20} />
                                    <div>
                                        <p className="font-bold">{day.displayDate}</p>
                                        {day.isToday && (
                                            <span className="brutal-badge bg-[var(--pastel-mint)] text-xs">
                                                Hari Ini
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Payment Type */}
            {selectedDate && (
                <div>
                    <h3 className="font-bold mb-3">4. Jenis Pembayaran</h3>
                    <div className="grid gap-3 grid-cols-2">
                        <button
                            onClick={() => setPaymentType("umum")}
                            className={`brutal-card p-4 text-center transition-all relative ${paymentType === "umum"
                                ? "bg-orange-300 border-[4px] shadow-[5px_5px_0_black]"
                                : "bg-white hover:bg-gray-50"
                                }`}
                        >
                            {paymentType === "umum" && (
                                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 border-2 border-black rounded-full flex items-center justify-center">
                                    <Check size={14} strokeWidth={3} />
                                </div>
                            )}
                            <p className="font-bold">Umum</p>
                            <p className="text-xs opacity-70">Bayar mandiri</p>
                        </button>
                        <button
                            onClick={() => setPaymentType("bpjs")}
                            className={`brutal-card p-4 text-center transition-all relative ${paymentType === "bpjs"
                                ? "bg-emerald-300 border-[4px] shadow-[5px_5px_0_black]"
                                : "bg-white hover:bg-gray-50"
                                }`}
                        >
                            {paymentType === "bpjs" && (
                                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 border-2 border-black rounded-full flex items-center justify-center">
                                    <Check size={14} strokeWidth={3} />
                                </div>
                            )}
                            <p className="font-bold">BPJS</p>
                            <p className="text-xs opacity-70">Peserta BPJS</p>
                        </button>
                    </div>
                </div>
            )}

            {/* Continue Button */}
            {selectedDate && (
                <div>
                    {!session ? (
                        <Link
                            href={`/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`}
                            className="brutal-btn brutal-btn-primary w-full text-lg py-4"
                        >
                            Login untuk Melanjutkan
                        </Link>
                    ) : (
                        <button
                            onClick={() => setStep("confirm")}
                            className="brutal-btn brutal-btn-primary w-full text-lg py-4"
                        >
                            Lanjutkan ke Konfirmasi
                        </button>
                    )}
                </div>
            )}

            {error && (
                <div className="brutal-card bg-[var(--pastel-pink)] p-3 text-sm">{error}</div>
            )}
        </div>
    );
}
