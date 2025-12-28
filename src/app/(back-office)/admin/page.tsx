import {
    Users,
    CalendarCheck,
    Clock,
    TrendingUp,
    Building2,
    Stethoscope,
} from "lucide-react";

// Dummy stats for now - will be replaced with real data
const stats = [
    {
        label: "Pasien Hari Ini",
        value: "42",
        icon: Users,
        color: "bg-[var(--pastel-mint)]",
    },
    {
        label: "Antrian Aktif",
        value: "12",
        icon: Clock,
        color: "bg-[var(--pastel-yellow)]",
    },
    {
        label: "Selesai",
        value: "30",
        icon: CalendarCheck,
        color: "bg-[var(--pastel-sage)]",
    },
    {
        label: "Trend Bulanan",
        value: "+15%",
        icon: TrendingUp,
        color: "bg-[var(--pastel-lavender)]",
    },
];

export default function AdminDashboard() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold">Dashboard</h1>
                <p className="text-sm opacity-70">
                    Selamat datang di panel administrasi Kliniqueue
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div
                            key={stat.label}
                            className={`brutal-card p-4 ${stat.color}`}
                        >
                            <div className="flex items-center justify-between">
                                <Icon size={24} />
                                <span className="text-2xl font-bold">{stat.value}</span>
                            </div>
                            <p className="text-sm mt-2 font-medium">{stat.label}</p>
                        </div>
                    );
                })}
            </div>

            {/* Quick Actions */}
            <div className="brutal-card p-6 bg-white">
                <h2 className="font-bold text-lg mb-4">Aksi Cepat</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <button className="brutal-btn brutal-btn-primary flex-col h-24">
                        <Users size={24} />
                        <span className="text-sm mt-1">Pasien Baru</span>
                    </button>
                    <button className="brutal-btn brutal-btn-secondary flex-col h-24">
                        <Clock size={24} />
                        <span className="text-sm mt-1">Panggil Antrian</span>
                    </button>
                    <button className="brutal-btn bg-[var(--pastel-peach)] flex-col h-24">
                        <Building2 size={24} />
                        <span className="text-sm mt-1">Kelola Klinik</span>
                    </button>
                    <button className="brutal-btn bg-[var(--pastel-lavender)] flex-col h-24">
                        <Stethoscope size={24} />
                        <span className="text-sm mt-1">Jadwal Dokter</span>
                    </button>
                </div>
            </div>

            {/* Live Queue Preview */}
            <div className="grid md:grid-cols-2 gap-4">
                <div className="brutal-card p-6 bg-white">
                    <h2 className="font-bold text-lg mb-4">Antrian Aktif</h2>
                    <div className="space-y-3">
                        {[
                            { poli: "Poli Umum", current: 5, waiting: 8 },
                            { poli: "Poli Gigi", current: 3, waiting: 5 },
                            { poli: "Poli Anak", current: 7, waiting: 12 },
                        ].map((queue) => (
                            <div
                                key={queue.poli}
                                className="flex items-center justify-between p-3 border-2 border-black rounded-lg"
                            >
                                <div>
                                    <p className="font-bold">{queue.poli}</p>
                                    <p className="text-xs opacity-70">
                                        Menunggu: {queue.waiting} pasien
                                    </p>
                                </div>
                                <div className="queue-card py-2 px-4">
                                    <span className="text-2xl font-bold">{queue.current}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="brutal-card p-6 bg-white">
                    <h2 className="font-bold text-lg mb-4">Booking Terbaru</h2>
                    <div className="space-y-3">
                        {[
                            { name: "Ahmad S.", poli: "Poli Umum", time: "09:30", type: "BPJS" },
                            { name: "Siti M.", poli: "Poli Gigi", time: "10:00", type: "Umum" },
                            { name: "Budi P.", poli: "Poli Anak", time: "10:30", type: "BPJS" },
                        ].map((booking, i) => (
                            <div
                                key={i}
                                className="flex items-center justify-between p-3 border-2 border-black rounded-lg"
                            >
                                <div>
                                    <p className="font-bold">{booking.name}</p>
                                    <p className="text-xs opacity-70">
                                        {booking.poli} • {booking.time}
                                    </p>
                                </div>
                                <span
                                    className={`brutal-badge ${booking.type === "BPJS"
                                            ? "bg-[var(--pastel-mint)]"
                                            : "bg-[var(--pastel-peach)]"
                                        }`}
                                >
                                    {booking.type}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
