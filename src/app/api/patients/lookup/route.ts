import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { patients } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { nik, phone } = body;

        if (!nik || !phone) {
            return NextResponse.json(
                { error: "NIK dan nomor telepon diperlukan" },
                { status: 400 }
            );
        }

        // Find patient by NIK and phone
        const patient = await db.query.patients.findFirst({
            where: and(eq(patients.nik, nik), eq(patients.phone, phone)),
        });

        if (!patient) {
            return NextResponse.json(
                { error: "Data tidak ditemukan. Pastikan NIK dan nomor telepon sesuai dengan yang terdaftar." },
                { status: 404 }
            );
        }

        // Mask the name for privacy (show first 3 chars + ***)
        const maskedName = patient.name.length > 3
            ? patient.name.substring(0, 3) + "***"
            : patient.name;

        return NextResponse.json({
            rekamMedisId: patient.rekamMedisId,
            name: maskedName,
        });
    } catch (error) {
        console.error("Lookup error:", error);
        return NextResponse.json(
            { error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}
