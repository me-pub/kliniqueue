import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { appointments, queues, polies } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user || !["super_admin", "clinic_admin", "employee"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const date = searchParams.get("date");

        if (!date) {
            return NextResponse.json({ error: "Date required" }, { status: 400 });
        }

        // Get polies (filtered by clinic for non-super admins)
        const poliList = await db.query.polies.findMany({
            where: session.user.clinicId
                ? eq(polies.clinicId, session.user.clinicId)
                : undefined,
        });

        const result = await Promise.all(
            poliList.map(async (poli) => {
                // Get queue for this poli and date
                const queue = await db.query.queues.findFirst({
                    where: and(eq(queues.poliId, poli.id), sql`${queues.date} = ${date}`),
                });

                // Get waiting appointments
                const waiting = await db.query.appointments.findMany({
                    where: and(
                        eq(appointments.poliId, poli.id),
                        sql`${appointments.appointmentDate} = ${date}`,
                        sql`${appointments.status} IN ('pending', 'confirmed', 'in_queue', 'in_progress')`
                    ),
                    with: {
                        patient: true,
                    },
                    orderBy: (appointments, { asc }) => [asc(appointments.queueNumber)],
                });

                return {
                    poliId: poli.id,
                    poliName: poli.name,
                    currentNumber: queue?.currentNumber || 0,
                    waiting: waiting.map((a) => ({
                        id: a.id,
                        queueNumber: a.queueNumber,
                        status: a.status,
                        paymentType: a.paymentType,
                        patient: {
                            name: a.patient.name,
                            rekamMedisId: a.patient.rekamMedisId,
                        },
                    })),
                };
            })
        );

        return NextResponse.json(result);
    } catch (error) {
        console.error("Error fetching appointments:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}
