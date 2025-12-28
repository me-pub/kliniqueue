import { db } from "../src/db";
import { clinics, employeeTypes, employees, users, polies, schedules } from "../src/db/schema";
import { v4 as uuidv4 } from "uuid";

async function seed() {
    console.log("🌱 Seeding database...");

    try {
        // 1. Create Employee Types
        console.log("Creating employee types...");
        const doctorTypeId = uuidv4();
        const nurseTypeId = uuidv4();
        const adminTypeId = uuidv4();

        await db.insert(employeeTypes).values([
            { id: doctorTypeId, name: "Dokter", description: "Tenaga medis dokter", canServePatients: true },
            { id: nurseTypeId, name: "Perawat", description: "Tenaga medis perawat", canServePatients: true },
            { id: adminTypeId, name: "Admin", description: "Staff administratif", canServePatients: false },
        ]);

        // 2. Create Super Admin User
        console.log("Creating super admin user...");
        const superAdminUserId = uuidv4();
        await db.insert(users).values({
            id: superAdminUserId,
            email: "admin@kliniqueue.com",
            passwordHash: "admin123", // In production, use bcrypt!
            role: "super_admin",
            isActive: true,
        });

        // 3. Create Sample Clinic
        console.log("Creating sample clinic...");
        const clinicId = uuidv4();
        await db.insert(clinics).values({
            id: clinicId,
            name: "RS Sehat Sentosa",
            address: "Jl. Kesehatan No. 123, Jakarta Selatan",
            phone: "021-1234567",
            email: "info@sehatsentosa.com",
            isActive: true,
        });

        // 4. Create Clinic Admin User
        console.log("Creating clinic admin...");
        const clinicAdminUserId = uuidv4();
        const clinicAdminEmployeeId = uuidv4();

        await db.insert(users).values({
            id: clinicAdminUserId,
            email: "admin@sehatsentosa.com",
            passwordHash: "admin123",
            role: "clinic_admin",
            isActive: true,
        });

        await db.insert(employees).values({
            id: clinicAdminEmployeeId,
            clinicId,
            userId: clinicAdminUserId,
            employeeTypeId: adminTypeId,
            name: "Admin Klinik",
            isActive: true,
        });

        // 5. Create Polies
        console.log("Creating polies...");
        const poliUmumId = uuidv4();
        const poliGigiId = uuidv4();
        const poliAnakId = uuidv4();

        await db.insert(polies).values([
            { id: poliUmumId, clinicId, name: "Poli Umum", description: "Pemeriksaan kesehatan umum", isActive: true },
            { id: poliGigiId, clinicId, name: "Poli Gigi", description: "Perawatan gigi dan mulut", isActive: true },
            { id: poliAnakId, clinicId, name: "Poli Anak", description: "Kesehatan anak dan balita", isActive: true },
        ]);

        // 6. Create Doctors
        console.log("Creating doctors...");
        const doctors = [
            { name: "dr. Ahmad Wijaya", specialization: "Dokter Umum", poliId: poliUmumId },
            { name: "dr. Siti Nurhaliza", specialization: "Dokter Umum", poliId: poliUmumId },
            { name: "drg. Budi Santoso", specialization: "Dokter Gigi", poliId: poliGigiId },
            { name: "dr. Maya Putri, Sp.A", specialization: "Spesialis Anak", poliId: poliAnakId },
        ];

        for (const doc of doctors) {
            const userId = uuidv4();
            const employeeId = uuidv4();

            await db.insert(users).values({
                id: userId,
                email: doc.name.toLowerCase().replace(/[^a-z]/g, "") + "@sehatsentosa.com",
                passwordHash: "doctor123",
                role: "employee",
                isActive: true,
            });

            await db.insert(employees).values({
                id: employeeId,
                clinicId,
                userId,
                employeeTypeId: doctorTypeId,
                name: doc.name,
                specialization: doc.specialization,
                isActive: true,
            });

            // Create schedules for each doctor
            const scheduleDays = ["monday", "tuesday", "wednesday", "thursday", "friday"] as const;
            for (const day of scheduleDays) {
                await db.insert(schedules).values({
                    id: uuidv4(),
                    employeeId,
                    poliId: doc.poliId,
                    day,
                    startTime: "08:00:00",
                    endTime: "12:00:00",
                    maxPatients: 20,
                    isActive: true,
                });
            }
        }

        console.log("✅ Seeding complete!");
        console.log("");
        console.log("📝 Test Accounts:");
        console.log("   Super Admin: admin@kliniqueue.com / admin123");
        console.log("   Clinic Admin: admin@sehatsentosa.com / admin123");
        console.log("");
        console.log("🏥 Sample Clinic: RS Sehat Sentosa");
        console.log("   - Poli Umum (2 doctors)");
        console.log("   - Poli Gigi (1 doctor)");
        console.log("   - Poli Anak (1 doctor)");

        process.exit(0);
    } catch (error) {
        console.error("❌ Seeding failed:", error);
        process.exit(1);
    }
}

seed();
