import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileSpreadsheet, Loader2, AlertCircle, CheckCircle2, Download } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const uploadSchema = z.object({
  branchId: z.string().min(1, "Branch harus dipilih"),
  period: z.string().regex(/^\d{4}-\d{2}$/, "Format period harus YYYY-MM"),
  file: z.any().refine((files) => files?.length > 0, "File Excel harus diupload"),
});

type UploadInput = z.infer<typeof uploadSchema>;

export default function UploadPage() {
  const { toast } = useToast();
  const [uploadResult, setUploadResult] = useState<any>(null);

  const { data: user } = useQuery({
    queryKey: ["/api/auth/me"],
  });

  const { data: branches } = useQuery<any[]>({
    queryKey: ["/api/branches"],
  });

  const form = useForm<UploadInput>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      branchId: user?.branchId || "",
      period: new Date().toISOString().slice(0, 7),
      file: undefined,
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: UploadInput) => {
      const formData = new FormData();
      formData.append("branchId", data.branchId);
      formData.append("period", data.period);
      formData.append("file", data.file[0]);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Upload failed");
      }

      return response.json();
    },
    onSuccess: (data) => {
      setUploadResult(data);
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/performances"] });
      
      if (data.status === "success") {
        toast({
          title: "Upload Berhasil",
          description: `${data.successRows} karyawan berhasil diimport`,
        });
      } else if (data.status === "partial") {
        toast({
          variant: "destructive",
          title: "Upload Sebagian Berhasil",
          description: `${data.successRows} berhasil, ${data.errorRows} gagal`,
        });
      }
      
      form.reset();
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Upload Gagal",
        description: error.message,
      });
    },
  });

  const onSubmit = (data: UploadInput) => {
    setUploadResult(null);
    uploadMutation.mutate(data);
  };

  const downloadTemplate = () => {
    const headers = ["employee_code", "nama", "posisi", "atasan_code", "email", "tgl_lahir", "margin", "na"];
    const csvContent = headers.join(",") + "\n" + 
      "BC001,John Doe,BC,BrM001,john@example.com,1990-01-15,1500000,5\n" +
      "BC002,Jane Smith,BC,BrM001,jane@example.com,1992-03-20,1200000,3";
    
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template_employee_upload.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const isBrM = user?.role === "brm";
  const availableBranches = isBrM 
    ? branches?.filter((b: any) => b.id === user?.branchId) 
    : branches;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Upload Data Karyawan</h1>
          <p className="text-muted-foreground mt-2">
            Import data karyawan dan performa bulanan melalui Excel
          </p>
        </div>
        <Button 
          variant="outline" 
          onClick={downloadTemplate}
          data-testid="button-download-template"
        >
          <Download className="w-4 h-4 mr-2" />
          Download Template
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload File Excel</CardTitle>
          <CardDescription>
            Format: employee_code, nama, posisi, atasan_code, email, tgl_lahir, margin, na
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="branchId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Branch</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={isBrM || uploadMutation.isPending}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-branch">
                          <SelectValue placeholder="Pilih branch" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableBranches?.map((branch: any) => (
                          <SelectItem key={branch.id} value={branch.id}>
                            {branch.name} ({branch.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="period"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Period (YYYY-MM)</FormLabel>
                    <FormControl>
                      <Input
                        type="month"
                        {...field}
                        disabled={uploadMutation.isPending}
                        data-testid="input-period"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="file"
                render={({ field: { onChange, value, ...field } }) => (
                  <FormItem>
                    <FormLabel>File Excel</FormLabel>
                    <FormControl>
                      <Input
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={(e) => onChange(e.target.files)}
                        disabled={uploadMutation.isPending}
                        data-testid="input-file"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={uploadMutation.isPending}
                data-testid="button-upload"
              >
                {uploadMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {uploadResult && (
        <Alert variant={uploadResult.status === "success" ? "default" : "destructive"}>
          {uploadResult.status === "success" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertTitle>
            {uploadResult.status === "success" ? "Upload Berhasil" : "Upload Dengan Errors"}
          </AlertTitle>
          <AlertDescription>
            <div className="mt-2 space-y-2">
              <div>Total Rows: {uploadResult.totalRows}</div>
              <div>Success: {uploadResult.successRows}</div>
              <div>Errors: {uploadResult.errorRows}</div>
              
              {uploadResult.errors && uploadResult.errors.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Error Details:</h4>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Row</TableHead>
                        <TableHead>Error</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {uploadResult.errors.slice(0, 10).map((err: any, idx: number) => (
                        <TableRow key={idx}>
                          <TableCell>{err.row}</TableCell>
                          <TableCell className="text-xs">{err.error}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {uploadResult.errors.length > 10 && (
                    <p className="text-sm mt-2">... and {uploadResult.errors.length - 10} more errors</p>
                  )}
                </div>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            Panduan Upload
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Format Excel/CSV:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li><strong>employee_code</strong>: Kode unik karyawan (wajib)</li>
              <li><strong>nama</strong>: Nama lengkap karyawan (wajib)</li>
              <li><strong>posisi</strong>: BC, SBC, BsM, SBM, EM, SEM, VBM, SVBM, BrM, CBO, CEO (wajib)</li>
              <li><strong>atasan_code</strong>: Employee code atasan langsung (opsional)</li>
              <li><strong>email</strong>: Email karyawan (opsional)</li>
              <li><strong>tgl_lahir</strong>: Tanggal lahir format YYYY-MM-DD (wajib untuk auto-generate password)</li>
              <li><strong>margin</strong>: Nilai margin bulanan (wajib, numeric)</li>
              <li><strong>na</strong>: Nilai NA bulanan (wajib, integer)</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-2">Catatan Penting:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li>Password otomatis diset = tanggal lahir format YYYYMMDD</li>
              <li>User harus ganti password saat login pertama kali</li>
              <li>Atasan harus ada dalam file Excel yang sama</li>
              <li>Tidak boleh ada circular reference dalam hierarchy</li>
              <li>File maksimal 10MB</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
