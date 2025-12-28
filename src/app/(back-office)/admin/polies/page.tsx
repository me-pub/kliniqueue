"use client";

import { useEffect, useState } from "react";
import { Stethoscope, Plus, Edit, Trash2, Loader2 } from "lucide-react";

interface Poli {
    id: string;
    name: string;
    description: string | null;
    isActive: boolean;
    clinic: { name: string };
}

export default function PoliesPage() {
    const [polies, setPolies] = useState<Poli[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingPoli, setEditingPoli] = useState<Poli | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        clinicId: "",
    });
    const [saving, setSaving] = useState(false);
    const [clinics, setClinics] = useState<{ id: string; name: string }[]>([]);

    const fetchPolies = async () => {
        try {
            const res = await fetch("/api/admin/polies");
            const data = await res.json();
            if (Array.isArray(data)) setPolies(data);
        } finally {
            setLoading(false);
        }
    };

    const fetchClinics = async () => {
        const res = await fetch("/api/admin/clinics");
        const data = await res.json();
        if (Array.isArray(data)) setClinics(data);
    };

    useEffect(() => {
        fetchPolies();
        fetchClinics();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const method = editingPoli ? "PUT" : "POST";
            const url = editingPoli
                ? `/api/admin/polies/${editingPoli.id}`
                : "/api/admin/polies";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setShowForm(false);
                setEditingPoli(null);
                setFormData({ name: "", description: "", clinicId: "" });
                fetchPolies();
            }
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (poli: Poli) => {
        setEditingPoli(poli);
        setFormData({
            name: poli.name,
            description: poli.description || "",
            clinicId: "",
        });
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Yakin ingin menghapus poliklinik ini?")) return;
        await fetch(`/api/admin/polies/${id}`, { method: "DELETE" });
        fetchPolies();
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
                    <h1 className="text-2xl font-bold">Manajemen Poliklinik</h1>
                    <p className="text-sm opacity-70">Kelola data poliklinik/departemen</p>
                </div>
                <button
                    onClick={() => {
                        setEditingPoli(null);
                        setFormData({ name: "", description: "", clinicId: "" });
                        setShowForm(true);
                    }}
                    className="brutal-btn brutal-btn-primary"
                >
                    <Plus size={20} />
                    Tambah Poli
                </button>
            </div>

            {/* Form */}
            {showForm && (
                <div className="brutal-card bg-white p-6">
                    <h2 className="font-bold text-lg mb-4">
                        {editingPoli ? "Edit Poliklinik" : "Tambah Poliklinik Baru"}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold mb-1">Nama Poli *</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="brutal-input"
                                placeholder="Contoh: Poli Umum, Poli Gigi"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-1">Deskripsi</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="brutal-input"
                                rows={2}
                                placeholder="Deskripsi singkat tentang poliklinik"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-1">Klinik *</label>
                            <select
                                value={formData.clinicId}
                                onChange={(e) => setFormData({ ...formData, clinicId: e.target.value })}
                                className="brutal-input"
                                required
                            >
                                <option value="">Pilih klinik...</option>
                                {clinics.map((c) => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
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

            {/* List */}
            {polies.length === 0 ? (
                <div className="brutal-card bg-[var(--pastel-yellow)] p-8 text-center">
                    <Stethoscope size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="font-bold">Belum ada poliklinik</p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {polies.map((poli) => (
                        <div key={poli.id} className="brutal-card bg-white p-4">
                            <div className="flex items-start justify-between mb-3">
                                <div className="w-12 h-12 bg-[var(--pastel-lavender)] border-2 border-black rounded-xl flex items-center justify-center">
                                    <Stethoscope size={24} />
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleEdit(poli)}
                                        className="brutal-btn bg-[var(--pastel-yellow)] p-2"
                                    >
                                        <Edit size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(poli.id)}
                                        className="brutal-btn bg-[var(--pastel-pink)] p-2"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                            <h3 className="font-bold">{poli.name}</h3>
                            <p className="text-sm opacity-70">{poli.clinic.name}</p>
                            {poli.description && (
                                <p className="text-xs opacity-50 mt-1">{poli.description}</p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
