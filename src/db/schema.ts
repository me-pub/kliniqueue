import {
    mysqlTable,
    varchar,
    text,
    timestamp,
    date,
    int,
    boolean,
    time,
    mysqlEnum,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

// ============================================
// CLINIC (Multi-tenancy Root)
// ============================================
export const clinics = mysqlTable("clinics", {
    id: varchar("id", { length: 36 }).primaryKey(), // UUID
    name: varchar("name", { length: 255 }).notNull(),
    address: text("address"),
    phone: varchar("phone", { length: 20 }),
    email: varchar("email", { length: 255 }),
    logo: varchar("logo", { length: 500 }),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

// ============================================
// EMPLOYEE TYPES (Master Data)
// ============================================
export const employeeTypes = mysqlTable("employee_types", {
    id: varchar("id", { length: 36 }).primaryKey(),
    name: varchar("name", { length: 100 }).notNull(), // e.g., "Doctor", "Nurse", "Admin"
    description: text("description"),
    canServePatients: boolean("can_serve_patients").default(false), // Only doctors/nurses serve patients
    createdAt: timestamp("created_at").defaultNow(),
});

// ============================================
// USERS (Global Authentication)
// ============================================
export const userRoleEnum = mysqlEnum("user_role", [
    "super_admin",
    "clinic_admin",
    "employee",
    "patient",
]);

export const users = mysqlTable("users", {
    id: varchar("id", { length: 36 }).primaryKey(),
    email: varchar("email", { length: 255 }).unique(),
    passwordHash: varchar("password_hash", { length: 255 }),
    role: userRoleEnum.notNull().default("patient"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

// ============================================
// PATIENTS
// ============================================
export const patients = mysqlTable("patients", {
    id: varchar("id", { length: 36 }).primaryKey(),
    rekamMedisId: varchar("rekam_medis_id", { length: 20 }).unique().notNull(), // e.g., "RM-2024-0001"
    nik: varchar("nik", { length: 16 }).unique().notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    dateOfBirth: date("date_of_birth").notNull(),
    gender: mysqlEnum("gender", ["male", "female"]).notNull(),
    phone: varchar("phone", { length: 20 }),
    address: text("address"),
    isBpjs: boolean("is_bpjs").default(false),
    bpjsNumber: varchar("bpjs_number", { length: 20 }),
    userId: varchar("user_id", { length: 36 }).references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

// ============================================
// EMPLOYEES (Clinic-scoped)
// ============================================
export const employees = mysqlTable("employees", {
    id: varchar("id", { length: 36 }).primaryKey(),
    clinicId: varchar("clinic_id", { length: 36 })
        .notNull()
        .references(() => clinics.id),
    userId: varchar("user_id", { length: 36 })
        .notNull()
        .references(() => users.id),
    employeeTypeId: varchar("employee_type_id", { length: 36 })
        .notNull()
        .references(() => employeeTypes.id),
    name: varchar("name", { length: 255 }).notNull(),
    specialization: varchar("specialization", { length: 255 }), // For doctors
    licenseNumber: varchar("license_number", { length: 50 }), // SIP/STR
    phone: varchar("phone", { length: 20 }),
    photo: varchar("photo", { length: 500 }),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

// ============================================
// POLIES (Clinic-scoped)
// ============================================
export const polies = mysqlTable("polies", {
    id: varchar("id", { length: 36 }).primaryKey(),
    clinicId: varchar("clinic_id", { length: 36 })
        .notNull()
        .references(() => clinics.id),
    name: varchar("name", { length: 255 }).notNull(), // e.g., "Poli Umum", "Poli Gigi"
    description: text("description"),
    icon: varchar("icon", { length: 100 }), // Lucide icon name
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
});

// ============================================
// SCHEDULES (Employee availability)
// ============================================
export const dayEnum = mysqlEnum("day", [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
]);

export const schedules = mysqlTable("schedules", {
    id: varchar("id", { length: 36 }).primaryKey(),
    employeeId: varchar("employee_id", { length: 36 })
        .notNull()
        .references(() => employees.id),
    poliId: varchar("poli_id", { length: 36 })
        .notNull()
        .references(() => polies.id),
    day: dayEnum.notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    maxPatients: int("max_patients").default(20),
    isActive: boolean("is_active").default(true),
});

// ============================================
// APPOINTMENTS
// ============================================
export const appointmentStatusEnum = mysqlEnum("appointment_status", [
    "pending", // Just booked
    "confirmed", // Admin confirmed
    "in_queue", // Patient checked in
    "in_progress", // Being served
    "completed", // Done
    "cancelled", // Cancelled
    "no_show", // Didn't show up
]);

export const paymentTypeEnum = mysqlEnum("payment_type", ["umum", "bpjs"]);

export const appointments = mysqlTable("appointments", {
    id: varchar("id", { length: 36 }).primaryKey(),
    clinicId: varchar("clinic_id", { length: 36 })
        .notNull()
        .references(() => clinics.id),
    patientId: varchar("patient_id", { length: 36 })
        .notNull()
        .references(() => patients.id),
    employeeId: varchar("employee_id", { length: 36 })
        .notNull()
        .references(() => employees.id),
    poliId: varchar("poli_id", { length: 36 })
        .notNull()
        .references(() => polies.id),
    scheduleId: varchar("schedule_id", { length: 36 })
        .notNull()
        .references(() => schedules.id),
    appointmentDate: date("appointment_date").notNull(),
    queueNumber: int("queue_number").notNull(),
    paymentType: paymentTypeEnum.notNull().default("umum"),
    status: appointmentStatusEnum.notNull().default("pending"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

// ============================================
// QUEUES (Live queue tracking)
// ============================================
export const queues = mysqlTable("queues", {
    id: varchar("id", { length: 36 }).primaryKey(),
    clinicId: varchar("clinic_id", { length: 36 })
        .notNull()
        .references(() => clinics.id),
    poliId: varchar("poli_id", { length: 36 })
        .notNull()
        .references(() => polies.id),
    date: date("date").notNull(),
    currentNumber: int("current_number").default(0),
    lastCalledAt: timestamp("last_called_at"),
});

// ============================================
// RELATIONS
// ============================================
export const clinicsRelations = relations(clinics, ({ many }) => ({
    employees: many(employees),
    polies: many(polies),
    appointments: many(appointments),
    queues: many(queues),
}));

export const employeeTypesRelations = relations(employeeTypes, ({ many }) => ({
    employees: many(employees),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
    patient: one(patients, {
        fields: [users.id],
        references: [patients.userId],
    }),
    employees: many(employees),
}));

export const patientsRelations = relations(patients, ({ one, many }) => ({
    user: one(users, {
        fields: [patients.userId],
        references: [users.id],
    }),
    appointments: many(appointments),
}));

export const employeesRelations = relations(employees, ({ one, many }) => ({
    clinic: one(clinics, {
        fields: [employees.clinicId],
        references: [clinics.id],
    }),
    user: one(users, {
        fields: [employees.userId],
        references: [users.id],
    }),
    employeeType: one(employeeTypes, {
        fields: [employees.employeeTypeId],
        references: [employeeTypes.id],
    }),
    schedules: many(schedules),
    appointments: many(appointments),
}));

export const poliesRelations = relations(polies, ({ one, many }) => ({
    clinic: one(clinics, {
        fields: [polies.clinicId],
        references: [clinics.id],
    }),
    schedules: many(schedules),
    appointments: many(appointments),
    queues: many(queues),
}));

export const schedulesRelations = relations(schedules, ({ one, many }) => ({
    employee: one(employees, {
        fields: [schedules.employeeId],
        references: [employees.id],
    }),
    poli: one(polies, {
        fields: [schedules.poliId],
        references: [polies.id],
    }),
    appointments: many(appointments),
}));

export const appointmentsRelations = relations(appointments, ({ one }) => ({
    clinic: one(clinics, {
        fields: [appointments.clinicId],
        references: [clinics.id],
    }),
    patient: one(patients, {
        fields: [appointments.patientId],
        references: [patients.id],
    }),
    employee: one(employees, {
        fields: [appointments.employeeId],
        references: [employees.id],
    }),
    poli: one(polies, {
        fields: [appointments.poliId],
        references: [polies.id],
    }),
    schedule: one(schedules, {
        fields: [appointments.scheduleId],
        references: [schedules.id],
    }),
}));

export const queuesRelations = relations(queues, ({ one }) => ({
    clinic: one(clinics, {
        fields: [queues.clinicId],
        references: [clinics.id],
    }),
    poli: one(polies, {
        fields: [queues.poliId],
        references: [polies.id],
    }),
}));

// ============================================
// TYPE EXPORTS
// ============================================
export type Clinic = typeof clinics.$inferSelect;
export type NewClinic = typeof clinics.$inferInsert;

export type EmployeeType = typeof employeeTypes.$inferSelect;
export type NewEmployeeType = typeof employeeTypes.$inferInsert;

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Patient = typeof patients.$inferSelect;
export type NewPatient = typeof patients.$inferInsert;

export type Employee = typeof employees.$inferSelect;
export type NewEmployee = typeof employees.$inferInsert;

export type Poli = typeof polies.$inferSelect;
export type NewPoli = typeof polies.$inferInsert;

export type Schedule = typeof schedules.$inferSelect;
export type NewSchedule = typeof schedules.$inferInsert;

export type Appointment = typeof appointments.$inferSelect;
export type NewAppointment = typeof appointments.$inferInsert;

export type Queue = typeof queues.$inferSelect;
export type NewQueue = typeof queues.$inferInsert;
