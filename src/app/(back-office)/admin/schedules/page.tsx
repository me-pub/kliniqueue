"use client";

import { useEffect, useState } from "react";
import { Calendar, Plus, Edit, Trash2, Loader2, Clock } from "lucide-react";

interface Schedule {
    id: string;
    day: string;
    startTime: string;
    endTime: string;
    maxPatients: number | null;
    isActive: boolean;
    employee: { name: string };
    poli: { name: string };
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

export default function SchedulesPage() {
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
    const [formData, setFormData] = useState({
        employeeId: "",
        poliId: "",
        day: "monday",
        startTime: "08:00",
        endTime: "12:00",
        maxPatients: "20",
    });
    const [saving, setSaving] = useState(false);
    const [employees, setEmployees] = useState<{ id: string; name: string }[]>([]);
    const [polies, setPolies] = useState<{ id: string; name: string }[]>([]);

    const fetchSchedules = async () => {
        try {
            const res = await fetch("/api/admin/schedules");
            const data = await res.json();
            if (Array.isArray(data)) setSchedules(data);
        } finally {
            setLoading(false);
        }
    };

    const fetchDropdownData = async () => {
        const [empRes, poliRes] = await Promise.all([
            fetch("/api/admin/employees"),
            fetch("/api/admin/polies"),
        ]);
        const empData = await empRes.json();
        const poliData = await poliRes.json();
        if (Array.isArray(empData)) setEmployees(empData);
        if (Array.isArray(poliData)) setPolies(poliData);
    };

    useEffect(() => {
        fetchSchedules();
        fetchDropdownData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const method = editingSchedule ? "PUT" : "POST";
            const url = editingSchedule
                ? `/api/admin/schedules/${editingSchedule.id}`
                : "/api/admin/schedules";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    maxPatients: parseInt(formData.maxPatients) || null,
                }),
            });

            if (res.ok) {
                setShowForm(false);
                setEditingSchedule(null);
                setFormData({ employeeId: "", poliId: "", day: "monday", startTime: "08:00", endTime: "12:00", maxPatients: "20" });
                fetchSchedules();
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Yakin ingin menghapus jadwal ini?")) return;
        await fetch(`/api/admin/schedules/${id}`, { method: "DELETE" });
        fetchSchedules();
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
                    <h1 className="text-2xl font-bold">Manajemen Jadwal</h1>
                    <p className="text-sm opacity-70">Kelola jadwal praktik dokter</p>
                </div>
                <button
                    onClick={() => {
                        setEditingSchedule(null);
                        setFormData({ employeeId: "", poliId: "", day: "monday", startTime: "08:00", endTime: "12:00", maxPatients: "20" });
                        setShowForm(true);
                    }}
                    className="brutal-btn brutal-btn-primary"
                >
                    <Plus size={20} />
                    Tambah Jadwal
                </button>
            </div>

            {/* Form */}
            {showForm && (
                <div className="brutal-card bg-white p-6">
                    <h2 className="font-bold text-lg mb-4">
                        {editingSchedule ? "Edit Jadwal" : "Tambah Jadwal Baru"}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold mb-1">Dokter/Tenaga Medis *</label>
                                <select
                                    value={formData.employeeId}
                                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                                    className="brutal-input"
                                    required
                                >
                                    <option value="">Pilih...</option>
                                    {employees.map((e) => (
                                        <option key={e.id} value={e.id}>{e.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1">Poliklinik *</label>
                                <select
                                    value={formData.poliId}
                                    onChange={(e) => setFormData({ ...formData, poliId: e.target.value })}
                                    className="brutal-input"
                                    required
                                >
                                    <option value="">Pilih...</option>
                                    {polies.map((p) => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-4 gap-4">
                            <div>
                                <label className="block text-sm font-bold mb-1">Hari *</label>
                                <select
                                    value={formData.day}
                                    onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                                    className="brutal-input"
                                >
                                    {Object.entries(dayNames).map(([key, val]) => (
                                        <option key={key} value={key}>{val}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1">Jam Mulai</label>
                                <input
                                    type="time"
                                    value={formData.startTime}
                                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                    className="brutal-input"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1">Jam Selesai</label>
                                <input
                                    type="time"
                                    value={formData.endTime}
                                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                    className="brutal-input"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1">Maks Pasien</label>
                                <input
                                    type="number"
                                    value={formData.maxPatients}
                                    onChange={(e) => setFormData({ ...formData, maxPatients: e.target.value })}
                                    className="brutal-input"
                                    min="1"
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

            {/* List */}
            {schedules.length === 0 ? (
                <div className="brutal-card bg-[var(--pastel-yellow)] p-8 text-center">
                    <Calendar size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="font-bold">Belum ada jadwal</p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {schedules.map((sched) => (
                        <div key={sched.id} className="brutal-card bg-white p-4">
                            <div className="flex items-start justify-between mb-3">
                                <div className="brutal-badge bg-[var(--pastel-periwinkle)]">
                                    {dayNames[sched.day]}
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => handleDelete(sched.id)}
                                        className="brutal-btn bg-[var(--pastel-pink)] p-1"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                            <h3 className="font-bold">{sched.employee.name}</h3>
                            <p className="text-sm opacity-70">{sched.poli.name}</p>
                            <div className="flex items-center gap-2 mt-2 text-sm">
                                <Clock size={14} />
                                <span>{sched.startTime} - {sched.endTime}</span>
                                {sched.maxPatients && (
                                    <span className="brutal-badge bg-[var(--pastel-sage)] text-xs">
                                        Max {sched.maxPatients}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
