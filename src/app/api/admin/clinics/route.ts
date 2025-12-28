import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { clinics } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

// Get all clinics
export async function GET() {
    try {
        const session = await auth();

        if (!session?.user || !["super_admin", "clinic_admin"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const clinicList = await db.query.clinics.findMany({
            orderBy: (clinics, { asc }) => [asc(clinics.name)],
        });

        return NextResponse.json(clinicList);
    } catch (error) {
        console.error("Error fetching clinics:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

// Create new clinic
export async function POST(request: NextRequest) {
    try {
        const session = await auth();

        if (session?.user?.role !== "super_admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { name, address, phone, email } = body;

        if (!name) {
            return NextResponse.json({ error: "Nama klinik diperlukan" }, { status: 400 });
        }

        const id = uuidv4();
        await db.insert(clinics).values({
            id,
            name,
            address: address || null,
            phone: phone || null,
            email: email || null,
            isActive: true,
        });

        return NextResponse.json({ success: true, id });
    } catch (error) {
        console.error("Error creating clinic:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}
