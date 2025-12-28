import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { appointments, queues } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { format } from "date-fns";

export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        const { searchParams } = new URL(request.url);
        const appointmentId = searchParams.get("appointmentId");
        const today = format(new Date(), "yyyy-MM-dd");

        let appointment = null;

        // If specific appointment requested
        if (appointmentId) {
            appointment = await db.query.appointments.findFirst({
                where: eq(appointments.id, appointmentId),
                with: {
                    clinic: true,
                    poli: true,
                },
            });
        }
        // Otherwise get patient's active appointment for today
        else if (session?.user?.patientId) {
            appointment = await db.query.appointments.findFirst({
                where: and(
                    eq(appointments.patientId, session.user.patientId),
                    sql`${appointments.appointmentDate} = ${today}`,
                    sql`${appointments.status} IN ('pending', 'confirmed', 'in_queue')`
                ),
                with: {
                    clinic: true,
                    poli: true,
                },
            });
        }

        if (!appointment) {
            return NextResponse.json(
                { error: "Tidak ada antrian aktif" },
                { status: 404 }
            );
        }

        // Get queue data
        const queue = await db.query.queues.findFirst({
            where: and(
                eq(queues.clinicId, appointment.clinicId),
                eq(queues.poliId, appointment.poliId),
                sql`${queues.date} = ${appointment.appointmentDate}`
            ),
        });

        // Count waiting patients
        const waitingResult = await db
            .select({ count: sql<number>`count(*)` })
            .from(appointments)
            .where(
                and(
                    eq(appointments.poliId, appointment.poliId),
                    eq(appointments.appointmentDate, appointment.appointmentDate),
                    sql`${appointments.status} IN ('pending', 'confirmed', 'in_queue')`,
                    sql`${appointments.queueNumber} > ${queue?.currentNumber || 0}`
                )
            );

        const totalWaiting = waitingResult[0]?.count || 0;
        const estimatedWait = (appointment.queueNumber - (queue?.currentNumber || 0)) * 10; // 10 mins per patient

        return NextResponse.json({
            clinicName: appointment.clinic.name,
            poliName: appointment.poli.name,
            currentNumber: queue?.currentNumber || 0,
            myNumber: appointment.queueNumber,
            myStatus: appointment.status,
            totalWaiting,
            estimatedWait: Math.max(0, estimatedWait),
        });
    } catch (error) {
        console.error("Queue fetch error:", error);
        return NextResponse.json(
            { error: "Terjadi kesalahan" },
            { status: 500 }
        );
    }
}
