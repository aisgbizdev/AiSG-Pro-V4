import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download, MessageSquare, TrendingUp, Users, AlertTriangle, Target, Lightbulb, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassmorphismCard } from "@/components/glassmorphism-card";
import { ZoneBadge } from "@/components/zone-badge";
import { DashboardSkeleton } from "@/components/loading-skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AIChatPanel } from "@/components/ai-chat-panel";
import { useState } from "react";
import { Link } from "wouter";

export default function AuditDetailPage() {
  const { id } = useParams();
  const [isChatOpen, setIsChatOpen] = useState(false);

  const { data: audit, isLoading } = useQuery<any>({
    queryKey: ["/api/audits", id],
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (!audit) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold mb-2">Audit tidak ditemukan</h2>
        <p className="text-muted-foreground">Audit dengan ID tersebut tidak ada atau telah dihapus</p>
      </div>
    );
  }

  const pilarScores = Array.from({ length: 18 }, (_, i) => ({
    number: i + 1,
    score: audit[`pilar${i + 1}`],
  }));

  const avgPilarScore = pilarScores.reduce((acc, p) => acc + p.score, 0) / 18;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/audits">
            <Button variant="ghost" size="icon" className="hover-elevate" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              Audit Detail
            </h1>
            <p className="text-muted-foreground mt-1">{audit.employeeName} - {audit.positionName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="hover-elevate" data-testid="button-download-pdf">
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
          <Button 
            className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white border-0"
            onClick={() => setIsChatOpen(true)}
            data-testid="button-open-chat"
          >
            <MessageSquare className="w-4 h-4 mr-2" />
            AI Coach
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassmorphismCard gradient="success">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2">Reality Score</p>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-blue-500 bg-clip-text text-transparent">
              {audit.realityScore ? parseFloat(audit.realityScore).toFixed(2) : '-'}
            </h2>
          </div>
        </GlassmorphismCard>

        <GlassmorphismCard gradient={audit.finalZone?.toLowerCase().includes('critical') ? 'critical' : audit.finalZone?.toLowerCase().includes('warning') ? 'warning' : 'success'}>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2">Final Zone</p>
            <div className="flex justify-center">
              <ZoneBadge zone={audit.finalZone || 'Unknown'} />
            </div>
          </div>
        </GlassmorphismCard>

        <GlassmorphismCard>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2">Avg Pilar Score</p>
            <h2 className="text-4xl font-bold">{avgPilarScore.toFixed(2)}</h2>
            <p className="text-xs text-muted-foreground mt-1">dari 5.0</p>
          </div>
        </GlassmorphismCard>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="backdrop-blur-sm bg-background/50 flex-wrap h-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="behavioral">18 Pilar</TabsTrigger>
          <TabsTrigger value="swot">SWOT</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {audit.employeeProfile && (
            <GlassmorphismCard title="Employee Profile" description="Profil dan informasi karyawan">
              <div className="prose prose-invert max-w-none">
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(audit.employeeProfile).map(([key, value]: any) => (
                    <div key={key} className="p-3 rounded-lg bg-background/20 border border-white/5">
                      <p className="text-sm text-muted-foreground capitalize">{key.replace(/_/g, ' ')}</p>
                      <p className="font-medium mt-1">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </GlassmorphismCard>
          )}

          <GlassmorphismCard title="Zone Analysis" description="Analisis zona performa dan behavioral">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-background/20 border border-white/5">
                <p className="text-sm text-muted-foreground mb-2">Performance Zone</p>
                <ZoneBadge zone={audit.performanceZone || 'Unknown'} />
              </div>
              <div className="p-4 rounded-lg bg-background/20 border border-white/5">
                <p className="text-sm text-muted-foreground mb-2">Behavioral Zone</p>
                <ZoneBadge zone={audit.behavioralZone || 'Unknown'} />
              </div>
              <div className="p-4 rounded-lg bg-background/20 border border-white/5">
                <p className="text-sm text-muted-foreground mb-2">Final Zone</p>
                <ZoneBadge zone={audit.finalZone || 'Unknown'} />
              </div>
            </div>
          </GlassmorphismCard>

          {audit.ews && (
            <GlassmorphismCard title="Early Warning System (EWS)" description="Sistem peringatan dini" gradient="warning">
              <div className="flex items-start gap-4 p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-1" />
                <div>
                  {typeof audit.ews === 'string' ? (
                    <p className="text-amber-100">{audit.ews}</p>
                  ) : (
                    <ul className="space-y-2">
                      {Object.entries(audit.ews).map(([key, value]: any) => (
                        <li key={key} className="text-amber-100">
                          <strong className="capitalize">{key.replace(/_/g, ' ')}: </strong>
                          {value}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </GlassmorphismCard>
          )}
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <GlassmorphismCard title="Quarterly Performance" description="Data performa per kuartal">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {["Q1", "Q2", "Q3", "Q4"].map((q, i) => (
                <div key={q} className="p-4 rounded-lg bg-background/20 border border-white/5">
                  <h3 className="font-semibold text-lg mb-3 text-emerald-400">{q}</h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Margin</p>
                      <p className="text-lg font-bold">
                        {parseFloat(audit[`q${i+1}Margin`]).toLocaleString('id-ID', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">NA</p>
                      <p className="text-lg font-bold text-blue-400">
                        {parseFloat(audit[`q${i+1}Na`]).toLocaleString('id-ID', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassmorphismCard>

          <GlassmorphismCard title="Team Structure" description="Struktur tim dan jumlah posisi">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                { label: "BC", value: audit.bcCount },
                { label: "SBC", value: audit.sbcCount },
                { label: "BsM", value: audit.bsmCount },
                { label: "SBM", value: audit.sbmCount },
                { label: "EM", value: audit.emCount },
                { label: "SEM", value: audit.semCount },
                { label: "VBM", value: audit.vbmCount },
                { label: "BrM", value: audit.brmCount },
                { label: "CBO", value: audit.cboCount },
                { label: "CEO", value: audit.ceoCount },
              ].map((pos) => (
                <div key={pos.label} className="p-3 rounded-lg bg-background/20 border border-white/5 text-center">
                  <Badge variant="outline" className="mb-2">{pos.label}</Badge>
                  <p className="text-2xl font-bold">{pos.value}</p>
                </div>
              ))}
            </div>
          </GlassmorphismCard>
        </TabsContent>

        <TabsContent value="behavioral" className="space-y-6">
          <GlassmorphismCard title="18 Pilar Assessment" description="Penilaian berdasarkan 18 pilar kompetensi">
            <div className="space-y-4">
              {pilarScores.map((pilar) => (
                <div key={pilar.number} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Pilar {pilar.number}</span>
                    <Badge variant={pilar.score >= 4 ? "default" : pilar.score >= 3 ? "secondary" : "destructive"}>
                      {pilar.score}/5
                    </Badge>
                  </div>
                  <Progress value={(pilar.score / 5) * 100} className="h-2" />
                </div>
              ))}
            </div>
          </GlassmorphismCard>
        </TabsContent>

        <TabsContent value="swot" className="space-y-6">
          {audit.swotAnalysis && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <GlassmorphismCard title="Strengths" gradient="success">
                <ul className="space-y-2">
                  {Array.isArray(audit.swotAnalysis.strengths) ? (
                    audit.swotAnalysis.strengths.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Zap className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))
                  ) : (
                    <li>{audit.swotAnalysis.strengths}</li>
                  )}
                </ul>
              </GlassmorphismCard>

              <GlassmorphismCard title="Weaknesses" gradient="critical">
                <ul className="space-y-2">
                  {Array.isArray(audit.swotAnalysis.weaknesses) ? (
                    audit.swotAnalysis.weaknesses.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))
                  ) : (
                    <li>{audit.swotAnalysis.weaknesses}</li>
                  )}
                </ul>
              </GlassmorphismCard>

              <GlassmorphismCard title="Opportunities">
                <ul className="space-y-2">
                  {Array.isArray(audit.swotAnalysis.opportunities) ? (
                    audit.swotAnalysis.opportunities.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Target className="w-4 h-4 text-blue-400 flex-shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))
                  ) : (
                    <li>{audit.swotAnalysis.opportunities}</li>
                  )}
                </ul>
              </GlassmorphismCard>

              <GlassmorphismCard title="Threats" gradient="warning">
                <ul className="space-y-2">
                  {Array.isArray(audit.swotAnalysis.threats) ? (
                    audit.swotAnalysis.threats.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))
                  ) : (
                    <li>{audit.swotAnalysis.threats}</li>
                  )}
                </ul>
              </GlassmorphismCard>
            </div>
          )}
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          {audit.prodemRecommendation && (
            <GlassmorphismCard title="ProDem Recommendation" description="Rekomendasi promote atau demote">
              <div className="p-4 rounded-lg bg-background/20 border border-white/5">
                {typeof audit.prodemRecommendation === 'string' ? (
                  <p>{audit.prodemRecommendation}</p>
                ) : (
                  <div className="space-y-2">
                    {Object.entries(audit.prodemRecommendation).map(([key, value]: any) => (
                      <div key={key}>
                        <p className="text-sm text-muted-foreground capitalize">{key.replace(/_/g, ' ')}</p>
                        <p className="font-medium">{value}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </GlassmorphismCard>
          )}

          {audit.actionPlan3060 && (
            <GlassmorphismCard title="Action Plan 30-60 Days" description="Rencana aksi jangka pendek">
              <ul className="space-y-3">
                {Array.isArray(audit.actionPlan3060) ? (
                  audit.actionPlan3060.map((item: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-background/20 border border-white/5">
                      <Lightbulb className="w-5 h-5 text-amber-400 flex-shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))
                ) : (
                  <li>{audit.actionPlan3060}</li>
                )}
              </ul>
            </GlassmorphismCard>
          )}

          {audit.actionPlan90 && (
            <GlassmorphismCard title="Action Plan 90 Days" description="Rencana aksi jangka menengah">
              <ul className="space-y-3">
                {Array.isArray(audit.actionPlan90) ? (
                  audit.actionPlan90.map((item: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-background/20 border border-white/5">
                      <Target className="w-5 h-5 text-blue-400 flex-shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))
                ) : (
                  <li>{audit.actionPlan90}</li>
                )}
              </ul>
            </GlassmorphismCard>
          )}

          {audit.magicSection && (
            <GlassmorphismCard title="Magic Section" description="Insight dan analisis mendalam" gradient="success">
              <div className="prose prose-invert max-w-none">
                {typeof audit.magicSection === 'string' ? (
                  <p>{audit.magicSection}</p>
                ) : (
                  <div className="space-y-3">
                    {Object.entries(audit.magicSection).map(([key, value]: any) => (
                      <div key={key} className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                        <h4 className="font-semibold capitalize mb-2 text-emerald-400">{key.replace(/_/g, ' ')}</h4>
                        <p className="text-emerald-100">{value}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </GlassmorphismCard>
          )}
        </TabsContent>
      </Tabs>

      {isChatOpen && <AIChatPanel auditId={id!} onClose={() => setIsChatOpen(false)} />}
    </div>
  );
}
