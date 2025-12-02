import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cs } from "date-fns/locale";
import {
  Activity,
  Briefcase,
  CircleDollarSign,
  LayoutDashboard,
  Users,
} from "lucide-react";

interface ProjectSummary {
  id: string;
  title: string;
  status: string;
  total_amount: number;
  created_at: string;
  customers?: {
    name: string;
    company?: string;
  };
}

interface CustomerSummary {
  id: string;
  name: string;
  company?: string;
  email?: string;
  created_at: string;
}

interface DashboardStats {
  projectCount: number;
  customerCount: number;
  openProjects: number;
  totalRevenue: number;
}

const statusLabels: Record<string, string> = {
  nova: "Nová",
  v_reseni: "V řešení",
  ceka_na_zakaznika: "Čeká na zákazníka",
  hotovo: "Hotovo",
  zruseno: "Zrušeno",
};

export default function Dashboard() {
  const [recentProjects, setRecentProjects] = useState<ProjectSummary[]>([]);
  const [recentCustomers, setRecentCustomers] = useState<CustomerSummary[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    projectCount: 0,
    customerCount: 0,
    openProjects: 0,
    totalRevenue: 0,
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const projectRequest = supabase
        .from("projects")
        .select("id, title, status, total_amount, created_at, customers(name, company)", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(5);

      const customerRequest = supabase
        .from("customers")
        .select("id, name, company, email, created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(5);

      const revenueRequest = supabase.from("projects").select("total_amount, status");
      const openProjectsRequest = supabase
        .from("projects")
        .select("id", { count: "exact", head: true })
        .in("status", ["nova", "v_reseni", "ceka_na_zakaznika"]);

      const [
        projectResponse,
        customerResponse,
        revenueResponse,
        openProjectsResponse,
      ] = await Promise.all([
        projectRequest,
        customerRequest,
        revenueRequest,
        openProjectsRequest,
      ]);

      if (projectResponse.error) throw projectResponse.error;
      if (customerResponse.error) throw customerResponse.error;
      if (revenueResponse.error) throw revenueResponse.error;
      if (openProjectsResponse.error) throw openProjectsResponse.error;

      const totalRevenue =
        revenueResponse.data?.reduce((sum, project) => {
          const value = typeof project.total_amount === "number" ? project.total_amount : parseFloat(project.total_amount);
          return sum + (Number.isFinite(value) ? value : 0);
        }, 0) || 0;

      setRecentProjects(projectResponse.data || []);
      setRecentCustomers(customerResponse.data || []);
      setStats({
        projectCount: projectResponse.count || 0,
        customerCount: customerResponse.count || 0,
        openProjects: openProjectsResponse.count || 0,
        totalRevenue,
      });
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      toast({
        title: "Chyba",
        description: "Nepodařilo se načíst data pro dashboard",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LayoutDashboard className="h-4 w-4" />
          <span>Přehled</span>
        </div>
        <h1 className="text-xl md:text-2xl font-semibold text-foreground">Vítejte zpět</h1>
        <p className="text-sm text-muted-foreground">
          Rychlý přehled o projektech, zákaznících a tržbách. Podrobnosti najdete v jednotlivých sekcích.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Briefcase className="h-5 w-5 text-primary" />}
          label="Projekty celkem"
          value={stats.projectCount.toLocaleString("cs-CZ")}
        />
        <StatCard
          icon={<Users className="h-5 w-5 text-primary" />}
          label="Zákazníci"
          value={stats.customerCount.toLocaleString("cs-CZ")}
        />
        <StatCard
          icon={<Activity className="h-5 w-5 text-primary" />}
          label="Aktivní projekty"
          value={stats.openProjects.toLocaleString("cs-CZ")}
        />
        <StatCard
          icon={<CircleDollarSign className="h-5 w-5 text-primary" />}
          label="Odhadovaná fakturace"
          value={`${stats.totalRevenue.toLocaleString("cs-CZ")} Kč`}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Nedávné projekty</h2>
              <p className="text-sm text-muted-foreground">Nejnovější zakázky s vazbou na zákazníky.</p>
            </div>
            <Button asChild variant="outline" size="sm" className="h-9 md:h-8 text-sm md:text-xs">
              <Link to="/projects">Zobrazit vše</Link>
            </Button>
          </div>
          <div className="space-y-3">
            {recentProjects.map((project) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="flex items-start justify-between rounded-lg border border-border/60 p-4 md:p-3 hover:border-primary transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">{project.title}</span>
                    <span className="text-[11px] rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                      {statusLabels[project.status] || project.status}
                    </span>
                  </div>
                  {project.customers && (
                    <p className="text-xs text-muted-foreground">
                      {project.customers.name}
                      {project.customers.company ? ` • ${project.customers.company}` : ""}
                    </p>
                  )}
                  <p className="text-[11px] text-muted-foreground">
                    Vytvořeno {format(new Date(project.created_at), "d. M. yyyy", { locale: cs })}
                  </p>
                </div>
                <div className="text-sm font-semibold text-primary whitespace-nowrap">
                  {project.total_amount.toLocaleString("cs-CZ")} Kč
                </div>
              </Link>
            ))}

            {recentProjects.length === 0 && (
              <p className="text-sm text-muted-foreground">Zatím žádné projekty.</p>
            )}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Noví zákazníci</h2>
              <p className="text-sm text-muted-foreground">Poslední přidané kontakty.</p>
            </div>
            <Button asChild variant="outline" size="sm" className="h-9 md:h-8 text-sm md:text-xs">
              <Link to="/customers">Zobrazit vše</Link>
            </Button>
          </div>
          <div className="space-y-3">
            {recentCustomers.map((customer) => (
              <Link
                key={customer.id}
                to={`/customers/${customer.id}`}
                className="flex flex-col rounded-lg border border-border/60 p-4 md:p-3 hover:border-primary transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{customer.name}</p>
                    {customer.company && (
                      <p className="text-xs text-muted-foreground">{customer.company}</p>
                    )}
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {format(new Date(customer.created_at), "d. M. yyyy", { locale: cs })}
                  </span>
                </div>
                {customer.email && (
                  <p className="text-xs text-muted-foreground mt-1">{customer.email}</p>
                )}
              </Link>
            ))}

            {recentCustomers.length === 0 && (
              <p className="text-sm text-muted-foreground">Zatím žádní zákazníci.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function StatCard({ icon, label, value }: StatCardProps) {
  return (
    <Card className="p-5 md:p-4 flex items-center gap-3">
      <div className="h-12 w-12 md:h-10 md:w-10 rounded-full bg-primary/10 flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-semibold text-foreground">{value}</p>
      </div>
    </Card>
  );
}
