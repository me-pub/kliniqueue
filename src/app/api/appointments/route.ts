import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { appointments, queues, patients, schedules } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.patientId) {
            return NextResponse.json(
                { error: "Silakan login terlebih dahulu" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { clinicId, poliId, employeeId, scheduleId, appointmentDate, paymentType } = body;

        // Validate required fields
        if (!clinicId || !poliId || !employeeId || !scheduleId || !appointmentDate) {
            return NextResponse.json(
                { error: "Data tidak lengkap" },
                { status: 400 }
            );
        }

        // Verify schedule exists and is active
        const schedule = await db.query.schedules.findFirst({
            where: and(eq(schedules.id, scheduleId), eq(schedules.isActive, true)),
        });

        if (!schedule) {
            return NextResponse.json(
                { error: "Jadwal tidak ditemukan" },
                { status: 404 }
            );
        }

        // Check if patient already has an appointment for the same day/poli
        const existingAppointment = await db.query.appointments.findFirst({
            where: and(
                eq(appointments.patientId, session.user.patientId),
                eq(appointments.appointmentDate, appointmentDate),
                eq(appointments.poliId, poliId),
                sql`${appointments.status} NOT IN ('cancelled', 'completed', 'no_show')`
            ),
        });

        if (existingAppointment) {
            return NextResponse.json(
                { error: "Anda sudah memiliki booking di poli ini untuk tanggal tersebut" },
                { status: 409 }
            );
        }

        // Get or create queue for this date/poli
        let queue = await db.query.queues.findFirst({
            where: and(
                eq(queues.clinicId, clinicId),
                eq(queues.poliId, poliId),
                eq(queues.date, appointmentDate)
            ),
        });

        if (!queue) {
            const queueId = uuidv4();
            await db.insert(queues).values({
                id: queueId,
                clinicId,
                poliId,
                date: appointmentDate,
                currentNumber: 0,
            });
            // The queue was just created, we only need the ID for reference
            // The currentNumber starts at 0
        }

        // Get next queue number for this schedule
        const appointmentCount = await db
            .select({ count: sql<number>`count(*)` })
            .from(appointments)
            .where(
                and(
                    eq(appointments.scheduleId, scheduleId),
                    eq(appointments.appointmentDate, appointmentDate),
                    sql`${appointments.status} NOT IN ('cancelled', 'no_show')`
                )
            );

        const queueNumber = (appointmentCount[0]?.count || 0) + 1;

        // Check max patients
        if (schedule.maxPatients && queueNumber > schedule.maxPatients) {
            return NextResponse.json(
                { error: "Kuota jadwal ini sudah penuh" },
                { status: 409 }
            );
        }

        // Create appointment
        const appointmentId = uuidv4();
        await db.insert(appointments).values({
            id: appointmentId,
            clinicId,
            patientId: session.user.patientId,
            employeeId,
            poliId,
            scheduleId,
            appointmentDate,
            queueNumber,
            paymentType: paymentType || "umum",
            status: "pending",
        });

        return NextResponse.json({
            success: true,
            id: appointmentId,
            queueNumber,
            message: "Booking berhasil",
        });
    } catch (error) {
        console.error("Booking error:", error);
        return NextResponse.json(
            { error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}

// Get patient's appointments
export async function GET(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.patientId) {
            return NextResponse.json(
                { error: "Silakan login terlebih dahulu" },
                { status: 401 }
            );
        }

        const appointmentList = await db.query.appointments.findMany({
            where: eq(appointments.patientId, session.user.patientId),
            with: {
                clinic: true,
                poli: true,
                employee: {
                    with: {
                        employeeType: true,
                    },
                },
            },
            orderBy: (appointments, { desc }) => [desc(appointments.appointmentDate)],
        });

        return NextResponse.json(appointmentList);
    } catch (error) {
        console.error("Get appointments error:", error);
        return NextResponse.json(
            { error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}
