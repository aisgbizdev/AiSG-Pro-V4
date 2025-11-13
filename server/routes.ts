import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./db";
import bcrypt from "bcrypt";
import { loginSchema, registerSchema, insertEmployeeSchema, insertPtSchema, insertCeoUnitSchema, insertBranchSchema, insertPositionSchema, insertMonthlyPerformanceSchema, insertAuditSchema, insertChatMessageSchema } from "@shared/schema";
import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";

const PgSession = connectPgSimple(session);

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const gemini = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return done(null, false, { message: "Invalid username or password" });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return done(null, false, { message: "Invalid username or password" });
      }

      return done(null, user);
    } catch (error) {
      return done(error);
    }
  })
);

passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await storage.getUser(id);
    done(null, user);
  } catch (error) {
    done(error);
  }
});

function calculateAuditAnalysis(auditData: any, employee: any): any {
  const { 
    q1Margin, q1Na, q2Margin, q2Na, q3Margin, q3Na, q4Margin, q4Na,
    pilar1, pilar2, pilar3, pilar4, pilar5, pilar6, pilar7, pilar8, pilar9,
    pilar10, pilar11, pilar12, pilar13, pilar14, pilar15, pilar16, pilar17, pilar18,
    bcCount, sbcCount, bsmCount, sbmCount, emCount, semCount, vbmCount, brmCount, cboCount, ceoCount
  } = auditData;

  const safeParseFloat = (val: any): number => {
    const parsed = parseFloat(val);
    return isNaN(parsed) ? 0 : parsed;
  };

  const totalMargin = safeParseFloat(q1Margin) + safeParseFloat(q2Margin) + safeParseFloat(q3Margin) + safeParseFloat(q4Margin);
  const totalNa = safeParseFloat(q1Na) + safeParseFloat(q2Na) + safeParseFloat(q3Na) + safeParseFloat(q4Na);
  const avgMargin = totalMargin / 4;
  const avgNa = totalNa / 4;

  const pilarScores = [pilar1, pilar2, pilar3, pilar4, pilar5, pilar6, pilar7, pilar8, pilar9, pilar10, pilar11, pilar12, pilar13, pilar14, pilar15, pilar16, pilar17, pilar18];
  const avgPilarScore = pilarScores.reduce((sum, score) => sum + score, 0) / 18;

  let performanceZone = "Success Zone";
  if (avgMargin < 1000000 || avgNa < 500000) {
    performanceZone = "Critical Zone";
  } else if (avgMargin < 5000000 || avgNa < 2000000) {
    performanceZone = "Warning Zone";
  }

  let behavioralZone = "Success Zone";
  if (avgPilarScore < 2.5) {
    behavioralZone = "Critical Zone";
  } else if (avgPilarScore < 3.5) {
    behavioralZone = "Warning Zone";
  }

  let finalZone = "Success Zone";
  if (performanceZone === "Critical Zone" || behavioralZone === "Critical Zone") {
    finalZone = "Critical Zone";
  } else if (performanceZone === "Warning Zone" || behavioralZone === "Warning Zone") {
    finalZone = "Warning Zone";
  }

  const realityScore = (avgMargin / 10000000) * 50 + (avgNa / 5000000) * 30 + (avgPilarScore / 5) * 20;

  const totalTeam = bcCount + sbcCount + bsmCount + sbmCount + emCount + semCount + vbmCount + brmCount + cboCount + ceoCount;

  const employeeProfile = {
    name: employee.nama,
    position: employee.positionName,
    branch: employee.branchName,
    team_size: totalTeam,
    reality_score: realityScore.toFixed(2),
    performance_zone: performanceZone,
    behavioral_zone: behavioralZone,
    final_zone: finalZone,
  };

  const weakPilars = pilarScores
    .map((score, idx) => ({ pilar: idx + 1, score }))
    .filter(p => p.score <= 2)
    .map(p => `Pilar ${p.pilar} (Score: ${p.score})`);

  const strongPilars = pilarScores
    .map((score, idx) => ({ pilar: idx + 1, score }))
    .filter(p => p.score >= 4)
    .map(p => `Pilar ${p.pilar} (Score: ${p.score})`);

  const swotAnalysis = {
    strengths: strongPilars.length > 0 ? strongPilars : ["Konsisten dalam mencapai target dasar", "Menunjukkan dedikasi terhadap pekerjaan"],
    weaknesses: weakPilars.length > 0 ? weakPilars : ["Perlu peningkatan dalam beberapa area kompetensi"],
    opportunities: [
      "Pengembangan leadership skills",
      "Mentoring untuk tim yang lebih besar",
      "Ekspansi tanggung jawab strategis",
    ],
    threats: [
      "Kompetisi internal yang ketat",
      "Perubahan dinamika pasar",
      "Tekanan untuk meningkatkan performa tim",
    ],
  };

  let prodemRecommendation = "Maintain";
  if (realityScore >= 75 && finalZone === "Success Zone") {
    prodemRecommendation = "Promote - Kandidat kuat untuk promosi ke level berikutnya";
  } else if (finalZone === "Critical Zone") {
    prodemRecommendation = "Demote - Perlu perbaikan signifikan atau pindah ke posisi yang lebih sesuai";
  }

  const actionPlan3060 = [
    "Review weekly performance metrics dan identifikasi bottlenecks",
    "Satu-satu coaching session dengan supervisor untuk feedback",
    "Focus pada improvement 2-3 pilar dengan score terendah",
    "Delegasi tugas rutin untuk fokus pada high-impact activities",
  ];

  const actionPlan90 = [
    "Evaluasi progress dari action plan 30-60 hari",
    "Develop new skills melalui training atau certification",
    "Lead minimal satu project strategis untuk demonstrate leadership",
    "Build stronger relationship dengan stakeholders kunci",
  ];

  const ews = {
    performance_risk: avgMargin < 3000000 ? "HIGH - Margin di bawah target minimum" : "LOW",
    behavioral_risk: avgPilarScore < 3 ? "HIGH - Behavioral score memerlukan improvement" : "LOW",
    team_effectiveness: totalTeam < 5 ? "MODERATE - Tim masih kecil, perlu expansion" : "GOOD",
  };

  const magicSection = {
    key_insight: `Reality Score ${realityScore.toFixed(2)} menunjukkan bahwa ${employee.nama} berada di ${finalZone}. ${
      realityScore >= 70 
        ? "Performa sangat baik dan konsisten, siap untuk tanggung jawab lebih besar."
        : realityScore >= 50
        ? "Performa solid dengan room for improvement di beberapa area."
        : "Perlu fokus improvement untuk mencapai target yang lebih tinggi."
    }`,
    hidden_potential: totalTeam > 10 
      ? "Kemampuan leadership sudah teruji dengan tim yang besar. Potensi untuk level executive."
      : "Opportunity untuk develop leadership skills dengan expand team size.",
    critical_success_factor: avgPilarScore >= 4 
      ? "Behavioral excellence adalah kekuatan utama. Leverage ini untuk mentoring others."
      : "Priority adalah strengthen behavioral competencies untuk sustainable success.",
  };

  return {
    realityScore: realityScore.toFixed(2),
    performanceZone,
    behavioralZone,
    finalZone,
    employeeProfile,
    swotAnalysis,
    prodemRecommendation,
    actionPlan3060,
    actionPlan90,
    ews,
    magicSection,
  };
}

