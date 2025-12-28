"use client";

import { useEffect, useState } from "react";
import { Building2, Plus, Edit, Trash2, Loader2 } from "lucide-react";

interface Clinic {
    id: string;
    name: string;
    address: string | null;
    phone: string | null;
    email: string | null;
    isActive: boolean;
}

export default function ClinicsPage() {
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingClinic, setEditingClinic] = useState<Clinic | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        address: "",
        phone: "",
        email: "",
    });
    const [saving, setSaving] = useState(false);

    const fetchClinics = async () => {
        try {
            const res = await fetch("/api/admin/clinics");
            const data = await res.json();
            if (Array.isArray(data)) setClinics(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClinics();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const method = editingClinic ? "PUT" : "POST";
            const url = editingClinic
                ? `/api/admin/clinics/${editingClinic.id}`
                : "/api/admin/clinics";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setShowForm(false);
                setEditingClinic(null);
                setFormData({ name: "", address: "", phone: "", email: "" });
                fetchClinics();
            }
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (clinic: Clinic) => {
        setEditingClinic(clinic);
        setFormData({
            name: clinic.name,
            address: clinic.address || "",
            phone: clinic.phone || "",
            email: clinic.email || "",
        });
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Yakin ingin menghapus klinik ini?")) return;

        await fetch(`/api/admin/clinics/${id}`, { method: "DELETE" });
        fetchClinics();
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
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Manajemen Klinik</h1>
                    <p className="text-sm opacity-70">Kelola daftar klinik/rumah sakit</p>
                </div>
                <button
                    onClick={() => {
                        setEditingClinic(null);
                        setFormData({ name: "", address: "", phone: "", email: "" });
                        setShowForm(true);
                    }}
                    className="brutal-btn brutal-btn-primary"
                >
                    <Plus size={20} />
                    Tambah Klinik
                </button>
            </div>

            {/* Form Modal */}
            {showForm && (
                <div className="brutal-card bg-white p-6">
                    <h2 className="font-bold text-lg mb-4">
                        {editingClinic ? "Edit Klinik" : "Tambah Klinik Baru"}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold mb-1">Nama Klinik *</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="brutal-input"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-1">Alamat</label>
                            <textarea
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                className="brutal-input"
                                rows={2}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold mb-1">Telepon</label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="brutal-input"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="brutal-input"
                                />
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="brutal-btn bg-white flex-1"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="brutal-btn brutal-btn-primary flex-1"
                            >
                                {saving ? <Loader2 size={20} className="animate-spin" /> : "Simpan"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Clinics List */}
            {clinics.length === 0 ? (
                <div className="brutal-card bg-[var(--pastel-yellow)] p-8 text-center">
                    <Building2 size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="font-bold">Belum ada klinik</p>
                    <p className="text-sm opacity-70">Klik tombol di atas untuk menambah</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {clinics.map((clinic) => (
                        <div key={clinic.id} className="brutal-card bg-white p-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-[var(--pastel-lavender)] border-2 border-black rounded-xl flex items-center justify-center">
                                        <Building2 size={24} />
                                    </div>
                                    <div>
                                        <p className="font-bold">{clinic.name}</p>
                                        <p className="text-sm opacity-70">{clinic.address || "Alamat belum diisi"}</p>
                                        <div className="flex gap-4 text-xs opacity-50 mt-1">
                                            {clinic.phone && <span>📞 {clinic.phone}</span>}
                                            {clinic.email && <span>✉️ {clinic.email}</span>}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleEdit(clinic)}
                                        className="brutal-btn bg-[var(--pastel-yellow)] p-2"
                                        title="Edit"
                                    >
                                        <Edit size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(clinic.id)}
                                        className="brutal-btn bg-[var(--pastel-pink)] p-2"
                                        title="Hapus"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
