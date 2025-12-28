"use client";

import { useSession } from "next-auth/react";
import { Settings, User, Building2, Shield } from "lucide-react";

export default function SettingsPage() {
    const { data: session } = useSession();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Pengaturan</h1>
                <p className="text-sm opacity-70">Konfigurasi sistem dan profil</p>
            </div>

            {/* Profile Card */}
            <div className="brutal-card bg-white p-6">
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <User size={20} />
                    Profil Saya
                </h2>
                <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b-2 border-dashed">
                        <span className="opacity-70">Email</span>
                        <span className="font-bold">{session?.user?.email || "-"}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b-2 border-dashed">
                        <span className="opacity-70">Role</span>
                        <span className="brutal-badge bg-[var(--pastel-periwinkle)]">
                            {session?.user?.role || "-"}
                        </span>
                    </div>
                    <div className="flex justify-between py-2">
                        <span className="opacity-70">Clinic ID</span>
                        <span className="font-mono text-sm">{session?.user?.clinicId || "All Clinics"}</span>
                    </div>
                </div>
            </div>

            {/* System Info */}
            <div className="brutal-card bg-[var(--pastel-sage)] p-6">
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Settings size={20} />
                    Informasi Sistem
                </h2>
                <div className="space-y-2 text-sm">
                    <p><strong>Aplikasi:</strong> Kliniqueue v1.0.0</p>
                    <p><strong>Framework:</strong> Next.js 16</p>
                    <p><strong>Database:</strong> MySQL + Drizzle ORM</p>
                    <p><strong>Authentication:</strong> NextAuth v5</p>
                </div>
            </div>

            {/* Permissions Info */}
            <div className="brutal-card bg-white p-6">
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Shield size={20} />
                    Hak Akses
                </h2>
                <div className="grid gap-3">
                    <div className="p-3 border-2 border-black rounded-lg bg-[var(--pastel-mint)]">
                        <p className="font-bold">Super Admin</p>
                        <p className="text-sm opacity-70">Kelola semua klinik, karyawan, dan pengaturan sistem</p>
                    </div>
                    <div className="p-3 border-2 border-black rounded-lg bg-[var(--pastel-periwinkle)]">
                        <p className="font-bold">Clinic Admin</p>
                        <p className="text-sm opacity-70">Kelola karyawan, poli, dan jadwal klinik sendiri</p>
                    </div>
                    <div className="p-3 border-2 border-black rounded-lg bg-[var(--pastel-yellow)]">
                        <p className="font-bold">Employee</p>
                        <p className="text-sm opacity-70">Kelola antrian dan lihat appointment</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
