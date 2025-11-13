import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, jsonb, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const pts = pgTable("pts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  code: varchar("code", { length: 10 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const ptsRelations = relations(pts, ({ many }) => ({
  ceoUnits: many(ceoUnits),
}));

export const ceoUnits = pgTable("ceo_units", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  ptId: uuid("pt_id").references(() => pts.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  code: varchar("code", { length: 10 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const ceoUnitsRelations = relations(ceoUnits, ({ one, many }) => ({
  pt: one(pts, {
    fields: [ceoUnits.ptId],
    references: [pts.id],
  }),
  branches: many(branches),
}));

export const branches = pgTable("branches", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  ceoUnitId: uuid("ceo_unit_id").references(() => ceoUnits.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  code: varchar("code", { length: 10 }).notNull(),
  city: text("city"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const branchesRelations = relations(branches, ({ one, many }) => ({
  ceoUnit: one(ceoUnits, {
    fields: [branches.ceoUnitId],
    references: [ceoUnits.id],
  }),
  employees: many(employees),
}));

export const positions = pgTable("positions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  code: varchar("code", { length: 10 }).notNull().unique(),
  level: integer("level").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const positionsRelations = relations(positions, ({ many }) => ({
  employees: many(employees),
}));

export const employees = pgTable("employees", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  branchId: uuid("branch_id").references(() => branches.id, { onDelete: "cascade" }).notNull(),
  positionId: uuid("position_id").references(() => positions.id).notNull(),
  supervisorId: uuid("supervisor_id").references((): any => employees.id),
  employeeCode: varchar("employee_code", { length: 50 }).unique(),
  nama: text("nama").notNull(),
  email: text("email").unique(),
  phone: varchar("phone", { length: 20 }),
  tanggalLahir: timestamp("tanggal_lahir"),
  joinDate: timestamp("join_date"),
  isActive: integer("is_active").default(1).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const employeesRelations = relations(employees, ({ one, many }) => ({
  branch: one(branches, {
    fields: [employees.branchId],
    references: [branches.id],
  }),
  position: one(positions, {
    fields: [employees.positionId],
    references: [positions.id],
  }),
  supervisor: one(employees, {
    fields: [employees.supervisorId],
    references: [employees.id],
    relationName: "supervisor_subordinates",
  }),
  subordinates: many(employees, {
    relationName: "supervisor_subordinates",
  }),
  user: one(users),
  monthlyPerformances: many(monthlyPerformances),
  audits: many(audits),
}));

export const monthlyPerformances = pgTable("monthly_performances", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: uuid("employee_id").references(() => employees.id, { onDelete: "cascade" }).notNull(),
  year: integer("year").notNull(),
  month: integer("month").notNull(),
  margin: decimal("margin", { precision: 15, scale: 2 }).default("0").notNull(),
  na: decimal("na", { precision: 15, scale: 2 }).default("0").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const monthlyPerformancesRelations = relations(monthlyPerformances, ({ one }) => ({
  employee: one(employees, {
    fields: [monthlyPerformances.employeeId],
    references: [employees.id],
  }),
}));

export const audits = pgTable("audits", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: uuid("employee_id").references(() => employees.id, { onDelete: "cascade" }).notNull(),
  
  q1Margin: decimal("q1_margin", { precision: 15, scale: 2 }).default("0").notNull(),
  q1Na: decimal("q1_na", { precision: 15, scale: 2 }).default("0").notNull(),
  q2Margin: decimal("q2_margin", { precision: 15, scale: 2 }).default("0").notNull(),
  q2Na: decimal("q2_na", { precision: 15, scale: 2 }).default("0").notNull(),
  q3Margin: decimal("q3_margin", { precision: 15, scale: 2 }).default("0").notNull(),
  q3Na: decimal("q3_na", { precision: 15, scale: 2 }).default("0").notNull(),
  q4Margin: decimal("q4_margin", { precision: 15, scale: 2 }).default("0").notNull(),
  q4Na: decimal("q4_na", { precision: 15, scale: 2 }).default("0").notNull(),
  
  bcCount: integer("bc_count").default(0).notNull(),
  sbcCount: integer("sbc_count").default(0).notNull(),
  bsmCount: integer("bsm_count").default(0).notNull(),
  sbmCount: integer("sbm_count").default(0).notNull(),
  emCount: integer("em_count").default(0).notNull(),
  semCount: integer("sem_count").default(0).notNull(),
  vbmCount: integer("vbm_count").default(0).notNull(),
  brmCount: integer("brm_count").default(0).notNull(),
  cboCount: integer("cbo_count").default(0).notNull(),
  ceoCount: integer("ceo_count").default(0).notNull(),
  
  pilar1: integer("pilar_1").notNull(),
  pilar2: integer("pilar_2").notNull(),
  pilar3: integer("pilar_3").notNull(),
  pilar4: integer("pilar_4").notNull(),
  pilar5: integer("pilar_5").notNull(),
  pilar6: integer("pilar_6").notNull(),
  pilar7: integer("pilar_7").notNull(),
  pilar8: integer("pilar_8").notNull(),
  pilar9: integer("pilar_9").notNull(),
  pilar10: integer("pilar_10").notNull(),
  pilar11: integer("pilar_11").notNull(),
  pilar12: integer("pilar_12").notNull(),
  pilar13: integer("pilar_13").notNull(),
  pilar14: integer("pilar_14").notNull(),
  pilar15: integer("pilar_15").notNull(),
  pilar16: integer("pilar_16").notNull(),
  pilar17: integer("pilar_17").notNull(),
  pilar18: integer("pilar_18").notNull(),
  
  realityScore: decimal("reality_score", { precision: 10, scale: 2 }),
  performanceZone: varchar("performance_zone", { length: 20 }),
  behavioralZone: varchar("behavioral_zone", { length: 20 }),
  finalZone: varchar("final_zone", { length: 20 }),
  
  employeeProfile: jsonb("employee_profile"),
  swotAnalysis: jsonb("swot_analysis"),
  prodemRecommendation: jsonb("prodem_recommendation"),
  actionPlan3060: jsonb("action_plan_3060"),
  actionPlan90: jsonb("action_plan_90"),
  ews: jsonb("ews"),
  magicSection: jsonb("magic_section"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const auditsRelations = relations(audits, ({ one, many }) => ({
  employee: one(employees, {
    fields: [audits.employeeId],
    references: [employees.id],
  }),
  chatMessages: many(chatMessages),
}));

export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: uuid("employee_id").references(() => employees.id, { onDelete: "cascade" }).unique(),
  branchId: uuid("branch_id").references(() => branches.id),
  username: varchar("username", { length: 50 }).notNull().unique(),
  password: text("password").notNull(),
  role: varchar("role", { length: 20 }).notNull().default("employee"),
  mustChangePassword: integer("must_change_password").default(1).notNull(),
  lastPasswordChange: timestamp("last_password_change"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ one }) => ({
  employee: one(employees, {
    fields: [users.employeeId],
    references: [employees.id],
  }),
}));

export const chatMessages = pgTable("chat_messages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  auditId: uuid("audit_id").references(() => audits.id, { onDelete: "cascade" }).notNull(),
  role: varchar("role", { length: 20 }).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  audit: one(audits, {
    fields: [chatMessages.auditId],
    references: [audits.id],
  }),
}));

export const uploadLogs = pgTable("upload_logs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  branchId: uuid("branch_id").references(() => branches.id, { onDelete: "cascade" }).notNull(),
  uploadedBy: uuid("uploaded_by").references(() => users.id).notNull(),
  period: varchar("period", { length: 7 }).notNull(),
  fileName: varchar("file_name", { length: 255 }),
  totalRows: integer("total_rows"),
  successRows: integer("success_rows"),
  errorRows: integer("error_rows"),
  errors: jsonb("errors"),
  status: varchar("status", { length: 20 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const uploadLogsRelations = relations(uploadLogs, ({ one }) => ({
  branch: one(branches, {
    fields: [uploadLogs.branchId],
    references: [branches.id],
  }),
  uploader: one(users, {
    fields: [uploadLogs.uploadedBy],
    references: [users.id],
  }),
}));

export const securityQuestions = pgTable("security_questions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull().unique(),
  question1: varchar("question_1", { length: 255 }).notNull(),
  answer1: text("answer_1").notNull(),
  question2: varchar("question_2", { length: 255 }).notNull(),
  answer2: text("answer_2").notNull(),
  question3: varchar("question_3", { length: 255 }).notNull(),
  answer3: text("answer_3").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const securityQuestionsRelations = relations(securityQuestions, ({ one }) => ({
  user: one(users, {
    fields: [securityQuestions.userId],
    references: [users.id],
  }),
}));

export const insertPtSchema = createInsertSchema(pts).omit({ id: true, createdAt: true });
export const insertCeoUnitSchema = createInsertSchema(ceoUnits).omit({ id: true, createdAt: true });
export const insertBranchSchema = createInsertSchema(branches).omit({ id: true, createdAt: true });
export const insertPositionSchema = createInsertSchema(positions).omit({ id: true, createdAt: true });
export const insertEmployeeSchema = createInsertSchema(employees).omit({ id: true, createdAt: true });
export const insertMonthlyPerformanceSchema = createInsertSchema(monthlyPerformances).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAuditSchema = createInsertSchema(audits).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  realityScore: true,
  performanceZone: true,
  behavioralZone: true,
  finalZone: true,
  employeeProfile: true,
  swotAnalysis: true,
  prodemRecommendation: true,
  actionPlan3060: true,
  actionPlan90: true,
  ews: true,
  magicSection: true,
});
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, mustChangePassword: true, lastPasswordChange: true });
export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({ id: true, createdAt: true });
export const insertUploadLogSchema = createInsertSchema(uploadLogs).omit({ id: true, createdAt: true });
export const insertSecurityQuestionSchema = createInsertSchema(securityQuestions).omit({ id: true, createdAt: true, updatedAt: true });

export const loginSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(6),
  employeeId: z.string().uuid().optional(),
});

export type Pt = typeof pts.$inferSelect;
export type InsertPt = z.infer<typeof insertPtSchema>;
export type CeoUnit = typeof ceoUnits.$inferSelect;
export type InsertCeoUnit = z.infer<typeof insertCeoUnitSchema>;
export type Branch = typeof branches.$inferSelect;
export type InsertBranch = z.infer<typeof insertBranchSchema>;
export type Position = typeof positions.$inferSelect;
export type InsertPosition = z.infer<typeof insertPositionSchema>;
export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type MonthlyPerformance = typeof monthlyPerformances.$inferSelect;
export type InsertMonthlyPerformance = z.infer<typeof insertMonthlyPerformanceSchema>;
export type Audit = typeof audits.$inferSelect;
export type InsertAudit = z.infer<typeof insertAuditSchema>;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type UploadLog = typeof uploadLogs.$inferSelect;
export type InsertUploadLog = z.infer<typeof insertUploadLogSchema>;
export type SecurityQuestion = typeof securityQuestions.$inferSelect;
export type InsertSecurityQuestion = z.infer<typeof insertSecurityQuestionSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
