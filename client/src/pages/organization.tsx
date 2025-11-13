import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Building2, Building, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassmorphismCard } from "@/components/glassmorphism-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPtSchema, insertBranchSchema, insertPositionSchema, type InsertPt, type InsertBranch, type InsertPosition } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { TableSkeleton } from "@/components/loading-skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function OrganizationPage() {
  const [isPtDialogOpen, setIsPtDialogOpen] = useState(false);
  const [isBranchDialogOpen, setIsBranchDialogOpen] = useState(false);
  const [isPositionDialogOpen, setIsPositionDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: pts, isLoading: ptsLoading } = useQuery<any[]>({
    queryKey: ["/api/pts"],
  });

  const { data: branches, isLoading: branchesLoading } = useQuery<any[]>({
    queryKey: ["/api/branches"],
  });

  const { data: positions, isLoading: positionsLoading } = useQuery<any[]>({
    queryKey: ["/api/positions"],
  });

  const { data: ceoUnits } = useQuery<any[]>({
    queryKey: ["/api/ceo-units"],
  });

  const ptForm = useForm<InsertPt>({
    resolver: zodResolver(insertPtSchema),
    defaultValues: { name: "", code: "" },
  });

  const branchForm = useForm<InsertBranch>({
    resolver: zodResolver(insertBranchSchema),
    defaultValues: { name: "", code: "", ceoUnitId: "", city: "" },
  });

  const positionForm = useForm<InsertPosition>({
    resolver: zodResolver(insertPositionSchema),
    defaultValues: { name: "", code: "", level: 1 },
  });

  const createPtMutation = useMutation({
    mutationFn: async (data: InsertPt) => {
      return await apiRequest("POST", "/api/pts", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pts"] });
      toast({ title: "Berhasil", description: "PT berhasil ditambahkan" });
      setIsPtDialogOpen(false);
      ptForm.reset();
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Gagal", description: error.message });
    },
  });

  const createBranchMutation = useMutation({
    mutationFn: async (data: InsertBranch) => {
      return await apiRequest("POST", "/api/branches", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/branches"] });
      toast({ title: "Berhasil", description: "Cabang berhasil ditambahkan" });
      setIsBranchDialogOpen(false);
      branchForm.reset();
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Gagal", description: error.message });
    },
  });

  const createPositionMutation = useMutation({
    mutationFn: async (data: InsertPosition) => {
      return await apiRequest("POST", "/api/positions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/positions"] });
      toast({ title: "Berhasil", description: "Posisi berhasil ditambahkan" });
      setIsPositionDialogOpen(false);
      positionForm.reset();
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Gagal", description: error.message });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
          Struktur Organisasi
        </h1>
        <p className="text-muted-foreground mt-1">
          Kelola PT, cabang, dan posisi dalam organisasi
        </p>
      </div>

      <Tabs defaultValue="pts" className="space-y-6">
        <TabsList className="backdrop-blur-sm bg-background/50">
          <TabsTrigger value="pts">PT & CEO Units</TabsTrigger>
          <TabsTrigger value="branches">Cabang</TabsTrigger>
          <TabsTrigger value="positions">Posisi</TabsTrigger>
        </TabsList>

        <TabsContent value="pts" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isPtDialogOpen} onOpenChange={setIsPtDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white border-0" data-testid="button-add-pt">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah PT
                </Button>
              </DialogTrigger>
              <DialogContent className="backdrop-blur-xl bg-card/95 border-white/10">
                <DialogHeader>
                  <DialogTitle>Tambah PT Baru</DialogTitle>
                  <DialogDescription>Masukkan informasi PT perusahaan</DialogDescription>
                </DialogHeader>
                <Form {...ptForm}>
                  <form onSubmit={ptForm.handleSubmit((data) => createPtMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={ptForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nama PT</FormLabel>
                          <FormControl>
                            <Input placeholder="PT Contoh Indonesia" {...field} data-testid="input-pt-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={ptForm.control}
                      name="code"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kode PT</FormLabel>
                          <FormControl>
                            <Input placeholder="PTC" {...field} data-testid="input-pt-code" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex gap-3 pt-4">
                      <Button type="submit" disabled={createPtMutation.isPending} className="flex-1" data-testid="button-submit-pt">
                        {createPtMutation.isPending ? "Menyimpan..." : "Simpan"}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setIsPtDialogOpen(false)} className="flex-1">
                        Batal
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <GlassmorphismCard>
            {ptsLoading ? (
              <TableSkeleton rows={5} />
            ) : (
              <div className="space-y-3">
                {pts?.map((pt) => (
                  <div key={pt.id} className="p-4 rounded-lg bg-background/30 border border-white/5 hover-elevate">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/20 border border-blue-500/30">
                        <Building2 className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{pt.name}</h3>
                        <p className="text-sm text-muted-foreground">Kode: {pt.code}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassmorphismCard>
        </TabsContent>

        <TabsContent value="branches" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isBranchDialogOpen} onOpenChange={setIsBranchDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white border-0" data-testid="button-add-branch">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Cabang
                </Button>
              </DialogTrigger>
              <DialogContent className="backdrop-blur-xl bg-card/95 border-white/10">
                <DialogHeader>
                  <DialogTitle>Tambah Cabang Baru</DialogTitle>
                  <DialogDescription>Masukkan informasi cabang perusahaan</DialogDescription>
                </DialogHeader>
                <Form {...branchForm}>
                  <form onSubmit={branchForm.handleSubmit((data) => createBranchMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={branchForm.control}
                      name="ceoUnitId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>CEO Unit</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-ceo-unit">
                                <SelectValue placeholder="Pilih CEO Unit" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {ceoUnits?.map((unit) => (
                                <SelectItem key={unit.id} value={unit.id}>
                                  {unit.name} ({unit.ptName})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={branchForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nama Cabang</FormLabel>
                          <FormControl>
                            <Input placeholder="Cabang Jakarta Pusat" {...field} data-testid="input-branch-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={branchForm.control}
                      name="code"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kode Cabang</FormLabel>
                          <FormControl>
                            <Input placeholder="JKT-C" {...field} data-testid="input-branch-code" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={branchForm.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kota</FormLabel>
                          <FormControl>
                            <Input placeholder="Jakarta" {...field} value={field.value || ""} data-testid="input-branch-city" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex gap-3 pt-4">
                      <Button type="submit" disabled={createBranchMutation.isPending} className="flex-1" data-testid="button-submit-branch">
                        {createBranchMutation.isPending ? "Menyimpan..." : "Simpan"}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setIsBranchDialogOpen(false)} className="flex-1">
                        Batal
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <GlassmorphismCard>
            {branchesLoading ? (
              <TableSkeleton rows={5} />
            ) : (
              <div className="space-y-3">
                {branches?.map((branch) => (
                  <div key={branch.id} className="p-4 rounded-lg bg-background/30 border border-white/5 hover-elevate">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-lg bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 border border-emerald-500/30">
                        <Building className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{branch.name}</h3>
                        <p className="text-sm text-muted-foreground">Kode: {branch.code} • Kota: {branch.city || "-"}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassmorphismCard>
        </TabsContent>

        <TabsContent value="positions" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isPositionDialogOpen} onOpenChange={setIsPositionDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white border-0" data-testid="button-add-position">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Posisi
                </Button>
              </DialogTrigger>
              <DialogContent className="backdrop-blur-xl bg-card/95 border-white/10">
                <DialogHeader>
                  <DialogTitle>Tambah Posisi Baru</DialogTitle>
                  <DialogDescription>Masukkan informasi posisi dan level hierarki</DialogDescription>
                </DialogHeader>
                <Form {...positionForm}>
                  <form onSubmit={positionForm.handleSubmit((data) => createPositionMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={positionForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nama Posisi</FormLabel>
                          <FormControl>
                            <Input placeholder="Business Consultant" {...field} data-testid="input-position-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={positionForm.control}
                      name="code"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kode Posisi</FormLabel>
                          <FormControl>
                            <Input placeholder="BC" {...field} data-testid="input-position-code" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={positionForm.control}
                      name="level"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Level (1-11)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1" 
                              max="11" 
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                              data-testid="input-position-level" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex gap-3 pt-4">
                      <Button type="submit" disabled={createPositionMutation.isPending} className="flex-1" data-testid="button-submit-position">
                        {createPositionMutation.isPending ? "Menyimpan..." : "Simpan"}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setIsPositionDialogOpen(false)} className="flex-1">
                        Batal
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <GlassmorphismCard>
            {positionsLoading ? (
              <TableSkeleton rows={5} />
            ) : (
              <div className="space-y-3">
                {positions?.sort((a, b) => a.level - b.level).map((position) => (
                  <div key={position.id} className="p-4 rounded-lg bg-background/30 border border-white/5 hover-elevate">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-600/20 border border-purple-500/30">
                          <MapPin className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{position.name}</h3>
                          <p className="text-sm text-muted-foreground">Kode: {position.code}</p>
                        </div>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/30">
                        <span className="text-sm font-medium text-blue-400">Level {position.level}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassmorphismCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
