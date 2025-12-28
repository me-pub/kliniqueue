
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/db";
import { users, patients, employees } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        // Staff/Admin login with email + password
        Credentials({
            id: "staff-login",
            name: "Staff Login",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    return null;
                }

                const user = await db.query.users.findFirst({
                    where: and(
                        eq(users.email, credentials.email as string),
                        eq(users.isActive, true)
                    ),
                });

                if (!user || !user.passwordHash) {
                    return null;
                }

                // In production, use bcrypt.compare
                // For now, simple comparison (replace with proper hashing)
                const isValid = user.passwordHash === credentials.password;

                if (!isValid) {
                    return null;
                }

                // Get employee data if applicable
                let employeeData = null;
                if (user.role === "employee" || user.role === "clinic_admin") {
                    employeeData = await db.query.employees.findFirst({
                        where: eq(employees.userId, user.id),
                        with: {
                            clinic: true,
                            employeeType: true,
                        },
                    });
                }

                return {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    clinicId: employeeData?.clinicId ?? null,
                    employeeId: employeeData?.id ?? null,
                    name: employeeData?.name ?? user.email,
                };
            },
        }),

        // Patient login with RM ID + Date of Birth
        Credentials({
            id: "patient-login",
            name: "Patient Login",
            credentials: {
                rekamMedisId: { label: "Rekam Medis ID", type: "text" },
                dateOfBirth: { label: "Tanggal Lahir", type: "date" },
            },
            async authorize(credentials) {
                if (!credentials?.rekamMedisId || !credentials?.dateOfBirth) {
                    return null;
                }

                const patient = await db.query.patients.findFirst({
                    where: eq(patients.rekamMedisId, credentials.rekamMedisId as string),
                    with: {
                        user: true,
                    },
                });

                // Verify date of birth matches
                if (!patient) {
                    return null;
                }

                // Compare dates (patient.dateOfBirth is a Date string from DB)
                const patientDob = new Date(patient.dateOfBirth).toISOString().split('T')[0];
                const inputDob = credentials.dateOfBirth as string;

                if (patientDob !== inputDob) {
                    return null;
                }



                return {
                    id: patient.userId ?? patient.id,
                    email: patient.user?.email ?? null,
                    role: "patient" as const,
                    clinicId: null,
                    employeeId: null,
                    patientId: patient.id,
                    rekamMedisId: patient.rekamMedisId,
                    name: patient.name,
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id!;
                token.role = user.role;
                token.clinicId = user.clinicId;
                token.employeeId = user.employeeId;
                token.patientId = user.patientId;
                token.rekamMedisId = user.rekamMedisId;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.role = token.role as string;
                session.user.clinicId = token.clinicId as string | null;
                session.user.employeeId = token.employeeId as string | null;
                session.user.patientId = token.patientId as string | null;
                session.user.rekamMedisId = token.rekamMedisId as string | null;
            }
            return session;
        },
    },
    pages: {
        signIn: "/login",
        error: "/login",
    },
    session: {
        strategy: "jwt",
    },
});
