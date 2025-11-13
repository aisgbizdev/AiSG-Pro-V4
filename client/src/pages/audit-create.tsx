import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAuditSchema, type InsertAudit } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassmorphismCard } from "@/components/glassmorphism-card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Alert, AlertDescription } from "@/components/ui/alert";

const PILAR_LABELS = [
  "Integritas & Etika",
  "Komitmen & Tanggung Jawab",
  "Inisiatif & Proaktif",
  "Kreativitas & Inovasi",
  "Kerjasama Tim",
  "Komunikasi Efektif",
  "Orientasi Hasil",
  "Kepemimpinan",
  "Pengembangan Diri",
  "Manajemen Waktu",
  "Problem Solving",
  "Adaptabilitas",
  "Customer Focus",
  "Strategic Thinking",
  "Decision Making",
  "Coaching & Mentoring",
  "Conflict Management",
  "Change Management",
];

export default function AuditCreatePage() {
  const [step, setStep] = useState(1);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: employees } = useQuery<any[]>({
    queryKey: ["/api/employees"],
  });

  const form = useForm<InsertAudit>({
    resolver: zodResolver(insertAuditSchema),
    defaultValues: {
      employeeId: "",
      q1Margin: "0",
      q1Na: "0",
      q2Margin: "0",
      q2Na: "0",
      q3Margin: "0",
      q3Na: "0",
      q4Margin: "0",
      q4Na: "0",
      bcCount: 0,
      sbcCount: 0,
      bsmCount: 0,
      sbmCount: 0,
      emCount: 0,
      semCount: 0,
      vbmCount: 0,
      brmCount: 0,
      cboCount: 0,
      ceoCount: 0,
      pilar1: 3,
      pilar2: 3,
      pilar3: 3,
      pilar4: 3,
      pilar5: 3,
      pilar6: 3,
      pilar7: 3,
      pilar8: 3,
      pilar9: 3,
      pilar10: 3,
      pilar11: 3,
      pilar12: 3,
      pilar13: 3,
      pilar14: 3,
      pilar15: 3,
      pilar16: 3,
      pilar17: 3,
      pilar18: 3,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertAudit) => {
      return await apiRequest("POST", "/api/audits", data);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/audits"] });
      toast({
        title: "Berhasil",
        description: "Audit berhasil dibuat! Silakan lihat hasilnya.",
      });
      setLocation(`/audits/${data.id}`);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Gagal",
        description: error.message || "Gagal membuat audit",
      });
    },
  });

  const nextStep = async () => {
    const fields = getStepFields(step);
    const isValid = await form.trigger(fields as any);
    if (isValid) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const getStepFields = (currentStep: number): string[] => {
    switch (currentStep) {
      case 1:
        return ["employeeId"];
      case 2:
        return ["q1Margin", "q1Na", "q2Margin", "q2Na", "q3Margin", "q3Na", "q4Margin", "q4Na"];
      case 3:
        return ["bcCount", "sbcCount", "bsmCount", "sbmCount", "emCount", "semCount", "vbmCount", "brmCount", "cboCount", "ceoCount"];
      case 4:
        return Array.from({ length: 18 }, (_, i) => `pilar${i + 1}`);
      default:
        return [];
    }
  };

  const onSubmit = (data: InsertAudit) => {
    createMutation.mutate(data);
  };

  const progress = (step / 5) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
          Buat Audit Baru
        </h1>
        <p className="text-muted-foreground mt-1">
          Ikuti 5 langkah untuk membuat audit performa dengan 18 Pilar framework
        </p>
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Step {step} of 5</span>
          <span className="text-sm text-muted-foreground">{progress.toFixed(0)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <GlassmorphismCard>
            {step === 1 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold mb-2">Informasi Karyawan</h2>
                  <p className="text-muted-foreground">Pilih karyawan yang akan diaudit</p>
                </div>

                <FormField
                  control={form.control}
                  name="employeeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pilih Karyawan</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-audit-employee" className="h-12">
                            <SelectValue placeholder="Pilih karyawan untuk diaudit" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {employees?.map((emp) => (
                            <SelectItem key={emp.id} value={emp.id}>
                              <div className="flex flex-col">
                                <span className="font-medium">{emp.nama}</span>
                                <span className="text-xs text-muted-foreground">
                                  {emp.positionName} - {emp.branchName}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Pilih karyawan yang akan dievaluasi dalam audit ini
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Alert className="bg-blue-500/10 border-blue-500/50">
                  <AlertCircle className="w-4 h-4 text-blue-400" />
                  <AlertDescription className="text-blue-200">
                    Pastikan data performa bulanan karyawan sudah diinput sebelum membuat audit
                  </AlertDescription>
                </Alert>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold mb-2">Data Performa Kuartalan</h2>
                  <p className="text-muted-foreground">Input data margin dan NA untuk setiap kuartal</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {["Q1", "Q2", "Q3", "Q4"].map((quarter, idx) => (
                    <div key={quarter} className="p-4 rounded-lg bg-background/30 border border-white/5">
                      <h3 className="font-semibold text-lg mb-4 text-emerald-400">{quarter}</h3>
                      <div className="space-y-4">
                        <FormField
                          control={form.control}
                          name={`q${idx + 1}Margin` as any}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Margin</FormLabel>
                              <FormControl>
                                <Input type="number" step="0.01" placeholder="0.00" {...field} data-testid={`input-q${idx + 1}-margin`} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`q${idx + 1}Na` as any}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>NA</FormLabel>
                              <FormControl>
                                <Input type="number" step="0.01" placeholder="0.00" {...field} data-testid={`input-q${idx + 1}-na`} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold mb-2">Struktur Tim</h2>
                  <p className="text-muted-foreground">Jumlah anggota tim per posisi/level</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { name: "bcCount", label: "BC" },
                    { name: "sbcCount", label: "SBC" },
                    { name: "bsmCount", label: "BsM" },
                    { name: "sbmCount", label: "SBM" },
                    { name: "emCount", label: "EM" },
                    { name: "semCount", label: "SEM" },
                    { name: "vbmCount", label: "VBM" },
                    { name: "brmCount", label: "BrM" },
                    { name: "cboCount", label: "CBO" },
                    { name: "ceoCount", label: "CEO" },
                  ].map((position) => (
                    <FormField
                      key={position.name}
                      control={form.control}
                      name={position.name as any}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{position.label}</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0" 
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              data-testid={`input-${position.name}`}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold mb-2">Penilaian 18 Pilar</h2>
                  <p className="text-muted-foreground">Berikan nilai 1-5 untuk setiap pilar kompetensi</p>
                </div>

                <div className="space-y-6">
                  {PILAR_LABELS.map((label, idx) => (
                    <FormField
                      key={idx}
                      control={form.control}
                      name={`pilar${idx + 1}` as any}
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center justify-between mb-2">
                            <FormLabel className="text-base">{idx + 1}. {label}</FormLabel>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">Nilai:</span>
                              <span className="text-xl font-bold text-emerald-400 w-8 text-center">
                                {field.value}
                              </span>
                            </div>
                          </div>
                          <FormControl>
                            <Slider
                              min={1}
                              max={5}
                              step={1}
                              value={[field.value]}
                              onValueChange={(vals) => field.onChange(vals[0])}
                              className="cursor-pointer"
                              data-testid={`slider-pilar-${idx + 1}`}
                            />
                          </FormControl>
                          <div className="flex justify-between text-xs text-muted-foreground mt-1">
                            <span>1 - Sangat Kurang</span>
                            <span>3 - Cukup</span>
                            <span>5 - Sangat Baik</span>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-emerald-400" />
                  <h2 className="text-2xl font-bold mb-2">Review & Submit</h2>
                  <p className="text-muted-foreground">Pastikan semua data sudah benar sebelum submit</p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-background/30 border border-white/5">
                    <h3 className="font-semibold text-lg mb-2">Karyawan</h3>
                    <p className="text-muted-foreground">
                      {employees?.find(e => e.id === form.getValues("employeeId"))?.nama || "-"}
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-background/30 border border-white/5">
                    <h3 className="font-semibold text-lg mb-2">Data Kuartalan</h3>
                    <div className="grid grid-cols-4 gap-4 mt-3">
                      {["Q1", "Q2", "Q3", "Q4"].map((q, i) => (
                        <div key={q}>
                          <p className="text-sm text-muted-foreground">{q}</p>
                          <p className="text-sm">
                            M: {form.getValues(`q${i+1}Margin` as any)} | NA: {form.getValues(`q${i+1}Na` as any)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-background/30 border border-white/5">
                    <h3 className="font-semibold text-lg mb-2">18 Pilar Assessment</h3>
                    <div className="grid grid-cols-3 gap-2 mt-3">
                      {Array.from({ length: 18 }, (_, i) => (
                        <div key={i} className="text-sm">
                          <span className="text-muted-foreground">P{i+1}:</span>{" "}
                          <span className="font-medium">{form.getValues(`pilar${i+1}` as any)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <Alert className="bg-emerald-500/10 border-emerald-500/50">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <AlertDescription className="text-emerald-200">
                    Sistem akan otomatis menghitung Reality Score, Zone Analysis, Employee Profile, SWOT, ProDem, Action Plan, EWS, dan Magic Section
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </GlassmorphismCard>

          <div className="flex items-center justify-between mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={step === 1 || createMutation.isPending}
              className="hover-elevate"
              data-testid="button-prev-step"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Kembali
            </Button>

            {step < 5 ? (
              <Button
                type="button"
                onClick={nextStep}
                className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white border-0"
                data-testid="button-next-step"
              >
                Lanjut
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white border-0"
                data-testid="button-submit-audit"
              >
                {createMutation.isPending ? "Membuat Audit..." : "Submit Audit"}
                <CheckCircle2 className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}
