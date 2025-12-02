import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/components/ProjectCard";
import { EditCustomerDialog } from "@/components/EditCustomerDialog";
import { DeleteCustomerDialog } from "@/components/DeleteCustomerDialog";
import { ArrowLeft, Building2, Mail, Phone, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const CustomerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [customer, setCustomer] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    if (id) {
      fetchCustomer();
      fetchCustomerProjects();
    }
  }, [id]);

  const fetchCustomer = async () => {
    try {
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setCustomer(data);
    } catch (error) {
      console.error("Error fetching customer:", error);
      toast({
        title: "Chyba",
        description: "Nepodařilo se načíst údaje zákazníka",
        variant: "destructive",
      });
    }
  };

  const fetchCustomerProjects = async () => {
    try {
      const { data, error } = await supabase
        .from("projects")
        .select("*, customers(name, company)")
        .eq("customer_id", id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error("Error fetching projects:", error);
      toast({
        title: "Chyba",
        description: "Nepodařilo se načíst projekty",
        variant: "destructive",
      });
    }
  };

  if (!customer) {
    return (
      <div className="flex items-center justify-center py-10">
        <p className="text-muted-foreground">Načítání...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={() => navigate("/customers")}
            size="sm"
            className="h-8 px-3"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Zpět na zákazníky
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">{customer.name}</h1>
            {customer.company && (
              <p className="text-sm text-muted-foreground">{customer.company}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <EditCustomerDialog customer={customer} onCustomerUpdated={fetchCustomer} />
          <DeleteCustomerDialog
            customerId={id || ""}
            customerName={customer.name}
            onCustomerDeleted={() => navigate("/customers")}
          />
        </div>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Kontaktní údaje</h2>
        <div className="space-y-3">
          {customer.email && (
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <span>{customer.email}</span>
            </div>
          )}
          {customer.phone && (
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-muted-foreground" />
              <span>{customer.phone}</span>
            </div>
          )}
          {customer.company && (
            <div className="flex items-center gap-3">
              <Building2 className="h-5 w-5 text-muted-foreground" />
              <span>{customer.company}</span>
            </div>
          )}
          {customer.address && (
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              <span>{customer.address}</span>
            </div>
          )}
        </div>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">Projekty</h2>
        {projects.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center text-muted-foreground">
            Tento zákazník zatím nemá žádné projekty
          </Card>
        )}
      </div>
    </div>
  );
};

export default CustomerDetail;
