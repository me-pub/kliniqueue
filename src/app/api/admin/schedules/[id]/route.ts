import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { schedules } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";

interface Params { params: Promise<{ id: string }> }

export async function DELETE(request: NextRequest, { params }: Params) {
    try {
        const session = await auth();
        if (!session?.user || !["super_admin", "clinic_admin"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        await db.update(schedules).set({ isActive: false }).where(eq(schedules.id, id));
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting schedule:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}
