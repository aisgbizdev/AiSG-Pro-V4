import { db } from "./db";
import { eq, desc, sql, and } from "drizzle-orm";
import * as schema from "@shared/schema";
import type {
  User, InsertUser,
  Pt, InsertPt,
  CeoUnit, InsertCeoUnit,
  Branch, InsertBranch,
  Position, InsertPosition,
  Employee, InsertEmployee,
  MonthlyPerformance, InsertMonthlyPerformance,
  Audit, InsertAudit,
  ChatMessage, InsertChatMessage,
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmployeeId(employeeId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getAllPts(): Promise<any[]>;
  createPt(pt: InsertPt): Promise<Pt>;
  
  getAllCeoUnits(): Promise<any[]>;
  createCeoUnit(unit: InsertCeoUnit): Promise<CeoUnit>;
  
  getAllBranches(): Promise<any[]>;
  createBranch(branch: InsertBranch): Promise<Branch>;
  deleteBranch(id: string): Promise<void>;
  
  getAllPositions(): Promise<Position[]>;
  getPositionByCode(code: string): Promise<Position | undefined>;
  createPosition(position: InsertPosition): Promise<Position>;
  
  getAllEmployees(): Promise<any[]>;
  getEmployeeById(id: string): Promise<any | undefined>;
  getEmployeeByCode(employeeCode: string): Promise<any | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee>;
  upsertEmployee(employee: any): Promise<Employee>;
  deleteEmployee(id: string): Promise<void>;
  
  getAllPerformances(): Promise<any[]>;
  getPerformancesByEmployeeId(employeeId: string): Promise<MonthlyPerformance[]>;
  createPerformance(performance: InsertMonthlyPerformance): Promise<MonthlyPerformance>;
  upsertMonthlyPerformance(performance: any): Promise<MonthlyPerformance>;
  
  getAllAudits(): Promise<any[]>;
  getAuditById(id: string): Promise<Audit | undefined>;
  createAudit(audit: InsertAudit): Promise<Audit>;
  updateAudit(id: string, audit: Partial<Audit>): Promise<Audit>;
  
  getChatMessagesByAuditId(auditId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  createUploadLog(log: any): Promise<any>;
  
  getDashboardStats(): Promise<any>;
  getZoneDistribution(): Promise<any>;
  getPerformanceTrend(): Promise<any>;
}

export class DBStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.username, username));
    return user;
  }

  async getUserByEmployeeId(employeeId: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.employeeId, employeeId));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(schema.users).values(insertUser).returning();
    return user;
  }

  async getAllPts(): Promise<any[]> {
    return await db.select().from(schema.pts).orderBy(schema.pts.createdAt);
  }

  async createPt(pt: InsertPt): Promise<Pt> {
    const [created] = await db.insert(schema.pts).values(pt).returning();
    return created;
  }

  async getAllCeoUnits(): Promise<any[]> {
    const units = await db
      .select({
        id: schema.ceoUnits.id,
        ptId: schema.ceoUnits.ptId,
        name: schema.ceoUnits.name,
        code: schema.ceoUnits.code,
        createdAt: schema.ceoUnits.createdAt,
        ptName: schema.pts.name,
      })
      .from(schema.ceoUnits)
      .leftJoin(schema.pts, eq(schema.ceoUnits.ptId, schema.pts.id))
      .orderBy(schema.ceoUnits.createdAt);
    return units;
  }

  async createCeoUnit(unit: InsertCeoUnit): Promise<CeoUnit> {
    const [created] = await db.insert(schema.ceoUnits).values(unit).returning();
    return created;
  }

  async getAllBranches(): Promise<any[]> {
    const branches = await db
      .select({
        id: schema.branches.id,
        ceoUnitId: schema.branches.ceoUnitId,
        name: schema.branches.name,
        code: schema.branches.code,
        city: schema.branches.city,
        createdAt: schema.branches.createdAt,
        ceoUnitName: schema.ceoUnits.name,
      })
      .from(schema.branches)
      .leftJoin(schema.ceoUnits, eq(schema.branches.ceoUnitId, schema.ceoUnits.id))
      .orderBy(schema.branches.createdAt);
    return branches;
  }

  async createBranch(branch: InsertBranch): Promise<Branch> {
    const [created] = await db.insert(schema.branches).values(branch).returning();
    return created;
  }

  async deleteBranch(id: string): Promise<void> {
    await db.delete(schema.branches).where(eq(schema.branches.id, id));
  }

  async getAllPositions(): Promise<Position[]> {
    return await db.select().from(schema.positions).orderBy(schema.positions.level);
  }

  async getPositionByCode(code: string): Promise<Position | undefined> {
    const [position] = await db.select().from(schema.positions).where(eq(schema.positions.code, code));
    return position;
  }

  async createPosition(position: InsertPosition): Promise<Position> {
    const [created] = await db.insert(schema.positions).values(position).returning();
    return created;
  }

  async getAllEmployees(): Promise<any[]> {
    const employees = await db
      .select({
        id: schema.employees.id,
        branchId: schema.employees.branchId,
        positionId: schema.employees.positionId,
        supervisorId: schema.employees.supervisorId,
        nama: schema.employees.nama,
        email: schema.employees.email,
        phone: schema.employees.phone,
        joinDate: schema.employees.joinDate,
        isActive: schema.employees.isActive,
        createdAt: schema.employees.createdAt,
        branchName: schema.branches.name,
        positionName: schema.positions.name,
        supervisorName: sql<string>`supervisor.nama`,
      })
      .from(schema.employees)
      .leftJoin(schema.branches, eq(schema.employees.branchId, schema.branches.id))
      .leftJoin(schema.positions, eq(schema.employees.positionId, schema.positions.id))
      .leftJoin(
        sql`${schema.employees} as supervisor`,
        sql`${schema.employees.supervisorId} = supervisor.id`
      )
      .orderBy(desc(schema.employees.createdAt));
    return employees;
  }

  async getEmployeeById(id: string): Promise<any | undefined> {
    const [employee] = await db
      .select({
        id: schema.employees.id,
        branchId: schema.employees.branchId,
        positionId: schema.employees.positionId,
        supervisorId: schema.employees.supervisorId,
        nama: schema.employees.nama,
        email: schema.employees.email,
        phone: schema.employees.phone,
        joinDate: schema.employees.joinDate,
        isActive: schema.employees.isActive,
        createdAt: schema.employees.createdAt,
        branchName: schema.branches.name,
        positionName: schema.positions.name,
      })
      .from(schema.employees)
      .leftJoin(schema.branches, eq(schema.employees.branchId, schema.branches.id))
      .leftJoin(schema.positions, eq(schema.employees.positionId, schema.positions.id))
      .where(eq(schema.employees.id, id));
    return employee;
  }

  async createEmployee(employee: InsertEmployee): Promise<Employee> {
    const [created] = await db.insert(schema.employees).values(employee).returning();
    return created;
  }

  async updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee> {
    const [updated] = await db
      .update(schema.employees)
      .set(employee)
      .where(eq(schema.employees.id, id))
      .returning();
    return updated;
  }

  async getEmployeeByCode(employeeCode: string): Promise<any | undefined> {
    const [employee] = await db
      .select()
      .from(schema.employees)
      .where(eq(schema.employees.employeeCode, employeeCode));
    return employee;
  }

  async upsertEmployee(employee: any): Promise<Employee> {
    const existing = await db
      .select()
      .from(schema.employees)
      .where(eq(schema.employees.employeeCode, employee.employeeCode));

    if (existing.length > 0) {
      const [updated] = await db
        .update(schema.employees)
        .set(employee)
        .where(eq(schema.employees.employeeCode, employee.employeeCode))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(schema.employees).values(employee).returning();
      return created;
    }
  }

  async deleteEmployee(id: string): Promise<void> {
    await db.delete(schema.employees).where(eq(schema.employees.id, id));
  }

  async getAllPerformances(): Promise<any[]> {
    const performances = await db
      .select({
        id: schema.monthlyPerformances.id,
        employeeId: schema.monthlyPerformances.employeeId,
        year: schema.monthlyPerformances.year,
        month: schema.monthlyPerformances.month,
        margin: schema.monthlyPerformances.margin,
        na: schema.monthlyPerformances.na,
        createdAt: schema.monthlyPerformances.createdAt,
        employeeName: schema.employees.nama,
        positionName: schema.positions.name,
      })
      .from(schema.monthlyPerformances)
      .leftJoin(schema.employees, eq(schema.monthlyPerformances.employeeId, schema.employees.id))
      .leftJoin(schema.positions, eq(schema.employees.positionId, schema.positions.id))
      .orderBy(desc(schema.monthlyPerformances.year), desc(schema.monthlyPerformances.month));
    return performances;
  }

  async getPerformancesByEmployeeId(employeeId: string): Promise<MonthlyPerformance[]> {
    return await db
      .select()
      .from(schema.monthlyPerformances)
      .where(eq(schema.monthlyPerformances.employeeId, employeeId))
      .orderBy(schema.monthlyPerformances.year, schema.monthlyPerformances.month);
  }

  async createPerformance(performance: InsertMonthlyPerformance): Promise<MonthlyPerformance> {
    const [created] = await db.insert(schema.monthlyPerformances).values(performance).returning();
    return created;
  }

  async upsertMonthlyPerformance(performance: any): Promise<MonthlyPerformance> {
    const existing = await db
      .select()
      .from(schema.monthlyPerformances)
      .where(
        and(
          eq(schema.monthlyPerformances.employeeId, performance.employeeId),
          eq(schema.monthlyPerformances.year, performance.year),
          eq(schema.monthlyPerformances.month, performance.month)
        )
      );

    if (existing.length > 0) {
      const [updated] = await db
        .update(schema.monthlyPerformances)
        .set(performance)
        .where(
          and(
            eq(schema.monthlyPerformances.employeeId, performance.employeeId),
            eq(schema.monthlyPerformances.year, performance.year),
            eq(schema.monthlyPerformances.month, performance.month)
          )
        )
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(schema.monthlyPerformances).values(performance).returning();
      return created;
    }
  }

  async getAllAudits(): Promise<any[]> {
    const audits = await db
      .select({
        id: schema.audits.id,
        employeeId: schema.audits.employeeId,
        realityScore: schema.audits.realityScore,
        performanceZone: schema.audits.performanceZone,
        behavioralZone: schema.audits.behavioralZone,
        finalZone: schema.audits.finalZone,
        createdAt: schema.audits.createdAt,
        employeeName: schema.employees.nama,
        positionName: schema.positions.name,
        branchName: schema.branches.name,
      })
      .from(schema.audits)
      .leftJoin(schema.employees, eq(schema.audits.employeeId, schema.employees.id))
      .leftJoin(schema.positions, eq(schema.employees.positionId, schema.positions.id))
      .leftJoin(schema.branches, eq(schema.employees.branchId, schema.branches.id))
      .orderBy(desc(schema.audits.createdAt));
    return audits;
  }

  async getAuditById(id: string): Promise<Audit | undefined> {
    const [audit] = await db.select().from(schema.audits).where(eq(schema.audits.id, id));
    return audit;
  }

  async createAudit(audit: InsertAudit): Promise<Audit> {
    const [created] = await db.insert(schema.audits).values(audit).returning();
    return created;
  }

  async updateAudit(id: string, audit: Partial<Audit>): Promise<Audit> {
    const [updated] = await db
      .update(schema.audits)
      .set(audit)
      .where(eq(schema.audits.id, id))
      .returning();
    return updated;
  }

  async getChatMessagesByAuditId(auditId: string): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(schema.chatMessages)
      .where(eq(schema.chatMessages.auditId, auditId))
      .orderBy(schema.chatMessages.createdAt);
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [created] = await db.insert(schema.chatMessages).values(message).returning();
    return created;
  }

  async createUploadLog(log: any): Promise<any> {
    const [created] = await db.insert(schema.uploadLogs).values(log).returning();
    return created;
  }

  async getDashboardStats(): Promise<any> {
    const [[totalEmployees], [totalAudits], [totalBranches], [successCount], recentAudits] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(schema.employees),
      db.select({ count: sql<number>`count(*)::int` }).from(schema.audits),
      db.select({ count: sql<number>`count(*)::int` }).from(schema.branches),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.audits)
        .where(sql`${schema.audits.finalZone} ILIKE '%success%'`),
      db
        .select({
          id: schema.audits.id,
          employeeName: schema.employees.nama,
          position: schema.positions.name,
          realityScore: schema.audits.realityScore,
          finalZone: schema.audits.finalZone,
        })
        .from(schema.audits)
        .leftJoin(schema.employees, eq(schema.audits.employeeId, schema.employees.id))
        .leftJoin(schema.positions, eq(schema.employees.positionId, schema.positions.id))
        .orderBy(desc(schema.audits.createdAt))
        .limit(5),
    ]);

    return {
      totalEmployees: totalEmployees.count || 0,
      totalAudits: totalAudits.count || 0,
      totalBranches: totalBranches.count || 0,
      successZoneCount: successCount.count || 0,
      recentAudits,
    };
  }

  async getZoneDistribution(): Promise<any> {
    const [totalCount] = await db.select({ count: sql<number>`count(*)::int` }).from(schema.audits);
    const [successCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.audits)
      .where(sql`${schema.audits.finalZone} ILIKE '%success%'`);
    const [warningCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.audits)
      .where(sql`${schema.audits.finalZone} ILIKE '%warning%'`);
    const [criticalCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.audits)
      .where(sql`${schema.audits.finalZone} ILIKE '%critical%'`);

    return {
      total: totalCount.count || 0,
      success: successCount.count || 0,
      warning: warningCount.count || 0,
      critical: criticalCount.count || 0,
    };
  }

  async getPerformanceTrend(): Promise<any> {
    const currentYear = new Date().getFullYear();
    const quarters = [
      { month: "Q1", range: [1, 2, 3] },
      { month: "Q2", range: [4, 5, 6] },
      { month: "Q3", range: [7, 8, 9] },
      { month: "Q4", range: [10, 11, 12] },
    ];

    const results = await Promise.all(
      quarters.map(async (q) => {
        const [data] = await db
          .select({
            margin: sql<string>`COALESCE(SUM(CAST(${schema.monthlyPerformances.margin} AS DECIMAL)), 0)`,
            na: sql<string>`COALESCE(SUM(CAST(${schema.monthlyPerformances.na} AS DECIMAL)), 0)`,
          })
          .from(schema.monthlyPerformances)
          .where(
            and(
              eq(schema.monthlyPerformances.year, currentYear),
              sql`${schema.monthlyPerformances.month} IN (${sql.join(q.range.map(m => sql`${m}`), sql`, `)})`
            )
          );

        return {
          month: q.month,
          margin: parseFloat(data?.margin || '0'),
          na: parseFloat(data?.na || '0'),
        };
      })
    );

    return results;
  }
}

export const storage = new DBStorage();
