import { DefaultSession, DefaultUser } from "next-auth";
import { JWT } from "next-auth/jwt";

declare module "next-auth" {
    interface User extends DefaultUser {
        role: string;
        clinicId: string | null;
        employeeId: string | null;
        patientId?: string | null;
        rekamMedisId?: string | null;
    }

    interface Session extends DefaultSession {
        user: {
            id: string;
            role: string;
            clinicId: string | null;
            employeeId: string | null;
            patientId: string | null;
            rekamMedisId: string | null;
        } & DefaultSession["user"];
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        role: string;
        clinicId: string | null;
        employeeId: string | null;
        patientId?: string | null;
        rekamMedisId?: string | null;
    }
}
