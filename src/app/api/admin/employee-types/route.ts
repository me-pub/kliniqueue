import { NextResponse } from "next/server";
import { db } from "@/db";
import { auth } from "@/lib/auth";

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user || !["super_admin", "clinic_admin"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const types = await db.query.employeeTypes.findMany({
            orderBy: (employeeTypes, { asc }) => [asc(employeeTypes.name)],
        });

        return NextResponse.json(types);
    } catch (error) {
        console.error("Error fetching employee types:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}
