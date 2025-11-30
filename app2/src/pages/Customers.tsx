import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Search, MapPin, Phone, Mail, ChevronRight } from 'lucide-react';
import { mockCustomers, mockAddresses, mockProjects } from '@/lib/mock-data';

export default function Customers() {
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredCustomers = mockCustomers.filter(customer =>
    customer.name.toLowerCase().includes(search.toLowerCase()) ||
    customer.ico?.includes(search)
  );

  return (
    <MainLayout title="Odběratelé" subtitle="Adresář odběratelů">
      <div className="space-y-4">
        {/* Filters & Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Hledat odběratele..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-9"
            />
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1.5" />
                Nový odběratel
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Nový odběratel</DialogTitle>
                <DialogDescription>
                  Vytvořte nového odběratele pro zakázky.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Název / Jméno</Label>
                  <Input id="name" placeholder="Jan Novák s.r.o." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="ico">IČO</Label>
                    <Input id="ico" placeholder="12345678" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="dic">DIČ</Label>
                    <Input id="dic" placeholder="CZ12345678" />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="email@example.cz" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Telefon</Label>
                  <Input id="phone" placeholder="+420 123 456 789" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Zrušit
                </Button>
                <Button onClick={() => setIsDialogOpen(false)}>
                  Vytvořit
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Table */}
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="grid grid-cols-[1fr,120px,180px,100px,80px,70px] bg-primary text-primary-foreground text-sm font-medium">
            <div className="p-2 border-r border-primary-foreground/20">Odběratel</div>
            <div className="p-2 border-r border-primary-foreground/20">IČO</div>
            <div className="p-2 border-r border-primary-foreground/20">Kontakt</div>
            <div className="p-2 border-r border-primary-foreground/20 text-center">Adresy</div>
            <div className="p-2 border-r border-primary-foreground/20 text-center">Zakázky</div>
            <div className="p-2 text-center">Akce</div>
          </div>
          <div className="divide-y divide-border bg-card">
            {filteredCustomers.map((customer, index) => {
              const addresses = mockAddresses.filter(a => a.customer_id === customer.id);
              const projectCount = mockProjects.filter(p => p.customer_id === customer.id).length;

              return (
                <div 
                  key={customer.id}
                  className="grid grid-cols-[1fr,120px,180px,100px,80px,70px] text-sm items-center hover:bg-muted/50 animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="p-2 border-r border-border">
                    <p className="font-medium text-foreground">{customer.name}</p>
                  </div>
                  <div className="p-2 border-r border-border text-muted-foreground">
                    {customer.ico || '-'}
                  </div>
                  <div className="p-2 border-r border-border">
                    {customer.phone && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        {customer.phone}
                      </div>
                    )}
                    {customer.email && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground truncate">
                        <Mail className="h-3 w-3 shrink-0" />
                        <span className="truncate">{customer.email}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-2 border-r border-border text-center">
                    <div className="flex items-center justify-center gap-1 text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" />
                      <span className="text-xs">{addresses.length}</span>
                    </div>
                  </div>
                  <div className="p-2 border-r border-border text-center font-medium">
                    {projectCount}
                  </div>
                  <div className="p-2 text-center">
                    <Button variant="ghost" size="sm" className="h-7 px-2">
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
