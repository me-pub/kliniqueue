import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { employees, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user || !["super_admin", "clinic_admin"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const employeeList = await db.query.employees.findMany({
            where: session.user.clinicId ? eq(employees.clinicId, session.user.clinicId) : undefined,
            with: {
                clinic: true,
                employeeType: true,
            },
            orderBy: (employees, { asc }) => [asc(employees.name)],
        });

        return NextResponse.json(employeeList);
    } catch (error) {
        console.error("Error fetching employees:", error);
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
        const { name, specialization, employeeTypeId, clinicId } = body;

        if (!name || !employeeTypeId || !clinicId) {
            return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
        }

        // Create user for employee
        const userId = uuidv4();
        const employeeId = uuidv4();

        await db.insert(users).values({
            id: userId,
            email: `${name.toLowerCase().replace(/\s+/g, ".")}@klinik.local`,
            role: "employee",
            isActive: true,
        });

        await db.insert(employees).values({
            id: employeeId,
            clinicId,
            userId,
            employeeTypeId,
            name,
            specialization: specialization || null,
            isActive: true,
        });

        return NextResponse.json({ success: true, id: employeeId });
    } catch (error) {
        console.error("Error creating employee:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}
