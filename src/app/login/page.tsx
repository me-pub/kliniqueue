"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { User, Briefcase, ArrowLeft, Loader2 } from "lucide-react";

type LoginMode = "patient" | "staff";

function LoginForm() {
    const [mode, setMode] = useState<LoginMode>("patient");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get("callbackUrl") || "/";

    // Patient form state
    const [rekamMedisId, setRekamMedisId] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");

    // Staff form state
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handlePatientLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const result = await signIn("patient-login", {
                rekamMedisId,
                dateOfBirth,
                redirect: false,
            });

            if (result?.error) {
                setError("ID Rekam Medis atau Tanggal Lahir salah");
            } else {
                router.push(callbackUrl);
            }
        } catch {
            setError("Terjadi kesalahan. Silakan coba lagi.");
        } finally {
            setLoading(false);
        }
    };

    const handleStaffLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const result = await signIn("staff-login", {
                email,
                password,
                redirect: false,
            });

            if (result?.error) {
                setError("Email atau password salah");
            } else {
                router.push("/admin");
            }
        } catch {
            setError("Terjadi kesalahan. Silakan coba lagi.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--background)] flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Back Link */}
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-sm mb-6 hover:underline"
                >
                    <ArrowLeft size={16} />
                    Kembali ke Beranda
                </Link>

                {/* Login Card */}
                <div className="brutal-card bg-white p-6">
                    {/* Logo & Title */}
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 mx-auto bg-[var(--pastel-mint)] border-[3px] border-black rounded-2xl flex items-center justify-center font-bold text-3xl shadow-[4px_4px_0_black] mb-4">
                            K
                        </div>
                        <h1 className="text-2xl font-bold">Masuk ke Kliniqueue</h1>
                        <p className="text-sm opacity-70 mt-1">
                            Pilih jenis akun untuk login
                        </p>
                    </div>

                    {/* Mode Toggle */}
                    <div className="grid grid-cols-2 gap-2 mb-6">
                        <button
                            type="button"
                            onClick={() => {
                                setMode("patient");
                                setError("");
                            }}
                            className={`brutal-btn ${mode === "patient"
                                    ? "bg-[var(--pastel-mint)]"
                                    : "bg-gray-100 border-gray-300 shadow-none"
                                }`}
                        >
                            <User size={18} />
                            Pasien
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setMode("staff");
                                setError("");
                            }}
                            className={`brutal-btn ${mode === "staff"
                                    ? "bg-[var(--pastel-periwinkle)]"
                                    : "bg-gray-100 border-gray-300 shadow-none"
                                }`}
                        >
                            <Briefcase size={18} />
                            Staff
                        </button>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="brutal-card bg-[var(--pastel-pink)] p-3 mb-4 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Patient Login Form */}
                    {mode === "patient" && (
                        <form onSubmit={handlePatientLogin} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold mb-1">
                                    ID Rekam Medis
                                </label>
                                <input
                                    type="text"
                                    value={rekamMedisId}
                                    onChange={(e) => setRekamMedisId(e.target.value.toUpperCase())}
                                    placeholder="Contoh: RM-2024-0001"
                                    className="brutal-input"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1">
                                    Tanggal Lahir
                                </label>
                                <input
                                    type="date"
                                    value={dateOfBirth}
                                    onChange={(e) => setDateOfBirth(e.target.value)}
                                    className="brutal-input"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="brutal-btn brutal-btn-primary w-full"
                            >
                                {loading ? (
                                    <Loader2 size={20} className="animate-spin" />
                                ) : (
                                    "Masuk"
                                )}
                            </button>

                            <div className="text-center text-sm">
                                <Link
                                    href="/lupa-id"
                                    className="text-blue-600 hover:underline"
                                >
                                    Lupa ID Rekam Medis?
                                </Link>
                            </div>

                            <hr className="border-t-2 border-gray-200" />

                            <div className="text-center text-sm">
                                <span className="opacity-70">Belum punya akun? </span>
                                <Link href="/daftar" className="font-bold hover:underline">
                                    Daftar Sekarang
                                </Link>
                            </div>
                        </form>
                    )}

                    {/* Staff Login Form */}
                    {mode === "staff" && (
                        <form onSubmit={handleStaffLogin} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold mb-1">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="email@klinik.com"
                                    className="brutal-input"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1">Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="brutal-input"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="brutal-btn brutal-btn-secondary w-full"
                            >
                                {loading ? (
                                    <Loader2 size={20} className="animate-spin" />
                                ) : (
                                    "Masuk sebagai Staff"
                                )}
                            </button>

                            <div className="text-center text-sm opacity-70">
                                Hubungi admin jika lupa password
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

function LoginFallback() {
    return (
        <div className="min-h-screen bg-[var(--background)] flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="brutal-card bg-white p-6 text-center">
                    <Loader2 size={32} className="animate-spin mx-auto mb-4" />
                    <p>Memuat...</p>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<LoginFallback />}>
            <LoginForm />
        </Suspense>
    );
}
