"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Home,
    CalendarPlus,
    History,
    Users,
    Menu,
    X,
    LogOut,
    LogIn,
} from "lucide-react";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";

const navItems = [
    { href: "/", label: "Beranda", icon: Home },
    { href: "/daftar", label: "Daftar Baru", icon: Users },
    { href: "/booking", label: "Booking", icon: CalendarPlus },
    { href: "/riwayat", label: "Riwayat", icon: History },
];

export default function FrontOfficeLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const pathname = usePathname();
    const { data: session, status } = useSession();

    return (
        <div className="min-h-screen bg-[var(--background)]">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-[var(--pastel-mint)] border-b-[3px] border-[var(--border-color)]">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-white border-[3px] border-black rounded-lg flex items-center justify-center font-bold text-xl shadow-[3px_3px_0_black]">
                                K
                            </div>
                            <span className="font-bold text-xl hidden sm:block">
                                Kliniqueue
                            </span>
                        </Link>

                        {/* Desktop Nav */}
                        <nav className="hidden md:flex items-center gap-2">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`brutal-btn text-sm ${isActive
                                            ? "bg-white"
                                            : "bg-transparent border-transparent shadow-none"
                                            }`}
                                    >
                                        <Icon size={18} />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>

                        {/* Auth & Mobile Menu Button */}
                        <div className="flex items-center gap-2">
                            {status === "authenticated" ? (
                                <div className="hidden md:flex items-center gap-2">
                                    <span className="text-sm font-medium">
                                        {session.user?.name || session.user?.rekamMedisId}
                                    </span>
                                    <button
                                        onClick={() => signOut()}
                                        className="brutal-btn brutal-btn-danger text-sm"
                                    >
                                        <LogOut size={16} />
                                        Keluar
                                    </button>
                                </div>
                            ) : (
                                <Link
                                    href="/login"
                                    className="hidden md:flex brutal-btn brutal-btn-primary text-sm"
                                >
                                    <LogIn size={16} />
                                    Masuk
                                </Link>
                            )}

                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="md:hidden brutal-btn bg-white p-2"
                            >
                                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden border-t-[3px] border-black bg-white">
                        <nav className="flex flex-col p-4 gap-2">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`brutal-btn justify-start ${isActive ? "bg-[var(--pastel-mint)]" : "bg-white"
                                            }`}
                                    >
                                        <Icon size={20} />
                                        {item.label}
                                    </Link>
                                );
                            })}
                            <hr className="border-t-2 border-black my-2" />
                            {status === "authenticated" ? (
                                <>
                                    <div className="px-4 py-2 text-sm">
                                        Login sebagai:{" "}
                                        <strong>
                                            {session.user?.name || session.user?.rekamMedisId}
                                        </strong>
                                    </div>
                                    <button
                                        onClick={() => signOut()}
                                        className="brutal-btn brutal-btn-danger justify-start"
                                    >
                                        <LogOut size={20} />
                                        Keluar
                                    </button>
                                </>
                            ) : (
                                <Link
                                    href="/login"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="brutal-btn brutal-btn-primary justify-start"
                                >
                                    <LogIn size={20} />
                                    Masuk
                                </Link>
                            )}
                        </nav>
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>

            {/* Footer */}
            <footer className="border-t-[3px] border-black bg-white mt-auto">
                <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm">
                    <p>© 2024 Kliniqueue. Sistem Antrian Rumah Sakit.</p>
                    <p className="mt-1 opacity-70">
                        Built with ❤️ by{" "}
                        <a href="mailto:bayu.xiii@gmail.com" className="font-bold hover:underline">
                            bayuaji13
                        </a>
                    </p>
                </div>
            </footer>
        </div>
    );
}
