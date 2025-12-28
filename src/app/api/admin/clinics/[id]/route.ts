import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { clinics } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";

interface Params {
    params: Promise<{ id: string }>;
}

// Update clinic
export async function PUT(request: NextRequest, { params }: Params) {
    try {
        const session = await auth();

        if (session?.user?.role !== "super_admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { name, address, phone, email } = body;

        await db
            .update(clinics)
            .set({
                name,
                address: address || null,
                phone: phone || null,
                email: email || null,
            })
            .where(eq(clinics.id, id));

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error updating clinic:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

// Delete clinic
export async function DELETE(request: NextRequest, { params }: Params) {
    try {
        const session = await auth();

        if (session?.user?.role !== "super_admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        // Soft delete - just set isActive to false
        await db
            .update(clinics)
            .set({ isActive: false })
            .where(eq(clinics.id, id));

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting clinic:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}
