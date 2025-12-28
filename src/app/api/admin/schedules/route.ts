import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { schedules } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user || !["super_admin", "clinic_admin"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const scheduleList = await db.query.schedules.findMany({
            with: {
                employee: true,
                poli: true,
            },
            orderBy: (schedules, { asc }) => [asc(schedules.day)],
        });

        return NextResponse.json(scheduleList);
    } catch (error) {
        console.error("Error fetching schedules:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user || !["super_admin", "clinic_admin"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { employeeId, poliId, day, startTime, endTime, maxPatients } = body;

        if (!employeeId || !poliId || !day || !startTime || !endTime) {
            return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
        }

        const id = uuidv4();
        await db.insert(schedules).values({
            id,
            employeeId,
            poliId,
            day,
            startTime,
            endTime,
            maxPatients: maxPatients || null,
            isActive: true,
        });

        return NextResponse.json({ success: true, id });
    } catch (error) {
        console.error("Error creating schedule:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}
