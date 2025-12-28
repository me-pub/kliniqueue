import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { patients, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

// Generate unique RM ID in format: RM-YYYY-XXXX
function generateRekamMedisId(): string {
    const year = new Date().getFullYear();
    const random = Math.floor(1000 + Math.random() * 9000); // 4-digit random
    return `RM-${year}-${random}`;
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { nik, name, dateOfBirth, gender, phone, address, isBpjs, bpjsNumber } = body;

        // Validate required fields
        if (!nik || !name || !dateOfBirth || !gender) {
            return NextResponse.json(
                { error: "Data tidak lengkap" },
                { status: 400 }
            );
        }

        // Check if NIK already exists
        const existingPatient = await db.query.patients.findFirst({
            where: eq(patients.nik, nik),
        });

        if (existingPatient) {
            return NextResponse.json(
                { error: "NIK sudah terdaftar", rekamMedisId: existingPatient.rekamMedisId },
                { status: 409 }
            );
        }

        // Generate unique RM ID
        let rekamMedisId = generateRekamMedisId();

        // Ensure uniqueness (retry if collision)
        let attempts = 0;
        while (attempts < 5) {
            const existing = await db.query.patients.findFirst({
                where: eq(patients.rekamMedisId, rekamMedisId),
            });
            if (!existing) break;
            rekamMedisId = generateRekamMedisId();
            attempts++;
        }

        // Create user account for patient
        const userId = uuidv4();
        const patientId = uuidv4();

        await db.insert(users).values({
            id: userId,
            role: "patient",
            isActive: true,
        });

        // Create patient record
        await db.insert(patients).values({
            id: patientId,
            rekamMedisId,
            nik,
            name,
            dateOfBirth,
            gender,
            phone: phone || null,
            address: address || null,
            isBpjs: isBpjs || false,
            bpjsNumber: bpjsNumber || null,
            userId,
        });

        return NextResponse.json({
            success: true,
            rekamMedisId,
            message: "Pendaftaran berhasil",
        });
    } catch (error) {
        console.error("Registration error:", error);
        return NextResponse.json(
            { error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}
