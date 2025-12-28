"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, CheckCircle, Copy, Check } from "lucide-react";

interface FormData {
    nik: string;
    name: string;
    dateOfBirth: string;
    gender: "male" | "female" | "";
    phone: string;
    address: string;
    isBpjs: boolean;
    bpjsNumber: string;
}

export default function DaftarPage() {
    const [step, setStep] = useState<"form" | "success">("form");
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [generatedRmId, setGeneratedRmId] = useState("");
    const [formData, setFormData] = useState<FormData>({
        nik: "",
        name: "",
        dateOfBirth: "",
        gender: "",
        phone: "",
        address: "",
        isBpjs: false,
        bpjsNumber: "",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch("/api/patients/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                setGeneratedRmId(data.rekamMedisId);
                setStep("success");
            } else {
                alert(data.error || "Gagal mendaftar. Silakan coba lagi.");
            }
        } catch {
            alert("Terjadi kesalahan. Silakan coba lagi.");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(generatedRmId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (step === "success") {
        return (
            <div className="max-w-lg mx-auto">
                <div className="brutal-card bg-[var(--pastel-mint)] p-8 text-center">
                    <CheckCircle size={64} className="mx-auto mb-4" />
                    <h1 className="text-2xl font-bold mb-2">Pendaftaran Berhasil!</h1>
                    <p className="opacity-80 mb-6">
                        Simpan ID Rekam Medis Anda untuk login di kemudian hari
                    </p>

                    {/* RM ID Display */}
                    <div className="brutal-card bg-white p-6 mb-6">
                        <p className="text-sm font-bold mb-2">ID Rekam Medis Anda:</p>
                        <div className="flex items-center justify-center gap-3">
                            <span className="text-3xl font-bold tracking-wider">
                                {generatedRmId}
                            </span>
                            <button
                                onClick={copyToClipboard}
                                className="brutal-btn p-2 bg-[var(--pastel-yellow)]"
                                title="Salin"
                            >
                                {copied ? <Check size={20} /> : <Copy size={20} />}
                            </button>
                        </div>
                    </div>

                    <div className="brutal-card bg-[var(--pastel-yellow)] p-4 mb-6 text-left text-sm">
                        <strong>⚠️ Penting!</strong>
                        <p className="mt-1">
                            ID ini diperlukan untuk login. Simpan dengan baik atau catat di
                            tempat yang aman.
                        </p>
                    </div>

                    <div className="space-y-3">
                        <Link href="/login" className="brutal-btn brutal-btn-primary w-full">
                            Masuk Sekarang
                        </Link>
                        <Link href="/" className="brutal-btn bg-white w-full">
                            Kembali ke Beranda
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-sm mb-4 hover:underline"
                >
                    <ArrowLeft size={16} />
                    Kembali
                </Link>
                <h1 className="text-2xl font-bold">Pendaftaran Pasien Baru</h1>
                <p className="text-sm opacity-70">
                    Lengkapi data diri Anda untuk mendapatkan ID Rekam Medis
                </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit}>
                <div className="brutal-card bg-white p-6 space-y-6">
                    {/* NIK */}
                    <div>
                        <label className="block text-sm font-bold mb-1">
                            NIK (Nomor Induk Kependudukan) *
                        </label>
                        <input
                            type="text"
                            value={formData.nik}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    nik: e.target.value.replace(/\D/g, "").slice(0, 16),
                                })
                            }
                            placeholder="16 digit NIK"
                            className="brutal-input"
                            required
                            maxLength={16}
                            minLength={16}
                        />
                        <p className="text-xs opacity-60 mt-1">
                            {formData.nik.length}/16 digit
                        </p>
                    </div>

                    {/* Name */}
                    <div>
                        <label className="block text-sm font-bold mb-1">
                            Nama Lengkap (sesuai KTP) *
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) =>
                                setFormData({ ...formData, name: e.target.value })
                            }
                            placeholder="Nama lengkap"
                            className="brutal-input"
                            required
                        />
                    </div>

                    {/* Date of Birth & Gender */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold mb-1">
                                Tanggal Lahir *
                            </label>
                            <input
                                type="date"
                                value={formData.dateOfBirth}
                                onChange={(e) =>
                                    setFormData({ ...formData, dateOfBirth: e.target.value })
                                }
                                className="brutal-input"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-1">
                                Jenis Kelamin *
                            </label>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, gender: "male" })}
                                    className={`brutal-btn flex-1 ${formData.gender === "male"
                                            ? "bg-[var(--pastel-periwinkle)]"
                                            : "bg-white"
                                        }`}
                                >
                                    Laki-laki
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, gender: "female" })}
                                    className={`brutal-btn flex-1 ${formData.gender === "female"
                                            ? "bg-[var(--pastel-pink)]"
                                            : "bg-white"
                                        }`}
                                >
                                    Perempuan
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Phone */}
                    <div>
                        <label className="block text-sm font-bold mb-1">
                            Nomor Telepon *
                        </label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    phone: e.target.value.replace(/\D/g, ""),
                                })
                            }
                            placeholder="08xxxxxxxxxx"
                            className="brutal-input"
                            required
                        />
                    </div>

                    {/* Address */}
                    <div>
                        <label className="block text-sm font-bold mb-1">Alamat</label>
                        <textarea
                            value={formData.address}
                            onChange={(e) =>
                                setFormData({ ...formData, address: e.target.value })
                            }
                            placeholder="Alamat lengkap"
                            className="brutal-input min-h-[80px]"
                            rows={3}
                        />
                    </div>

                    {/* BPJS Toggle */}
                    <div className="brutal-card bg-[var(--pastel-sage)] p-4">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={formData.isBpjs}
                                onChange={(e) =>
                                    setFormData({ ...formData, isBpjs: e.target.checked })
                                }
                                className="w-5 h-5 border-2 border-black rounded"
                            />
                            <span className="font-bold">Saya peserta BPJS Kesehatan</span>
                        </label>

                        {formData.isBpjs && (
                            <div className="mt-4">
                                <label className="block text-sm font-bold mb-1">
                                    Nomor BPJS
                                </label>
                                <input
                                    type="text"
                                    value={formData.bpjsNumber}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            bpjsNumber: e.target.value.replace(/\D/g, ""),
                                        })
                                    }
                                    placeholder="13 digit nomor BPJS"
                                    className="brutal-input bg-white"
                                    maxLength={13}
                                />
                            </div>
                        )}
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading || !formData.gender}
                        className="brutal-btn brutal-btn-primary w-full text-lg py-4"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={24} className="animate-spin" />
                                Mendaftar...
                            </>
                        ) : (
                            "Daftar Sekarang"
                        )}
                    </button>

                    <p className="text-center text-sm opacity-70">
                        Sudah punya akun?{" "}
                        <Link href="/login" className="font-bold hover:underline">
                            Masuk di sini
                        </Link>
                    </p>
                </div>
            </form>
        </div>
    );
}
