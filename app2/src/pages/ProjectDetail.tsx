import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  Plus,
  Download,
  Calendar,
  Image,
  Clock,
  FileText,
  Trash2,
} from 'lucide-react';
import { 
  mockProjects, 
  mockProjectPriceItems, 
  mockScheduleItems, 
  mockPhotos, 
  mockWorkLogs, 
  mockEmployees,
  mockPriceCatalog,
  mockCompany 
} from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { cs } from 'date-fns/locale';
import { ProjectPriceItem } from '@/types';

export default function ProjectDetail() {
  const { id } = useParams();
  const project = mockProjects.find(p => p.id === id);
  const [priceItems, setPriceItems] = useState<ProjectPriceItem[]>(
    mockProjectPriceItems.filter(item => item.project_id === id)
  );
  const scheduleItems = mockScheduleItems.filter(item => item.project_id === id);
  const photos = mockPhotos.filter(photo => photo.project_id === id);
  const workLogs = mockWorkLogs.filter(log => log.project_id === id);

  if (!project) {
    return (
      <MainLayout title="Zakázka nenalezena">
        <div className="flex flex-col items-center justify-center py-12">
          <p className="text-muted-foreground mb-4">Zakázka nebyla nalezena</p>
          <Link to="/projects">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Zpět na zakázky
            </Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  const updateItemQuantity = (itemId: string, field: 'quantity', value: number) => {
    setPriceItems(items => items.map(item => {
      if (item.id === itemId) {
        const newQuantity = value;
        const lineTotal = newQuantity * item.unit_price;
        return {
          ...item,
          quantity: newQuantity,
          line_total_no_vat: lineTotal,
          line_total_vat: lineTotal * (1 + item.vat_rate / 100),
        };
      }
      return item;
    }));
  };

  const addItemFromCatalog = (catalogItemId: string) => {
    const catalogItem = mockPriceCatalog.find(c => c.id === catalogItemId);
    if (!catalogItem) return;

    // Check if already exists
    const exists = priceItems.some(item => item.catalog_item_id === catalogItemId);
    if (exists) return;

    const newItem: ProjectPriceItem = {
      id: `new-${Date.now()}`,
      project_id: id!,
      catalog_item_id: catalogItemId,
      name: catalogItem.name,
      unit: catalogItem.unit,
      quantity: 0,
      unit_price: catalogItem.unit_price,
      vat_rate: catalogItem.vat_rate,
      discount_percent: 0,
      order_index: priceItems.length + 1,
      line_total_no_vat: 0,
      line_total_vat: 0,
    };
    setPriceItems([...priceItems, newItem]);
  };

  const removeItem = (itemId: string) => {
    setPriceItems(items => items.filter(item => item.id !== itemId));
  };

  const totalNoVat = priceItems.reduce((sum, item) => sum + item.line_total_no_vat, 0);
  const totalVat = priceItems.reduce((sum, item) => sum + item.line_total_vat, 0);
  const totalHours = workLogs.reduce((sum, log) => sum + log.hours, 0);

  return (
    <MainLayout title="" subtitle="">
      <div className="space-y-4 -mt-2">
        {/* Compact Header */}
        <div className="flex items-center gap-3">
          <Link to="/projects">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">Listopad 2025</p>
            <h1 className="text-lg font-semibold text-primary">{project.name}</h1>
            <p className="text-sm text-muted-foreground">
              {project.site_address?.street}, {project.site_address?.zip} {project.site_address?.city}
            </p>
          </div>
          <Button size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="price" className="space-y-3">
          <TabsList className="h-9">
            <TabsTrigger value="price" className="text-sm gap-1.5 px-3">
              <FileText className="h-3.5 w-3.5" />
              Soupis prací
            </TabsTrigger>
            <TabsTrigger value="schedule" className="text-sm gap-1.5 px-3">
              <Calendar className="h-3.5 w-3.5" />
              Plán
            </TabsTrigger>
            <TabsTrigger value="gallery" className="text-sm gap-1.5 px-3">
              <Image className="h-3.5 w-3.5" />
              Galerie ({photos.length})
            </TabsTrigger>
            <TabsTrigger value="hours" className="text-sm gap-1.5 px-3">
              <Clock className="h-3.5 w-3.5" />
              Hodiny ({totalHours}h)
            </TabsTrigger>
          </TabsList>

          {/* Price Items Tab - Main Focus */}
          <TabsContent value="price" className="mt-0">
            <div className="flex gap-4">
              {/* Main Table Area */}
              <div className="flex-1 space-y-3">
                {/* Realizátor / Investor Header */}
                <div className="grid grid-cols-2 gap-0 text-sm border border-border rounded-lg overflow-hidden">
                  <div className="bg-primary p-2">
                    <span className="font-semibold text-primary-foreground">Realizátor:</span>
                  </div>
                  <div className="bg-primary p-2">
                    <span className="font-semibold text-primary-foreground">Investor:</span>
                  </div>
                  <div className="p-2 border-r border-border bg-card">
                    <p className="font-medium">{mockCompany.name}</p>
                    <p className="text-muted-foreground">{mockCompany.street}</p>
                    <p className="text-muted-foreground">{mockCompany.zip} {mockCompany.city}</p>
                    <p className="text-muted-foreground">IČO: {mockCompany.ico} DIČ: {mockCompany.dic}</p>
                  </div>
                  <div className="p-2 bg-card">
                    <p className="font-medium">{project.customer?.name}</p>
                    {project.customer?.ico && (
                      <p className="text-muted-foreground">IČO: {project.customer.ico}</p>
                    )}
                    {project.customer?.dic && (
                      <p className="text-muted-foreground">DIČ: {project.customer.dic}</p>
                    )}
                  </div>
                </div>

                {/* Price Table */}
                <div className="border border-border rounded-lg overflow-hidden">
                  {/* Table Header */}
                  <div className="grid grid-cols-[1fr,80px,80px,80px,80px,100px,40px] bg-primary text-primary-foreground text-sm font-medium">
                    <div className="p-2 border-r border-primary-foreground/20">Standardní servis - údržba</div>
                    <div className="p-2 border-r border-primary-foreground/20 text-center">Jednotka</div>
                    <div className="p-2 border-r border-primary-foreground/20 text-center">Cena</div>
                    <div className="p-2 border-r border-primary-foreground/20 text-center">Množství</div>
                    <div className="p-2 border-r border-primary-foreground/20 text-center">Výměra</div>
                    <div className="p-2 text-center">Cena celkem</div>
                    <div className="p-2"></div>
                  </div>

                  {/* Table Body */}
                  <div className="divide-y divide-border bg-card">
                    {priceItems.map((item) => (
                      <div 
                        key={item.id} 
                        className="grid grid-cols-[1fr,80px,80px,80px,80px,100px,40px] text-sm items-center hover:bg-muted/50"
                      >
                        <div className="p-2 border-r border-border">{item.name}</div>
                        <div className="p-2 border-r border-border text-center text-muted-foreground">{item.unit}</div>
                        <div className="p-2 border-r border-border text-center">{item.unit_price}</div>
                        <div className="p-1 border-r border-border">
                          <Input
                            type="number"
                            min="0"
                            value={item.quantity || ''}
                            onChange={(e) => updateItemQuantity(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                            className="h-7 text-center text-sm px-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="0"
                          />
                        </div>
                        <div className="p-2 border-r border-border text-center text-muted-foreground">
                          {item.quantity > 0 ? item.quantity : 0}
                        </div>
                        <div className="p-2 text-center font-medium">
                          {item.line_total_no_vat > 0 ? item.line_total_no_vat.toLocaleString('cs-CZ') : 0}
                        </div>
                        <div className="p-1 flex justify-center">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 text-muted-foreground hover:text-destructive"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}

                    {/* Empty rows for visual consistency */}
                    {Array.from({ length: Math.max(0, 10 - priceItems.length) }).map((_, i) => (
                      <div 
                        key={`empty-${i}`} 
                        className="grid grid-cols-[1fr,80px,80px,80px,80px,100px,40px] text-sm items-center h-9"
                      >
                        <div className="p-2 border-r border-border"></div>
                        <div className="p-2 border-r border-border"></div>
                        <div className="p-2 border-r border-border text-center text-muted-foreground">0</div>
                        <div className="p-2 border-r border-border text-center text-muted-foreground">0</div>
                        <div className="p-2 border-r border-border"></div>
                        <div className="p-2 text-center text-muted-foreground">0</div>
                        <div className="p-2"></div>
                      </div>
                    ))}
                  </div>

                  {/* Totals */}
                  <div className="border-t-2 border-border">
                    <div className="grid grid-cols-[1fr,100px] bg-card text-sm">
                      <div className="p-2 font-medium">Cena celkem bez DPH</div>
                      <div className="p-2 text-right font-bold">{totalNoVat.toLocaleString('cs-CZ')} Kč</div>
                    </div>
                    <div className="grid grid-cols-[1fr,100px] bg-primary text-primary-foreground text-sm">
                      <div className="p-2 font-medium">Cena celkem s DPH 21%</div>
                      <div className="p-2 text-right font-bold">{totalVat.toLocaleString('cs-CZ')} Kč</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Catalog Sidebar */}
              <div className="w-72 shrink-0">
                <div className="border border-border rounded-lg overflow-hidden sticky top-20">
                  {/* Catalog Header */}
                  <div className="grid grid-cols-[1fr,90px,40px] bg-primary text-primary-foreground text-sm font-medium">
                    <div className="p-2 border-r border-primary-foreground/20">Služba</div>
                    <div className="p-2 border-r border-primary-foreground/20 text-center">Cena za jednotku</div>
                    <div className="p-2 text-center">Přidat</div>
                  </div>

                  {/* Catalog Items */}
                  <div className="divide-y divide-border bg-card max-h-[500px] overflow-y-auto">
                    {mockPriceCatalog.map((item) => {
                      const isAdded = priceItems.some(p => p.catalog_item_id === item.id);
                      return (
                        <div 
                          key={item.id} 
                          className={cn(
                            "grid grid-cols-[1fr,90px,40px] text-sm items-center",
                            isAdded && "bg-muted/50"
                          )}
                        >
                          <div className="p-2 border-r border-border truncate">{item.name}</div>
                          <div className="p-2 border-r border-border text-center text-muted-foreground">
                            {item.unit_price.toFixed(2)} Kč/{item.unit}
                          </div>
                          <div className="p-1 flex justify-center">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className={cn(
                                "h-6 w-6",
                                isAdded ? "text-muted-foreground" : "text-primary hover:text-primary hover:bg-primary/10"
                              )}
                              disabled={isAdded}
                              onClick={() => addItemFromCatalog(item.id)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Schedule Tab */}
          <TabsContent value="schedule" className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Plánovací kalendář</h3>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Přidat termín
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {scheduleItems.map((item) => (
                <Card key={item.id} className="overflow-hidden">
                  <div className="bg-primary p-2">
                    <p className="text-sm font-medium text-primary-foreground">
                      {format(new Date(item.date), 'EEEE d. MMMM', { locale: cs })}
                    </p>
                  </div>
                  <CardContent className="p-3">
                    <p className="font-medium text-sm">{item.description}</p>
                    {item.time_from && item.time_to && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {item.time_from} - {item.time_to}
                      </p>
                    )}
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {item.assigned_employees.map((empId) => {
                        const emp = mockEmployees.find(e => e.id === empId);
                        return emp ? (
                          <Badge key={empId} variant="secondary" className="text-xs">
                            {emp.name.split(' ')[0]}
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
              {scheduleItems.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                  <Calendar className="h-10 w-10 text-muted-foreground/50 mb-3" />
                  <p className="text-muted-foreground text-sm">Zatím žádné termíny</p>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Gallery Tab */}
          <TabsContent value="gallery" className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Galerie fotek</h3>
              <Button size="sm" variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Stáhnout vše
              </Button>
            </div>
            <div className="grid gap-3 grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
              {photos.map((photo) => (
                <Card key={photo.id} className="overflow-hidden group cursor-pointer aspect-square">
                  <div className="h-full bg-muted relative flex items-center justify-center">
                    <Image className="h-8 w-8 text-muted-foreground/30" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-0 left-0 right-0 p-2 text-white">
                        <p className="text-xs font-medium">
                          {format(new Date(photo.taken_at_server), 'd.M. HH:mm', { locale: cs })}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
              {photos.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                  <Image className="h-10 w-10 text-muted-foreground/50 mb-3" />
                  <p className="text-muted-foreground text-sm">Zatím žádné fotky</p>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Hours Tab */}
          <TabsContent value="hours" className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Evidence odpracované doby</h3>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Zapsat práci
              </Button>
            </div>
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="grid grid-cols-[100px,1fr,1fr,80px] bg-primary text-primary-foreground text-sm font-medium">
                <div className="p-2 border-r border-primary-foreground/20">Datum</div>
                <div className="p-2 border-r border-primary-foreground/20">Zaměstnanec</div>
                <div className="p-2 border-r border-primary-foreground/20">Popis</div>
                <div className="p-2 text-center">Hodiny</div>
              </div>
              <div className="divide-y divide-border bg-card">
                {workLogs.map((log) => (
                  <div key={log.id} className="grid grid-cols-[100px,1fr,1fr,80px] text-sm">
                    <div className="p-2 border-r border-border">
                      {format(new Date(log.date), 'd.M.yyyy', { locale: cs })}
                    </div>
                    <div className="p-2 border-r border-border font-medium">{log.employee?.name}</div>
                    <div className="p-2 border-r border-border text-muted-foreground">{log.description || '-'}</div>
                    <div className="p-2 text-center font-medium">{log.hours}h</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-[1fr,80px] bg-primary text-primary-foreground text-sm">
                <div className="p-2 font-medium text-right">Celkem:</div>
                <div className="p-2 text-center font-bold">{totalHours}h</div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
