"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Users,
    Building2,
    Stethoscope,
    Calendar,
    ClipboardList,
    Settings,
    LogOut,
    Menu,
    X,
    ChevronLeft,
} from "lucide-react";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";

const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/clinics", label: "Klinik", icon: Building2, superOnly: true },
    { href: "/admin/employees", label: "Karyawan", icon: Users },
    { href: "/admin/polies", label: "Poliklinik", icon: Stethoscope },
    { href: "/admin/schedules", label: "Jadwal", icon: Calendar },
    { href: "/admin/appointments", label: "Antrian", icon: ClipboardList },
    { href: "/admin/settings", label: "Pengaturan", icon: Settings },
];

export default function BackOfficeLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const pathname = usePathname();
    const { data: session } = useSession();

    const userRole = session?.user?.role || "";
    const filteredNav = navItems.filter(
        (item) => !item.superOnly || userRole === "super_admin"
    );

    return (
        <div className="min-h-screen bg-[var(--background)] flex">
            {/* Desktop Sidebar */}
            <aside
                className={`hidden md:flex flex-col bg-[var(--pastel-periwinkle)] border-r-[3px] border-black transition-all duration-300 ${sidebarOpen ? "w-64" : "w-20"
                    }`}
            >
                {/* Sidebar Header */}
                <div className="p-4 border-b-[3px] border-black flex items-center justify-between">
                    {sidebarOpen && (
                        <Link href="/admin" className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-white border-[3px] border-black rounded-lg flex items-center justify-center font-bold text-xl shadow-[3px_3px_0_black]">
                                K
                            </div>
                            <span className="font-bold">Admin</span>
                        </Link>
                    )}
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="brutal-btn bg-white p-2"
                    >
                        <ChevronLeft
                            size={20}
                            className={`transition-transform ${sidebarOpen ? "" : "rotate-180"
                                }`}
                        />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2">
                    {filteredNav.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`brutal-btn w-full justify-start ${isActive ? "bg-white" : "bg-transparent border-transparent shadow-none"
                                    } ${!sidebarOpen ? "justify-center px-2" : ""}`}
                                title={!sidebarOpen ? item.label : undefined}
                            >
                                <Icon size={20} />
                                {sidebarOpen && <span>{item.label}</span>}
                            </Link>
                        );
                    })}
                </nav>

                {/* User Section */}
                <div className="p-4 border-t-[3px] border-black">
                    {sidebarOpen ? (
                        <div className="space-y-2">
                            <div className="text-sm">
                                <p className="font-bold truncate">{session?.user?.name}</p>
                                <p className="text-xs opacity-70">{session?.user?.role}</p>
                            </div>
                            <button
                                onClick={() => signOut({ callbackUrl: "/login" })}
                                className="brutal-btn brutal-btn-danger w-full text-sm"
                            >
                                <LogOut size={16} />
                                Keluar
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => signOut({ callbackUrl: "/login" })}
                            className="brutal-btn brutal-btn-danger w-full p-2"
                            title="Keluar"
                        >
                            <LogOut size={20} />
                        </button>
                    )}
                </div>
            </aside>

            {/* Mobile Header & Content */}
            <div className="flex-1 flex flex-col">
                {/* Mobile Header */}
                <header className="md:hidden sticky top-0 z-50 bg-[var(--pastel-periwinkle)] border-b-[3px] border-black">
                    <div className="flex items-center justify-between p-4">
                        <Link href="/admin" className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-white border-[3px] border-black rounded-lg flex items-center justify-center font-bold text-xl shadow-[3px_3px_0_black]">
                                K
                            </div>
                            <span className="font-bold">Admin</span>
                        </Link>
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="brutal-btn bg-white p-2"
                        >
                            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>

                    {/* Mobile Menu */}
                    {mobileMenuOpen && (
                        <nav className="border-t-[3px] border-black bg-white p-4 space-y-2">
                            {filteredNav.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`brutal-btn w-full justify-start ${isActive ? "bg-[var(--pastel-periwinkle)]" : "bg-white"
                                            }`}
                                    >
                                        <Icon size={20} />
                                        {item.label}
                                    </Link>
                                );
                            })}
                            <hr className="border-t-2 border-black my-2" />
                            <button
                                onClick={() => signOut({ callbackUrl: "/login" })}
                                className="brutal-btn brutal-btn-danger w-full"
                            >
                                <LogOut size={20} />
                                Keluar
                            </button>
                        </nav>
                    )}
                </header>

                {/* Main Content */}
                <main className="flex-1 p-4 md:p-6">{children}</main>

                {/* Footer */}
                <footer className="border-t-[3px] border-black bg-white p-4 text-center text-sm">
                    <p>© 2024 Kliniqueue • Built by{" "}
                        <a href="mailto:bayu.xiii@gmail.com" className="font-bold hover:underline">
                            bayuaji13
                        </a>
                    </p>
                </footer>
            </div>
        </div>
    );
}
