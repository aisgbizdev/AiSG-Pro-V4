import { useState, useEffect } from "react";
import { Switch, Route, Redirect, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import DashboardPage from "@/pages/dashboard";
import EmployeesPage from "@/pages/employees";
import OrganizationPage from "@/pages/organization";
import PerformancePage from "@/pages/performance";
import AuditsListPage from "@/pages/audits-list";
import AuditCreatePage from "@/pages/audit-create";
import AuditDetailPage from "@/pages/audit-detail";
import { useQuery } from "@tanstack/react-query";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { data: user, isLoading } = useQuery<any>({
    queryKey: ["/api/auth/me"],
    retry: false,
  });

  const [location, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  return <Component />;
}

function AuthenticatedLayout() {
  const { data: user } = useQuery<any>({
    queryKey: ["/api/auth/me"],
    retry: false,
  });

  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    try {
      const { clearAuthToken } = await import("@/lib/queryClient");
      await fetch("http://localhost:8000/api/auth/logout", { 
        method: "POST",
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      clearAuthToken();
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      setLocation("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <AppSidebar user={user} onLogout={handleLogout} />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between p-4 border-b border-white/10 backdrop-blur-sm bg-background/50">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          </header>
          <main className="flex-1 overflow-auto p-6">
            <Switch>
              <Route path="/dashboard" component={() => <ProtectedRoute component={DashboardPage} />} />
              <Route path="/employees" component={() => <ProtectedRoute component={EmployeesPage} />} />
              <Route path="/organization" component={() => <ProtectedRoute component={OrganizationPage} />} />
              <Route path="/performance" component={() => <ProtectedRoute component={PerformancePage} />} />
              <Route path="/audits" component={() => <ProtectedRoute component={AuditsListPage} />} />
              <Route path="/audits/create" component={() => <ProtectedRoute component={AuditCreatePage} />} />
              <Route path="/audits/:id" component={() => <ProtectedRoute component={AuditDetailPage} />} />
              <Route path="/" component={() => <Redirect to="/dashboard" />} />
              <Route component={NotFound} />
            </Switch>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Switch>
          <Route path="/login" component={LoginPage} />
          <Route component={AuthenticatedLayout} />
        </Switch>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
