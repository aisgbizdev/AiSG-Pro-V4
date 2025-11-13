import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Plus, FileBarChart, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassmorphismCard } from "@/components/glassmorphism-card";
import { ZoneBadge } from "@/components/zone-badge";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/loading-skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function AuditsListPage() {
  const [, setLocation] = useLocation();

  const { data: audits, isLoading } = useQuery<any[]>({
    queryKey: ["/api/audits"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Audit</h1>
        <GlassmorphismCard>
          <TableSkeleton rows={8} />
        </GlassmorphismCard>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
            Audit Karyawan
          </h1>
          <p className="text-muted-foreground mt-1">
            Daftar audit performa dengan 18 Pilar framework
          </p>
        </div>
        <Button 
          className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white border-0"
          onClick={() => setLocation("/audits/create")}
          data-testid="button-create-audit"
        >
          <Plus className="w-4 h-4 mr-2" />
          Buat Audit Baru
        </Button>
      </div>

      <GlassmorphismCard>
        {!audits || audits.length === 0 ? (
          <EmptyState
            icon={FileBarChart}
            title="Belum ada audit"
            description="Mulai dengan membuat audit pertama menggunakan 18 Pilar framework"
            action={{
              label: "Buat Audit Baru",
              onClick: () => setLocation("/audits/create"),
            }}
          />
        ) : (
          <div className="space-y-3">
            {audits.map((audit) => (
              <div
                key={audit.id}
                className="group relative p-6 rounded-lg bg-background/30 border border-white/5 hover-elevate transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-bold">{audit.employeeName}</h3>
                      <Badge variant="outline">{audit.positionName}</Badge>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Reality Score</p>
                        <p className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-blue-500 bg-clip-text text-transparent">
                          {audit.realityScore ? parseFloat(audit.realityScore).toFixed(2) : '-'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Final Zone</p>
                        <ZoneBadge zone={audit.finalZone || 'Unknown'} />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Cabang</p>
                        <p className="font-medium">{audit.branchName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Tanggal</p>
                        <p className="font-medium">
                          {format(new Date(audit.createdAt), 'dd MMM yyyy')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>Performance Zone: <span className="text-foreground font-medium">{audit.performanceZone || '-'}</span></span>
                      <span className="text-white/20">•</span>
                      <span>Behavioral Zone: <span className="text-foreground font-medium">{audit.behavioralZone || '-'}</span></span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setLocation(`/audits/${audit.id}`)}
                      className="hover-elevate"
                      data-testid={`button-view-audit-${audit.id}`}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Lihat Detail
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassmorphismCard>
    </div>
  );
}
