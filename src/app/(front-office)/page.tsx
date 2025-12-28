import Link from "next/link";
import {
    CalendarPlus,
    History,
    Users,
    ClipboardList,
    Clock,
    Building2,
} from "lucide-react";

export default function HomePage() {
    return (
        <div className="space-y-8">
            {/* Hero Section */}
            <section className="brutal-card bg-[var(--pastel-mint)] p-8 text-center">
                <h1 className="text-3xl md:text-4xl font-bold mb-4">
                    Selamat Datang di Kliniqueue
                </h1>
                <p className="text-lg opacity-80 max-w-2xl mx-auto">
                    Sistem antrian rumah sakit yang mudah dan cepat. Daftar, pilih dokter,
                    dan pantau antrian Anda secara real-time.
                </p>
            </section>

            {/* Bento Grid Navigation */}
            <section className="bento-grid">
                {/* Booking - Large Card */}
                <Link
                    href="/booking"
                    className="brutal-card bento-item bento-item-large bg-[var(--pastel-lavender)] hover:bg-[var(--pastel-periwinkle)]"
                >
                    <CalendarPlus size={48} className="mb-3" />
                    <h2 className="text-xl font-bold">Booking Antrian</h2>
                    <p className="text-sm opacity-70 mt-1">
                        Pilih poli, dokter, dan jadwal
                    </p>
                </Link>

                {/* Live Queue */}
                <Link
                    href="/antrian"
                    className="brutal-card bento-item bg-[var(--pastel-yellow)]"
                >
                    <Clock size={40} className="mb-2 animate-pulse-slow" />
                    <h2 className="font-bold">Antrian Live</h2>
                    <p className="text-xs opacity-70">Pantau nomor antrian</p>
                </Link>

                {/* History */}
                <Link
                    href="/riwayat"
                    className="brutal-card bento-item bg-[var(--pastel-peach)]"
                >
                    <History size={40} className="mb-2" />
                    <h2 className="font-bold">Riwayat</h2>
                    <p className="text-xs opacity-70">Lihat kunjungan lalu</p>
                </Link>

                {/* Register */}
                <Link
                    href="/daftar"
                    className="brutal-card bento-item bg-[var(--pastel-pink)]"
                >
                    <Users size={40} className="mb-2" />
                    <h2 className="font-bold">Daftar Baru</h2>
                    <p className="text-xs opacity-70">Pasien baru? Daftar di sini</p>
                </Link>

                {/* My Appointments */}
                <Link
                    href="/booking/status"
                    className="brutal-card bento-item bg-[var(--pastel-sage)]"
                >
                    <ClipboardList size={40} className="mb-2" />
                    <h2 className="font-bold">Status Booking</h2>
                    <p className="text-xs opacity-70">Cek status antrian Anda</p>
                </Link>

                {/* Clinics */}
                <Link
                    href="/klinik"
                    className="brutal-card bento-item bg-white"
                >
                    <Building2 size={40} className="mb-2" />
                    <h2 className="font-bold">Daftar Klinik</h2>
                    <p className="text-xs opacity-70">Lihat semua klinik</p>
                </Link>
            </section>

            {/* Info Cards */}
            <section className="grid md:grid-cols-2 gap-4">
                <div className="brutal-card p-6 bg-white">
                    <h3 className="font-bold text-lg mb-2">📋 Cara Booking</h3>
                    <ol className="list-decimal list-inside space-y-1 text-sm opacity-80">
                        <li>Pilih klinik tujuan</li>
                        <li>Pilih poliklinik yang diinginkan</li>
                        <li>Pilih dokter dan jadwal</li>
                        <li>Pilih jenis pembayaran (Umum/BPJS)</li>
                        <li>Konfirmasi dan dapatkan nomor antrian</li>
                    </ol>
                </div>

                <div className="brutal-card p-6 bg-white">
                    <h3 className="font-bold text-lg mb-2">⏰ Jam Operasional</h3>
                    <div className="text-sm opacity-80 space-y-1">
                        <p>
                            <strong>Senin - Jumat:</strong> 08.00 - 21.00 WIB
                        </p>
                        <p>
                            <strong>Sabtu:</strong> 08.00 - 17.00 WIB
                        </p>
                        <p>
                            <strong>Minggu:</strong> 08.00 - 14.00 WIB
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}
