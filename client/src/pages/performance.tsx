import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, TrendingUp, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassmorphismCard } from "@/components/glassmorphism-card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMonthlyPerformanceSchema, type InsertMonthlyPerformance } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { TableSkeleton } from "@/components/loading-skeleton";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";

export default function PerformancePage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const currentYear = new Date().getFullYear();

  const { data: performances, isLoading } = useQuery<any[]>({
    queryKey: ["/api/performances"],
  });

  const { data: employees } = useQuery<any[]>({
    queryKey: ["/api/employees"],
  });

  const form = useForm<InsertMonthlyPerformance>({
    resolver: zodResolver(insertMonthlyPerformanceSchema),
    defaultValues: {
      employeeId: "",
      year: currentYear,
      month: new Date().getMonth() + 1,
      margin: "0",
      na: "0",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertMonthlyPerformance) => {
      return await apiRequest("POST", "/api/performances", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/performances"] });
      toast({
        title: "Berhasil",
        description: "Data performa berhasil ditambahkan",
      });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Gagal",
        description: error.message || "Gagal menambahkan data performa",
      });
    },
  });

  const onSubmit = (data: InsertMonthlyPerformance) => {
    createMutation.mutate(data);
  };

  const getMonthName = (month: number) => {
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    return months[month - 1];
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Performa Bulanan</h1>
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
            Performa Bulanan
          </h1>
          <p className="text-muted-foreground mt-1">
            Input dan kelola data performa karyawan per bulan
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white border-0" data-testid="button-add-performance">
              <Plus className="w-4 h-4 mr-2" />
              Input Performa
            </Button>
          </DialogTrigger>
          <DialogContent className="backdrop-blur-xl bg-card/95 border-white/10 max-w-lg">
            <DialogHeader>
              <DialogTitle>Input Performa Bulanan</DialogTitle>
              <DialogDescription>
                Masukkan data margin dan NA karyawan untuk bulan tertentu
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="employeeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Karyawan</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-employee">
                            <SelectValue placeholder="Pilih karyawan" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {employees?.map((emp) => (
                            <SelectItem key={emp.id} value={emp.id}>
                              {emp.nama} - {emp.positionName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="year"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tahun</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={(e) => field.onChange(parseInt(e.target.value))}
                            data-testid="input-year"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="month"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bulan</FormLabel>
                        <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value.toString()}>
                          <FormControl>
                            <SelectTrigger data-testid="select-month">
                              <SelectValue placeholder="Pilih bulan" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                              <SelectItem key={month} value={month.toString()}>
                                {getMonthName(month)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="margin"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Margin</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01"
                            placeholder="0.00" 
                            {...field} 
                            data-testid="input-margin"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="na"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>NA</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01"
                            placeholder="0.00" 
                            {...field} 
                            data-testid="input-na"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit" disabled={createMutation.isPending} className="flex-1" data-testid="button-submit-performance">
                    {createMutation.isPending ? "Menyimpan..." : "Simpan"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                    Batal
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <GlassmorphismCard>
        {!performances || performances.length === 0 ? (
          <EmptyState
            icon={TrendingUp}
            title="Belum ada data performa"
            description="Mulai dengan menginput data performa bulanan karyawan"
            action={{
              label: "Input Performa",
              onClick: () => setIsDialogOpen(true),
            }}
          />
        ) : (
          <div className="space-y-3">
            {performances.map((perf) => (
              <div
                key={perf.id}
                className="flex items-center justify-between p-4 rounded-lg bg-background/30 border border-white/5 hover-elevate transition-all duration-200"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-gradient-to-br from-emerald-500/20 to-blue-600/20 border border-white/10">
                    <Calendar className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{perf.employeeName}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {perf.positionName}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {getMonthName(perf.month)} {perf.year}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Margin</p>
                    <p className="text-lg font-bold text-emerald-400">
                      {parseFloat(perf.margin).toLocaleString('id-ID', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">NA</p>
                    <p className="text-lg font-bold text-blue-400">
                      {parseFloat(perf.na).toLocaleString('id-ID', { minimumFractionDigits: 2 })}
                    </p>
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
