import { db } from "./db";
import { users, pts, ceoUnits, branches, positions, employees } from "@shared/schema";
import bcrypt from "bcrypt";
import { sql } from "drizzle-orm";

async function seed() {
  try {
    console.log("🌱 Starting database seed...");

    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length > 0) {
      console.log("⚠️  Database already seeded. Skipping...");
      return;
    }

    console.log("📝 Creating default positions...");
    const positionsData = [
      { name: "Business Consultant", code: "BC", level: 1 },
      { name: "Senior Business Consultant", code: "SBC", level: 2 },
      { name: "Business Manager", code: "BsM", level: 3 },
      { name: "Senior Business Manager", code: "SBM", level: 4 },
      { name: "Executive Manager", code: "EM", level: 5 },
      { name: "Senior Executive Manager", code: "SEM", level: 6 },
      { name: "Vice Branch Manager", code: "VBM", level: 7 },
      { name: "Branch Manager", code: "BrM", level: 8 },
      { name: "Chief Branch Officer", code: "CBO", level: 9 },
      { name: "Chief Executive Officer", code: "CEO", level: 10 },
      { name: "Super Admin", code: "ADMIN", level: 11 },
    ];
    
    const createdPositions = await db.insert(positions).values(positionsData).returning();
    console.log(`✅ Created ${createdPositions.length} positions`);

    console.log("🏢 Creating sample PT...");
    const [pt] = await db.insert(pts).values({
      name: "PT AiSG Indonesia",
      code: "AISG",
    }).returning();
    console.log(`✅ Created PT: ${pt.name}`);

    console.log("🏛️ Creating CEO Unit...");
    const [ceoUnit] = await db.insert(ceoUnits).values({
      ptId: pt.id,
      name: "CEO Unit Jakarta",
      code: "CEOJKT",
    }).returning();
    console.log(`✅ Created CEO Unit: ${ceoUnit.name}`);

    console.log("🏪 Creating sample branches...");
    const branchesData = [
      { ceoUnitId: ceoUnit.id, name: "Jakarta Pusat", code: "JKT-C", city: "Jakarta" },
      { ceoUnitId: ceoUnit.id, name: "Jakarta Selatan", code: "JKT-S", city: "Jakarta" },
      { ceoUnitId: ceoUnit.id, name: "Surabaya", code: "SBY", city: "Surabaya" },
      { ceoUnitId: ceoUnit.id, name: "Bandung", code: "BDG", city: "Bandung" },
    ];
    const createdBranches = await db.insert(branches).values(branchesData).returning();
    console.log(`✅ Created ${createdBranches.length} branches`);

    console.log("👤 Creating default employees...");
    const adminPosition = createdPositions.find(p => p.code === "ADMIN");
    const ceoPosition = createdPositions.find(p => p.code === "CEO");
    
    const [adminEmployee] = await db.insert(employees).values({
      branchId: createdBranches[0].id,
      positionId: adminPosition!.id,
      nama: "Super Admin",
      email: "admin@aisg.com",
      phone: "081234567890",
      isActive: 1,
    }).returning();

    const [ceoEmployee] = await db.insert(employees).values({
      branchId: createdBranches[0].id,
      positionId: ceoPosition!.id,
      nama: "John Doe",
      email: "ceo@aisg.com",
      phone: "081234567891",
      isActive: 1,
    }).returning();

    console.log(`✅ Created ${2} employees`);

    console.log("🔐 Creating default users...");
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const [adminUser] = await db.insert(users).values({
      employeeId: adminEmployee.id,
      username: "admin",
      password: hashedPassword,
      role: "super_admin",
    }).returning();

    const ceoHashedPassword = await bcrypt.hash("ceo123", 10);
    const [ceoUser] = await db.insert(users).values({
      employeeId: ceoEmployee.id,
      username: "ceo",
      password: ceoHashedPassword,
      role: "owner",
    }).returning();

    console.log(`✅ Created ${2} users`);
    
    console.log("\n✨ Database seeded successfully!");
    console.log("\n📋 Default login credentials:");
    console.log("   Admin:");
    console.log("   Username: admin");
    console.log("   Password: admin123");
    console.log("\n   CEO:");
    console.log("   Username: ceo");
    console.log("   Password: ceo123\n");

  } catch (error) {
    console.error("❌ Seed error:", error);
    throw error;
  } finally {
    process.exit(0);
  }
}

seed();
