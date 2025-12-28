"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, Loader2, CheckCircle, User } from "lucide-react";

export default function LupaIdPage() {
    const [step, setStep] = useState<"form" | "result">("form");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [foundRmId, setFoundRmId] = useState("");
    const [foundName, setFoundName] = useState("");

    const [nik, setNik] = useState("");
    const [phone, setPhone] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/patients/lookup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nik, phone }),
            });

            const data = await response.json();

            if (response.ok) {
                setFoundRmId(data.rekamMedisId);
                setFoundName(data.name);
                setStep("result");
            } else {
                setError(data.error || "Data tidak ditemukan");
            }
        } catch {
            setError("Terjadi kesalahan. Silakan coba lagi.");
        } finally {
            setLoading(false);
        }
    };

    if (step === "result") {
        return (
            <div className="max-w-md mx-auto">
                <Link
                    href="/login"
                    className="inline-flex items-center gap-2 text-sm mb-6 hover:underline"
                >
                    <ArrowLeft size={16} />
                    Kembali ke Login
                </Link>

                <div className="brutal-card bg-[var(--pastel-mint)] p-8 text-center">
                    <CheckCircle size={48} className="mx-auto mb-4" />
                    <h1 className="text-xl font-bold mb-2">ID Ditemukan!</h1>

                    <div className="brutal-card bg-white p-4 my-6">
                        <p className="text-sm opacity-70 mb-1">Nama:</p>
                        <p className="font-bold mb-3">{foundName}</p>
                        <p className="text-sm opacity-70 mb-1">ID Rekam Medis:</p>
                        <p className="text-2xl font-bold tracking-wider">{foundRmId}</p>
                    </div>

                    <Link href="/login" className="brutal-btn brutal-btn-primary w-full">
                        Login Sekarang
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-md mx-auto">
            <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm mb-6 hover:underline"
            >
                <ArrowLeft size={16} />
                Kembali ke Login
            </Link>

            <div className="brutal-card bg-white p-6">
                <div className="text-center mb-6">
                    <div className="w-16 h-16 mx-auto bg-[var(--pastel-yellow)] border-[3px] border-black rounded-2xl flex items-center justify-center mb-4">
                        <Search size={32} />
                    </div>
                    <h1 className="text-xl font-bold">Lupa ID Rekam Medis?</h1>
                    <p className="text-sm opacity-70 mt-1">
                        Masukkan NIK dan nomor HP yang terdaftar
                    </p>
                </div>

                {error && (
                    <div className="brutal-card bg-[var(--pastel-pink)] p-3 mb-4 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold mb-1">NIK (16 digit)</label>
                        <input
                            type="text"
                            value={nik}
                            onChange={(e) => setNik(e.target.value.replace(/\D/g, "").slice(0, 16))}
                            placeholder="16 digit NIK"
                            className="brutal-input"
                            required
                            minLength={16}
                            maxLength={16}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-1">Nomor Telepon</label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                            placeholder="08xxxxxxxxxx"
                            className="brutal-input"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading || nik.length !== 16}
                        className="brutal-btn brutal-btn-primary w-full"
                    >
                        {loading ? (
                            <Loader2 size={20} className="animate-spin" />
                        ) : (
                            <>
                                <Search size={18} />
                                Cari ID Saya
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm opacity-70">
                    <p>Tidak ingat NIK/HP yang terdaftar?</p>
                    <p className="mt-1">Silakan hubungi admin klinik atau daftar ulang.</p>
                </div>
            </div>
        </div>
    );
}
