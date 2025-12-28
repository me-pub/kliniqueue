import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { appointments, queues } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user || !["super_admin", "clinic_admin", "employee"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { poliId, date } = body;

        if (!poliId || !date) {
            return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
        }

        // Get or create queue
        let queue = await db.query.queues.findFirst({
            where: and(eq(queues.poliId, poliId), eq(queues.date, date)),
        });

        const currentNumber = (queue?.currentNumber || 0) + 1;

        // Update queue current number
        if (queue) {
            await db
                .update(queues)
                .set({ currentNumber, lastCalledAt: new Date() })
                .where(eq(queues.id, queue.id));
        }

        // Update appointment status for current number
        await db
            .update(appointments)
            .set({ status: "in_progress" })
            .where(
                and(
                    eq(appointments.poliId, poliId),
                    eq(appointments.appointmentDate, date),
                    eq(appointments.queueNumber, currentNumber)
                )
            );

        // Mark previous as completed if still in_progress
        await db
            .update(appointments)
            .set({ status: "completed" })
            .where(
                and(
                    eq(appointments.poliId, poliId),
                    eq(appointments.appointmentDate, date),
                    eq(appointments.status, "in_progress"),
                    sql`${appointments.queueNumber} < ${currentNumber}`
                )
            );

        return NextResponse.json({ success: true, currentNumber });
    } catch (error) {
        console.error("Error calling next:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}
