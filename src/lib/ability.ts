import {
    AbilityBuilder,
    createMongoAbility,
    MongoAbility,
    InferSubjects,
} from "@casl/ability";

// Define all possible actions
type Actions = "create" | "read" | "update" | "delete" | "manage";

// Define all subjects (entities)
type Subjects =
    | "Clinic"
    | "Employee"
    | "EmployeeType"
    | "Patient"
    | "Poli"
    | "Schedule"
    | "Appointment"
    | "Queue"
    | "all";

export type AppAbility = MongoAbility<[Actions, Subjects]>;

export interface AbilityContext {
    role: string;
    clinicId?: string | null;
    patientId?: string | null;
}

export function defineAbilityFor(context: AbilityContext): AppAbility {
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(
        createMongoAbility
    );

    switch (context.role) {
        case "super_admin":
            // Super Admin can do everything
            can("manage", "all");
            break;

        case "clinic_admin":
            // Clinic Admin can manage their own clinic's data
            can("read", "Clinic");
            can("update", "Clinic");
            can("manage", "Employee");
            can("manage", "Poli");
            can("manage", "Schedule");
            can("manage", "Appointment");
            can("manage", "Queue");
            can("read", "EmployeeType");
            can("read", "Patient");
            break;

        case "employee":
            // Employees can view and manage appointments/queues
            can("read", "Clinic");
            can("read", "Employee");
            can("read", "Poli");
            can("read", "Schedule");
            can("read", "Appointment");
            can("update", "Appointment");
            can("read", "Queue");
            can("update", "Queue");
            can("read", "Patient");
            break;

        case "patient":
            // Patients can only access their own data
            can("read", "Clinic");
            can("read", "Poli");
            can("read", "Schedule");
            can("read", "Employee");
            can("create", "Appointment");
            can("read", "Appointment");
            can("read", "Queue");
            cannot("update", "Appointment"); // Can't update once booked
            cannot("delete", "Appointment"); // Can only cancel (special action)
            break;

        default:
            // Guest - read-only public data
            can("read", "Clinic");
            can("read", "Poli");
            break;
    }

    return build();
}

// Helper to check clinic-scoped access
export function canAccessClinic(
    ability: AppAbility,
    userClinicId: string | null | undefined,
    targetClinicId: string
): boolean {
    // Super admin can access all clinics
    if (ability.can("manage", "all")) {
        return true;
    }

    // Otherwise, must match clinic
    return userClinicId === targetClinicId;
}
