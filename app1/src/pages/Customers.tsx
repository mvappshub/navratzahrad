import { useEffect, useMemo, useState } from "react";
import { AddCustomerDialog } from "@/components/AddCustomerDialog";
import { CustomerCard } from "@/components/CustomerCard";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useRole } from "@/hooks/useRole";

export default function Customers() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { role } = useRole();
  const canCreate = role === "admin" || role === "manager";

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      console.error("Error fetching customers:", error);
      toast({
        title: "Chyba",
        description: "Nepodařilo se načíst zákazníky",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const query = searchTerm.toLowerCase();
      const name = customer.name?.toLowerCase() || "";
      const company = customer.company?.toLowerCase() || "";
      const email = customer.email?.toLowerCase() || "";
      return (
        name.includes(query) ||
        company.includes(query) ||
        email.includes(query)
      );
    });
  }, [customers, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold text-foreground">Zákazníci</h1>
          <p className="text-sm text-muted-foreground">
            Kompletní databáze zákazníků s kontaktními údaji a možností rychlého přidání nového záznamu.
          </p>
        </div>
        {canCreate && <AddCustomerDialog onCustomerAdded={fetchCustomers} />}
      </div>

      <Input
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Hledat podle jména, společnosti nebo e-mailu"
        className="h-11 md:h-10 text-base md:text-sm"
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredCustomers.map((customer) => (
          <CustomerCard key={customer.id} customer={customer} />
        ))}
      </div>

      {!loading && filteredCustomers.length === 0 && (
        <div className="rounded-lg border border-dashed border-border p-8 md:p-6 text-center text-muted-foreground">
          Žádní zákazníci neodpovídají zadanému dotazu.
        </div>
      )}

      {loading && (
        <div className="text-sm text-muted-foreground">Načítání zákazníků...</div>
      )}
    </div>
  );
}
