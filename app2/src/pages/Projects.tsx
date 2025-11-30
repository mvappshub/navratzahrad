import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Search, MapPin, Camera, ChevronRight } from 'lucide-react';
import { mockProjects } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { cs } from 'date-fns/locale';

const statusConfig = {
  plan: { label: 'Plán', className: 'bg-status-plan/15 text-status-plan' },
  active: { label: 'Aktivní', className: 'bg-status-active/15 text-status-active' },
  done: { label: 'Hotovo', className: 'bg-status-done/15 text-status-done' },
  archived: { label: 'Archiv', className: 'bg-muted text-muted-foreground' },
};

export default function Projects() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredProjects = mockProjects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(search.toLowerCase()) ||
      project.customer?.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <MainLayout title="Zakázky" subtitle="Správa všech zakázek">
      <div className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Hledat zakázky..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32 h-9">
                <SelectValue placeholder="Stav" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Všechny</SelectItem>
                <SelectItem value="active">Aktivní</SelectItem>
                <SelectItem value="plan">Plán</SelectItem>
                <SelectItem value="done">Hotovo</SelectItem>
                <SelectItem value="archived">Archiv</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Link to="/projects/new">
            <Button size="sm">
              <Plus className="h-4 w-4 mr-1.5" />
              Nová zakázka
            </Button>
          </Link>
        </div>

        {/* Table */}
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="grid grid-cols-[1fr,180px,140px,80px,100px,70px] bg-primary text-primary-foreground text-sm font-medium">
            <div className="p-2 border-r border-primary-foreground/20">Zakázka</div>
            <div className="p-2 border-r border-primary-foreground/20">Odběratel</div>
            <div className="p-2 border-r border-primary-foreground/20">Adresa</div>
            <div className="p-2 border-r border-primary-foreground/20 text-center">Fotky</div>
            <div className="p-2 border-r border-primary-foreground/20 text-center">Stav</div>
            <div className="p-2 text-center">Akce</div>
          </div>
          <div className="divide-y divide-border bg-card">
            {filteredProjects.map((project, index) => {
              const status = statusConfig[project.status];
              return (
                <div 
                  key={project.id}
                  className="grid grid-cols-[1fr,180px,140px,80px,100px,70px] text-sm items-center hover:bg-muted/50 animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="p-2 border-r border-border">
                    <p className="font-medium text-foreground">{project.name}</p>
                    {project.start_date && (
                      <p className="text-xs text-muted-foreground">
                        od {format(new Date(project.start_date), 'd.M.yyyy', { locale: cs })}
                      </p>
                    )}
                  </div>
                  <div className="p-2 border-r border-border">
                    <p className="text-foreground truncate">{project.customer?.name}</p>
                  </div>
                  <div className="p-2 border-r border-border">
                    {project.site_address && (
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="text-xs truncate">{project.site_address.city}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-2 border-r border-border text-center">
                    <div className="flex items-center justify-center gap-1 text-muted-foreground">
                      <Camera className="h-3.5 w-3.5" />
                      <span className="text-xs">{project.photos_count || 0}</span>
                    </div>
                  </div>
                  <div className="p-2 border-r border-border text-center">
                    <Badge className={cn('text-xs', status.className)}>
                      {status.label}
                    </Badge>
                  </div>
                  <div className="p-2 text-center">
                    <Link to={`/projects/${project.id}`}>
                      <Button variant="ghost" size="sm" className="h-7 px-2">
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
            {filteredProjects.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                Žádné zakázky nenalezeny
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
