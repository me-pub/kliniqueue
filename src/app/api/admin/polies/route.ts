import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { polies } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user || !["super_admin", "clinic_admin"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const poliList = await db.query.polies.findMany({
            where: session.user.clinicId ? eq(polies.clinicId, session.user.clinicId) : undefined,
            with: { clinic: true },
            orderBy: (polies, { asc }) => [asc(polies.name)],
        });

        return NextResponse.json(poliList);
    } catch (error) {
        console.error("Error fetching polies:", error);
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
        const { name, description, clinicId } = body;

        if (!name || !clinicId) {
            return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
        }

        const id = uuidv4();
        await db.insert(polies).values({
            id,
            clinicId,
            name,
            description: description || null,
            isActive: true,
        });

        return NextResponse.json({ success: true, id });
    } catch (error) {
        console.error("Error creating poli:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}
