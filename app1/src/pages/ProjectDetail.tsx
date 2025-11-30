import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ServiceFormDialog } from "@/components/ServiceFormDialog";
import { QuoteFormDialog } from "@/components/QuoteFormDialog";
import { MobileUploader } from "@/components/MobileUploader";
import { PhotoGallery } from "@/components/PhotoGallery";
import { ArrowLeft, Plus, FileText, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Camera } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cs } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { ProjectServiceTable } from "@/components/ProjectServiceTable";
import { ProjectServiceCards } from "@/components/ProjectServiceCards";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [project, setProject] = useState<any>(null);
  const [projectServices, setProjectServices] = useState<any[]>([]);
  const [availableServices, setAvailableServices] = useState<any[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [serviceDialogOpen, setServiceDialogOpen] = useState(false);
  const [quoteDialogOpen, setQuoteDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [servicePickerOpen, setServicePickerOpen] = useState(false);
  const [serviceSearch, setServiceSearch] = useState("");
  const [servicesLoading, setServicesLoading] = useState(false);

  const filteredAvailableServices = useMemo(() => {
    const query = serviceSearch.toLowerCase();
    return availableServices.filter((service) => service.name?.toLowerCase().includes(query));
  }, [availableServices, serviceSearch]);

  useEffect(() => {
    if (id) {
      fetchProject();
      fetchProjectServices();
      fetchAvailableServices();
      fetchQuotes();
    }
  }, [id]);

  const fetchProject = async () => {
    try {
      const { data, error } = await supabase
        .from("projects")
        .select("*, customers(name, company, email, phone, address)")
        .eq("id", id)
        .single();

      if (error) throw error;
      setProject(data);
    } catch (error) {
      console.error("Error fetching project:", error);
      toast({
        title: "Chyba",
        description: "Nepodařilo se načíst údaje projektu",
        variant: "destructive",
      });
    }
  };

  const fetchProjectServices = async () => {
    try {
      const { data, error } = await supabase
        .from("project_services")
        .select("*, services(name, unit)")
        .eq("project_id", id);

      if (error) throw error;
      setProjectServices(data || []);
    } catch (error) {
      console.error("Error fetching services:", error);
    }
  };

  const filteredProjectServices = selectedDate
    ? projectServices.filter((service) => {
        const serviceDate = new Date(service.created_at);
        return (
          serviceDate.getMonth() === selectedDate.getMonth() &&
          serviceDate.getFullYear() === selectedDate.getFullYear()
        );
      })
    : projectServices;

  const fetchAvailableServices = async () => {
    try {
      setServicesLoading(true);
      const { data, error } = await supabase.from("services").select("*").order("name");
      if (error) throw error;
      setAvailableServices(data || []);
    } catch (error) {
      console.error("Error fetching available services:", error);
    } finally {
      setServicesLoading(false);
    }
  };

  const fetchQuotes = async () => {
    try {
      const { data, error } = await supabase
        .from("quotes")
        .select("*")
        .eq("project_id", id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setQuotes(data || []);
    } catch (error) {
      console.error("Error fetching quotes:", error);
    }
  };

  const handleQuantityChange = async (serviceId: string, newQuantity: number) => {
    try {
      const service = projectServices.find((s) => s.id === serviceId);
      if (!service) return;
      const unitPrice = typeof service.unit_price === "number" ? service.unit_price : parseFloat(service.unit_price);
      const newTotal = newQuantity * unitPrice;

      setProjectServices((prev) =>
        prev.map((s) =>
          s.id === serviceId ? { ...s, quantity: newQuantity, total_price: newTotal } : s
        )
      );

      const { error } = await supabase
        .from("project_services")
        .update({
          quantity: newQuantity,
          total_price: newTotal,
        })
        .eq("id", serviceId);

      if (error) throw error;
      await recalculateProjectTotal();
    } catch (error) {
      console.error("Error updating quantity:", error);
    }
  };

  const handleAddService = async (serviceId: string) => {
    try {
      const service = availableServices.find((s) => s.id === serviceId);
      if (!service) return;
      const { error } = await supabase.from("project_services").insert({
        project_id: id,
        service_id: serviceId,
        quantity: 1,
        unit_price: service.unit_price,
        total_price: service.unit_price,
      });
      if (error) throw error;
      await fetchProjectServices();
      await recalculateProjectTotal();
      setServicePickerOpen(false);
    } catch (error) {
      console.error("Error adding service:", error);
    }
  };

  const handleRemoveService = async (serviceId: string) => {
    try {
      const { error } = await supabase.from("project_services").delete().eq("id", serviceId);
      if (error) throw error;
      await fetchProjectServices();
      await recalculateProjectTotal();
    } catch (error) {
      console.error("Error removing service:", error);
    }
  };

  const handleNewService = () => {
    setServiceDialogOpen(true);
  };

  const recalculateProjectTotal = async () => {
    try {
      const { data, error } = await supabase
        .from("project_services")
        .select("total_price")
        .eq("project_id", id);
      if (error) throw error;
      const total =
        data?.reduce(
          (sum, service) =>
            sum + (typeof service.total_price === "number" ? service.total_price : parseFloat(service.total_price)),
          0
        ) || 0;
      await supabase
        .from("projects")
        .update({
          total_amount: total,
        })
        .eq("id", id);
      await fetchProject();
    } catch (error) {
      console.error("Error recalculating total:", error);
    }
  };

  if (!project) {
    return (
      <div className="flex items-center justify-center py-10">
        <p className="text-muted-foreground">Načítání...</p>
      </div>
    );
  }

  const subtotal = filteredProjectServices.reduce((sum, service) => {
    const price = typeof service.total_price === "number" ? service.total_price : parseFloat(service.total_price);
    return sum + price;
  }, 0);
  const dph = subtotal * 0.21;
  const totalWithDph = subtotal + dph;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <Button
            variant="ghost"
            onClick={() => navigate("/projects")}
            size="sm"
            className="h-11 md:h-8 px-4 md:px-3"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Zpět na projekty
          </Button>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-mono text-muted-foreground">{project.project_number}</span>
              <h1 className="text-2xl font-semibold text-foreground">{project.title}</h1>
            </div>
            {project.customers && (
              <p className="text-sm text-muted-foreground">
                {project.customers.name}
                {project.customers.company ? ` • ${project.customers.company}` : ""}
              </p>
            )}
            {quotes.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <FileText className="h-4 w-4" />
                <span>{quotes.length} uložených nabídek</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedDate && (
            <div className="flex items-center gap-1 rounded-md border border-border px-2 py-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  const newDate = new Date(selectedDate);
                  newDate.setMonth(newDate.getMonth() - 1);
                  setSelectedDate(newDate);
                }}
                className="h-11 w-11 md:h-8 md:w-8 p-0 hover:bg-muted"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-2 px-2 py-1 rounded text-xs text-muted-foreground">
                <CalendarIcon className="h-4 w-4" />
                <span>
                  {format(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1), "d. M. yyyy", { locale: cs })}
                  {" - "}
                  {format(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0), "d. M. yyyy", { locale: cs })}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  const newDate = new Date(selectedDate);
                  newDate.setMonth(newDate.getMonth() + 1);
                  setSelectedDate(newDate);
                }}
                className="h-11 w-11 md:h-8 md:w-8 p-0 hover:bg-muted"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className={cn("h-11 md:h-9 text-base md:text-sm px-4 md:px-3", !selectedDate && "text-muted-foreground")}>                
                <CalendarIcon className="h-4 w-4 mr-2" />
                {selectedDate
                  ? format(selectedDate, "LLLL yyyy", {
                      locale: cs,
                    })
                  : "Všechny"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>

          <Button onClick={() => setQuoteDialogOpen(true)} size="sm" className="h-11 md:h-9 px-4 md:px-3 text-base md:text-sm">
            <FileText className="h-4 w-4 mr-2" />
            Vytvořit nabídku
          </Button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 md:hidden">
            <Button
              variant="outline"
              onClick={handleNewService}
              className="h-11 w-full text-base"
            >
              Přidat novou
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                if (!availableServices.length) {
                  fetchAvailableServices();
                }
                setServicePickerOpen(true);
              }}
              className="h-11 w-full text-base"
            >
              Přidat existující
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="bg-primary text-primary-foreground px-3 py-2">
                <h3 className="font-semibold text-xs">Realizátor:</h3>
              </div>
              <div className="p-3 text-xs space-y-0.5 bg-card">
                <p className="font-medium">Vaše firma s.r.o.</p>
                <p>IČO: 12345678</p>
                <p>info@vasefirma.cz</p>
                <p>+420 123 456 789</p>
              </div>
            </div>

            <div className="rounded-lg border border-border overflow-hidden">
              <div className="bg-primary text-primary-foreground px-3 py-2">
                <h3 className="font-semibold text-xs">Investor:</h3>
              </div>
              <div className="p-3 text-xs space-y-0.5 bg-card">
                <p className="font-medium">{project.customers.name}</p>
                {project.customers.company && <p>{project.customers.company}</p>}
                {project.customers.email && <p>{project.customers.email}</p>}
                {project.customers.phone && <p>{project.customers.phone}</p>}
                {project.customers.address && <p>{project.customers.address}</p>}
              </div>
            </div>
          </div>

          <ProjectServiceTable
            services={filteredProjectServices}
            onQuantityChange={handleQuantityChange}
            onRemoveService={handleRemoveService}
            subtotal={subtotal}
            dph={dph}
            totalWithDph={totalWithDph}
          />

          <ProjectServiceCards
            services={filteredProjectServices}
            onQuantityChange={handleQuantityChange}
            onRemoveService={handleRemoveService}
            subtotal={subtotal}
            dph={dph}
            totalWithDph={totalWithDph}
          />
        </div>

        <div className="hidden md:flex rounded-lg border border-border bg-card flex-col overflow-hidden">
          <div className="bg-primary text-primary-foreground px-2 py-1 border-b border-border flex justify-between items-center">
            <h3 className="font-semibold text-xs">Služby</h3>
            <Button variant="ghost" size="sm" onClick={handleNewService} className="h-5 px-1 hover:bg-primary/80 text-primary-foreground">
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <ScrollArea className="max-h-[640px]">
            <div className="p-1">
              {availableServices.map((service) => (
                <div
                  key={service.id}
                  className="flex items-start justify-between gap-1 px-2 py-1 hover:bg-muted/50 cursor-pointer border-b border-border/30 last:border-0"
                  onClick={() => handleAddService(service.id)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[10px] leading-tight">{service.name}</p>
                    <p className="text-[9px] text-muted-foreground leading-tight">
                      {service.unit_price.toLocaleString("cs-CZ")} Kč/{service.unit}
                    </p>
                  </div>
                  <Plus className="h-3 w-3 flex-shrink-0 text-primary mt-0.5" />
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Camera className="h-5 w-5" />
          Fotodokumentace
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-6 md:p-4">
            <h3 className="text-sm font-medium mb-3">Nahrát fotku</h3>
            <MobileUploader projectId={id || ''} />
          </Card>

          <Card className="p-6 md:p-4">
            <h3 className="text-sm font-medium mb-3">Galerie</h3>
            <PhotoGallery projectId={id || ''} />
          </Card>
        </div>
      </div>

      <ServiceFormDialog open={serviceDialogOpen} onOpenChange={setServiceDialogOpen} service={undefined} onSuccess={fetchAvailableServices} />

      <QuoteFormDialog
        open={quoteDialogOpen}
        onOpenChange={setQuoteDialogOpen}
        projectId={id || ""}
        totalAmount={totalWithDph}
        onSuccess={fetchQuotes}
      />

      <Sheet open={servicePickerOpen} onOpenChange={setServicePickerOpen}>
        <SheetContent side="bottom" className="md:hidden h-[80vh] overflow-hidden">
          <SheetHeader>
            <SheetTitle>Vybrat službu</SheetTitle>
          </SheetHeader>
          <div className="mt-4 space-y-3">
            {availableServices.length > 10 && (
              <Input
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
                placeholder="Hledat službu..."
                className="h-11 text-base"
              />
            )}

            {servicesLoading ? (
              <div className="text-sm text-muted-foreground">Načítám služby...</div>
            ) : filteredAvailableServices.length === 0 ? (
              <Card className="p-4 text-sm text-muted-foreground space-y-2">
                <p>Žádné služby k dispozici.</p>
                <Button
                  variant="outline"
                  className="h-11 text-base w-full"
                  onClick={() => {
                    setServicePickerOpen(false);
                    handleNewService();
                  }}
                >
                  Vytvořit novou službu
                </Button>
              </Card>
            ) : (
              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-2">
                  {filteredAvailableServices.map((service: any) => (
                    <Card
                      key={service.id}
                      className="p-4 flex items-center justify-between h-20 min-h-touch cursor-pointer hover:bg-muted"
                      onClick={() => handleAddService(service.id)}
                      aria-label={`Přidat službu ${service.name}`}
                    >
                      <div>
                        <p className="font-semibold text-sm">{service.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {service.unit_price.toLocaleString("cs-CZ")} Kč/{service.unit}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-11 w-11">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default ProjectDetail;
