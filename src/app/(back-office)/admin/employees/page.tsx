"use client";

import { useEffect, useState } from "react";
import { Users, Plus, Edit, Trash2, Loader2 } from "lucide-react";

interface Employee {
    id: string;
    name: string;
    specialization: string | null;
    isActive: boolean;
    clinic: { name: string };
    employeeType: { name: string };
}

export default function EmployeesPage() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        specialization: "",
        employeeTypeId: "",
        clinicId: "",
    });
    const [saving, setSaving] = useState(false);
    const [employeeTypes, setEmployeeTypes] = useState<{ id: string; name: string }[]>([]);
    const [clinics, setClinics] = useState<{ id: string; name: string }[]>([]);

    const fetchEmployees = async () => {
        try {
            const res = await fetch("/api/admin/employees");
            const data = await res.json();
            if (Array.isArray(data)) setEmployees(data);
        } finally {
            setLoading(false);
        }
    };

    const fetchDropdownData = async () => {
        const [typesRes, clinicsRes] = await Promise.all([
            fetch("/api/admin/employee-types"),
            fetch("/api/admin/clinics"),
        ]);
        const types = await typesRes.json();
        const clinicList = await clinicsRes.json();
        if (Array.isArray(types)) setEmployeeTypes(types);
        if (Array.isArray(clinicList)) setClinics(clinicList);
    };

    useEffect(() => {
        fetchEmployees();
        fetchDropdownData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const method = editingEmployee ? "PUT" : "POST";
            const url = editingEmployee
                ? `/api/admin/employees/${editingEmployee.id}`
                : "/api/admin/employees";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setShowForm(false);
                setEditingEmployee(null);
                setFormData({ name: "", specialization: "", employeeTypeId: "", clinicId: "" });
                fetchEmployees();
            }
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (employee: Employee) => {
        setEditingEmployee(employee);
        setFormData({
            name: employee.name,
            specialization: employee.specialization || "",
            employeeTypeId: "",
            clinicId: "",
        });
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Yakin ingin menghapus karyawan ini?")) return;
        await fetch(`/api/admin/employees/${id}`, { method: "DELETE" });
        fetchEmployees();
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
                    <h1 className="text-2xl font-bold">Manajemen Karyawan</h1>
                    <p className="text-sm opacity-70">Kelola data dokter dan tenaga medis</p>
                </div>
                <button
                    onClick={() => {
                        setEditingEmployee(null);
                        setFormData({ name: "", specialization: "", employeeTypeId: "", clinicId: "" });
                        setShowForm(true);
                    }}
                    className="brutal-btn brutal-btn-primary"
                >
                    <Plus size={20} />
                    Tambah Karyawan
                </button>
            </div>

            {/* Form Modal */}
            {showForm && (
                <div className="brutal-card bg-white p-6">
                    <h2 className="font-bold text-lg mb-4">
                        {editingEmployee ? "Edit Karyawan" : "Tambah Karyawan Baru"}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold mb-1">Nama *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="brutal-input"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1">Spesialisasi</label>
                                <input
                                    type="text"
                                    value={formData.specialization}
                                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                                    className="brutal-input"
                                    placeholder="Contoh: Dokter Umum, Spesialis Anak"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold mb-1">Tipe Karyawan *</label>
                                <select
                                    value={formData.employeeTypeId}
                                    onChange={(e) => setFormData({ ...formData, employeeTypeId: e.target.value })}
                                    className="brutal-input"
                                    required
                                >
                                    <option value="">Pilih tipe...</option>
                                    {employeeTypes.map((t) => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                    ))}
                                </select>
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

            {/* Employees List */}
            {employees.length === 0 ? (
                <div className="brutal-card bg-[var(--pastel-yellow)] p-8 text-center">
                    <Users size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="font-bold">Belum ada karyawan</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {employees.map((emp) => (
                        <div key={emp.id} className="brutal-card bg-white p-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-[var(--pastel-periwinkle)] border-2 border-black rounded-xl flex items-center justify-center">
                                        <Users size={24} />
                                    </div>
                                    <div>
                                        <p className="font-bold">{emp.name}</p>
                                        <p className="text-sm opacity-70">
                                            {emp.employeeType.name} • {emp.clinic.name}
                                        </p>
                                        {emp.specialization && (
                                            <p className="text-xs opacity-50">{emp.specialization}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleEdit(emp)}
                                        className="brutal-btn bg-[var(--pastel-yellow)] p-2"
                                    >
                                        <Edit size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(emp.id)}
                                        className="brutal-btn bg-[var(--pastel-pink)] p-2"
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
