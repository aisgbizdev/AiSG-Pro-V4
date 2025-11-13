import { useQuery } from "@tanstack/react-query";
import { Users, FileBarChart, TrendingUp, Building2 } from "lucide-react";
import { MetricCard } from "@/components/metric-card";
import { GlassmorphismCard } from "@/components/glassmorphism-card";
import { DashboardSkeleton } from "@/components/loading-skeleton";
import { ZoneBadge } from "@/components/zone-badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery<any>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: zoneDistribution } = useQuery<any>({
    queryKey: ["/api/dashboard/zone-distribution"],
  });

  const { data: performanceTrend } = useQuery<any>({
    queryKey: ["/api/dashboard/performance-trend"],
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const chartData = performanceTrend || [
    { month: "Q1", margin: 0, na: 0 },
    { month: "Q2", margin: 0, na: 0 },
    { month: "Q3", margin: 0, na: 0 },
    { month: "Q4", margin: 0, na: 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Ringkasan performa dan statistik perusahaan
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Karyawan"
          value={stats?.totalEmployees || 0}
          icon={Users}
          gradient="neutral"
          data-testid="metric-total-employees"
        />
        <MetricCard
          title="Total Audit"
          value={stats?.totalAudits || 0}
          icon={FileBarChart}
          gradient="neutral"
          data-testid="metric-total-audits"
        />
        <MetricCard
          title="Success Zone"
          value={stats?.successZoneCount || 0}
          icon={TrendingUp}
          gradient="success"
          description="Karyawan dengan performa baik"
          data-testid="metric-success-zone"
        />
        <MetricCard
          title="Total Branches"
          value={stats?.totalBranches || 0}
          icon={Building2}
          gradient="neutral"
          data-testid="metric-total-branches"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassmorphismCard title="Distribusi Zone" description="Breakdown performa karyawan berdasarkan zone">
          <div className="space-y-4 mt-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="font-medium">Success Zone</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold">{zoneDistribution?.success || 0}</span>
                <span className="text-sm text-muted-foreground">
                  {zoneDistribution?.total ? Math.round((zoneDistribution.success / zoneDistribution.total) * 100) : 0}%
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <span className="font-medium">Warning Zone</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold">{zoneDistribution?.warning || 0}</span>
                <span className="text-sm text-muted-foreground">
                  {zoneDistribution?.total ? Math.round((zoneDistribution.warning / zoneDistribution.total) * 100) : 0}%
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-red-500/10 border border-red-500/20">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="font-medium">Critical Zone</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold">{zoneDistribution?.critical || 0}</span>
                <span className="text-sm text-muted-foreground">
                  {zoneDistribution?.total ? Math.round((zoneDistribution.critical / zoneDistribution.total) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
        </GlassmorphismCard>

        <GlassmorphismCard title="Performance Trend" description="Trend performa karyawan per kuartal">
          <div className="h-80 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis 
                  dataKey="month" 
                  stroke="rgba(255,255,255,0.5)"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.5)"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    backdropFilter: 'blur(10px)',
                  }}
                />
                <Legend />
                <Bar dataKey="margin" fill="rgb(16 185 129)" name="Margin" radius={[4, 4, 0, 0]} />
                <Bar dataKey="na" fill="rgb(59 130 246)" name="NA" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassmorphismCard>
      </div>

      {stats?.recentAudits && stats.recentAudits.length > 0 && (
        <GlassmorphismCard title="Audit Terbaru" description="5 audit terakhir yang dibuat">
          <div className="space-y-3 mt-4">
            {stats.recentAudits.map((audit: any) => (
              <div key={audit.id} className="flex items-center justify-between p-4 rounded-lg bg-background/30 border border-white/5 hover-elevate">
                <div className="flex-1">
                  <p className="font-medium">{audit.employeeName}</p>
                  <p className="text-sm text-muted-foreground">{audit.position}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Reality Score</p>
                    <p className="text-lg font-bold">{audit.realityScore}</p>
                  </div>
                  <ZoneBadge zone={audit.finalZone} />
                </div>
              </div>
            ))}
          </div>
        </GlassmorphismCard>
      )}
    </div>
  );
}