async function getAIChatResponse(messages: any[], auditContext: string): Promise<string> {
  const systemPrompt = `You are an AI Performance Coach for AiSG Enterprise. You help managers and employees understand audit results and provide actionable coaching.

Context about the current audit:
${auditContext}

Provide concise, actionable advice in Bahasa Indonesia. Focus on:
- Specific improvement areas based on the audit data
- Practical next steps
- Positive reinforcement of strengths
- Clear explanations of metrics and zones

Keep responses under 200 words.`;

  try {
    if (openai) {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map((m: any) => ({ role: m.role, content: m.content })),
        ],
        max_tokens: 300,
        temperature: 0.7,
      });
      return response.choices[0]?.message?.content || "Maaf, saya tidak bisa memberikan respons saat ini.";
    } else if (gemini) {
      try {
        const chatHistory = messages.map((m: any) => `${m.role === 'user' ? 'User' : 'AI'}: ${m.content}`).join('\n\n');
        const prompt = `${systemPrompt}\n\nChat History:\n${chatHistory}\n\nBerikan respons sebagai AI Coach:`;
        
        const result = await gemini.models.generateContent({
          model: 'gemini-2.0-flash-exp',
          contents: prompt,
        });
        return result.text || "Maaf, saya tidak bisa memberikan respons saat ini.";
      } catch (geminiError: any) {
        console.error("Gemini Error:", geminiError);
        return "Maaf, AI service Gemini sedang mengalami gangguan. Silakan coba lagi nanti.";
      }
    } else {
      return "AI chat service tidak tersedia. Silakan hubungi administrator untuk mengaktifkan OpenAI atau Gemini API.";
    }
  } catch (error: any) {
    console.error("AI Chat Error:", error);
    
    if (error.message?.includes('quota') || error.message?.includes('rate limit')) {
      return "Maaf, AI service sedang sibuk. Silakan coba lagi dalam beberapa menit atau hubungi administrator.";
    }
    
    return "Maaf, terjadi kesalahan dalam mengakses AI service. Silakan coba lagi atau hubungi administrator.";
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(
    session({
      store: new PgSession({
        pool,
        createTableIfMissing: true,
      }),
      secret: process.env.SESSION_SECRET || "aisg-enterprise-secret-key-change-in-production",
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        sameSite: "strict",
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  app.post("/api/auth/register", requireAuth, async (req, res, next) => {
    try {
      if ((req.user as any).role !== "super_admin") {
        return res.status(403).json({ message: "Only super_admin can create new users" });
      }

      const data = registerSchema.parse(req.body);
      const existingUser = await storage.getUserByUsername(data.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const hashedPassword = await bcrypt.hash(data.password, 10);
      const user = await storage.createUser({
        ...data,
        password: hashedPassword,
        role: data.role || "employee",
      });

      res.json({ id: user.id, username: user.username, role: user.role });
    } catch (error: any) {
      next(error);
    }
  });

  app.post("/api/auth/login", (req, res, next) => {
    try {
      loginSchema.parse(req.body);
    } catch (error) {
      return res.status(400).json({ message: "Invalid input" });
    }

    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) {
        return res.status(401).json({ message: info?.message || "Login failed" });
      }

      req.login(user, (err) => {
        if (err) return next(err);
        res.json({ id: user.id, username: user.username, role: user.role });
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout(() => {
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", requireAuth, (req: any, res) => {
    res.json({ id: req.user.id, username: req.user.username, role: req.user.role });
  });

  app.get("/api/dashboard/stats", requireAuth, async (req, res, next) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/dashboard/zone-distribution", requireAuth, async (req, res, next) => {
    try {
      const distribution = await storage.getZoneDistribution();
      res.json(distribution);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/dashboard/performance-trend", requireAuth, async (req, res, next) => {
    try {
      const trend = await storage.getPerformanceTrend();
      res.json(trend);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/pts", requireAuth, async (req, res, next) => {
    try {
      const pts = await storage.getAllPts();
      res.json(pts);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/pts", requireAuth, async (req, res, next) => {
    try {
      const data = insertPtSchema.parse(req.body);
      const pt = await storage.createPt(data);
      res.json(pt);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/ceo-units", requireAuth, async (req, res, next) => {
    try {
      const units = await storage.getAllCeoUnits();
      res.json(units);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/ceo-units", requireAuth, async (req, res, next) => {
    try {
      const data = insertCeoUnitSchema.parse(req.body);
      const unit = await storage.createCeoUnit(data);
      res.json(unit);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/branches", requireAuth, async (req, res, next) => {
    try {
      const branches = await storage.getAllBranches();
      res.json(branches);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/branches", requireAuth, async (req, res, next) => {
    try {
      const data = insertBranchSchema.parse(req.body);
      const branch = await storage.createBranch(data);
      res.json(branch);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/branches/:id", requireAuth, async (req, res, next) => {
    try {
      await storage.deleteBranch(req.params.id);
      res.json({ message: "Branch deleted successfully" });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/positions", requireAuth, async (req, res, next) => {
    try {
      const positions = await storage.getAllPositions();
      res.json(positions);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/positions", requireAuth, async (req, res, next) => {
    try {
      const data = insertPositionSchema.parse(req.body);
      const position = await storage.createPosition(data);
      res.json(position);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/employees", requireAuth, async (req, res, next) => {
    try {
      const employees = await storage.getAllEmployees();
      res.json(employees);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/employees", requireAuth, async (req, res, next) => {
    try {
      const data = insertEmployeeSchema.parse(req.body);
      const employee = await storage.createEmployee(data);
      res.json(employee);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/employees/:id", requireAuth, async (req, res, next) => {
    try {
      await storage.deleteEmployee(req.params.id);
      res.json({ message: "Employee deleted successfully" });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/performances", requireAuth, async (req, res, next) => {
    try {
      const performances = await storage.getAllPerformances();
      res.json(performances);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/performances", requireAuth, async (req, res, next) => {
    try {
      const data = insertMonthlyPerformanceSchema.parse(req.body);
      const performance = await storage.createPerformance(data);
      res.json(performance);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/audits", requireAuth, async (req, res, next) => {
    try {
      const audits = await storage.getAllAudits();
      res.json(audits);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/audits/:id", requireAuth, async (req: any, res, next) => {
    try {
      const audit = await storage.getAuditById(req.params.id);
      if (!audit) {
        return res.status(404).json({ message: "Audit not found" });
      }

      const employee = await storage.getEmployeeById(audit.employeeId);
      const userEmployee = req.user.employeeId ? await storage.getEmployeeById(req.user.employeeId) : null;
      
      if (req.user.role !== "super_admin" && req.user.role !== "owner") {
        if (!userEmployee || userEmployee.id !== audit.employeeId) {
          return res.status(403).json({ message: "Forbidden - can only view your own audits" });
        }
      }

      const enrichedAudit = { ...audit, employeeName: employee?.nama, positionName: employee?.positionName, branchName: employee?.branchName };
      
      res.json(enrichedAudit);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/audits", requireAuth, async (req, res, next) => {
    try {
      const data = insertAuditSchema.parse(req.body);
      const employee = await storage.getEmployeeById(data.employeeId);
      if (!employee) {
        return res.status(404).json({ message: "Employee not found" });
      }

      const analysis = calculateAuditAnalysis(data, employee);
      
      const audit = await storage.createAudit({
        ...data,
        ...analysis,
      });

      res.json(audit);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/chat/:auditId", requireAuth, async (req: any, res, next) => {
    try {
      const audit = await storage.getAuditById(req.params.auditId);
      if (!audit) {
        return res.status(404).json({ message: "Audit not found" });
      }

      const userEmployee = req.user.employeeId ? await storage.getEmployeeById(req.user.employeeId) : null;
      
      if (req.user.role !== "super_admin" && req.user.role !== "owner") {
        if (!userEmployee || userEmployee.id !== audit.employeeId) {
          return res.status(403).json({ message: "Forbidden - can only view chat for your own audits" });
        }
      }

      const messages = await storage.getChatMessagesByAuditId(req.params.auditId);
      res.json(messages);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/chat/:auditId", requireAuth, async (req: any, res, next) => {
    try {
      const audit = await storage.getAuditById(req.params.auditId);
      if (!audit) {
        return res.status(404).json({ message: "Audit not found" });
      }

      const userEmployee = req.user.employeeId ? await storage.getEmployeeById(req.user.employeeId) : null;
      
      if (req.user.role !== "super_admin" && req.user.role !== "owner") {
        if (!userEmployee || userEmployee.id !== audit.employeeId) {
          return res.status(403).json({ message: "Forbidden - can only chat for your own audits" });
        }
      }

      const data = insertChatMessageSchema.extend({ content: (s: any) => s.content }).parse({
        auditId: req.params.auditId,
        role: "user",
        content: req.body.content,
      });

      const userMessage = await storage.createChatMessage(data);

      const auditContext = `
Reality Score: ${audit.realityScore}
Performance Zone: ${audit.performanceZone}
Behavioral Zone: ${audit.behavioralZone}
Final Zone: ${audit.finalZone}
Average Pilar Score: ${[audit.pilar1, audit.pilar2, audit.pilar3, audit.pilar4, audit.pilar5, audit.pilar6, audit.pilar7, audit.pilar8, audit.pilar9, audit.pilar10, audit.pilar11, audit.pilar12, audit.pilar13, audit.pilar14, audit.pilar15, audit.pilar16, audit.pilar17, audit.pilar18].reduce((sum, score) => sum + score, 0) / 18}
      `.trim();

      const previousMessages = await storage.getChatMessagesByAuditId(req.params.auditId);
      const aiResponse = await getAIChatResponse(previousMessages, auditContext);

      const assistantMessage = await storage.createChatMessage({
        auditId: req.params.auditId,
        role: "assistant",
        content: aiResponse,
      });

      res.json(assistantMessage);
    } catch (error) {
      next(error);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
