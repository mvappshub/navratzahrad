import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import { Plus, Search, Clock, ChevronRight } from 'lucide-react';
import { mockEmployees, mockWorkLogs } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

export default function Employees() {
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredEmployees = mockEmployees.filter(employee =>
    employee.name.toLowerCase().includes(search.toLowerCase())
  );

  const getEmployeeHours = (employeeId: string) => {
    return mockWorkLogs
      .filter(log => log.employee_id === employeeId)
      .reduce((sum, log) => sum + log.hours, 0);
  };

  const totalHours = mockWorkLogs.reduce((sum, log) => sum + log.hours, 0);

  return (
    <MainLayout title="Zaměstnanci" subtitle="Správa zaměstnanců">
      <div className="space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-card border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Aktivní zaměstnanci</p>
            <p className="text-2xl font-bold text-foreground">{mockEmployees.filter(e => e.active).length}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Celkem hodin (měsíc)</p>
            <p className="text-2xl font-bold text-foreground">{totalHours}h</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Průměr na osobu</p>
            <p className="text-2xl font-bold text-foreground">
              {mockEmployees.filter(e => e.active).length > 0 
                ? Math.round(totalHours / mockEmployees.filter(e => e.active).length) 
                : 0}h
            </p>
          </div>
        </div>

        {/* Filters & Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Hledat zaměstnance..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-9"
            />
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1.5" />
                Nový zaměstnanec
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[400px]">
              <DialogHeader>
                <DialogTitle>Nový zaměstnanec</DialogTitle>
                <DialogDescription>
                  Přidejte nového zaměstnance do systému.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="emp-name">Jméno</Label>
                  <Input id="emp-name" placeholder="Karel Zahradník" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="hourly-rate">Hodinová sazba (Kč)</Label>
                  <Input id="hourly-rate" type="number" placeholder="250" />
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
          <div className="grid grid-cols-[1fr,140px,120px,100px,70px] bg-primary text-primary-foreground text-sm font-medium">
            <div className="p-2 border-r border-primary-foreground/20">Zaměstnanec</div>
            <div className="p-2 border-r border-primary-foreground/20 text-center">Hodinová sazba</div>
            <div className="p-2 border-r border-primary-foreground/20 text-center">Odpracováno</div>
            <div className="p-2 border-r border-primary-foreground/20 text-center">Stav</div>
            <div className="p-2 text-center">Akce</div>
          </div>
          <div className="divide-y divide-border bg-card">
            {filteredEmployees.map((employee, index) => {
              const hours = getEmployeeHours(employee.id);

              return (
                <div 
                  key={employee.id}
                  className="grid grid-cols-[1fr,140px,120px,100px,70px] text-sm items-center hover:bg-muted/50 animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="p-2 border-r border-border">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                        {employee.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="font-medium text-foreground">{employee.name}</span>
                    </div>
                  </div>
                  <div className="p-2 border-r border-border text-center">
                    <span className="font-medium">{employee.hourly_rate}</span>
                    <span className="text-muted-foreground"> Kč/hod</span>
                  </div>
                  <div className="p-2 border-r border-border text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="font-medium">{hours}h</span>
                    </div>
                  </div>
                  <div className="p-2 border-r border-border text-center">
                    <Badge 
                      variant="secondary"
                      className={cn(
                        'text-xs',
                        employee.active 
                          ? 'bg-status-active/15 text-status-active' 
                          : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {employee.active ? 'Aktivní' : 'Neaktivní'}
                    </Badge>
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
