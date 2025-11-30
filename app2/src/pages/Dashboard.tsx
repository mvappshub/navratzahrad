import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Filter, MapPin, Camera, ChevronRight, Clock } from 'lucide-react';
import { mockProjects, mockActivities } from '@/lib/mock-data';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNow } from 'date-fns';
import { cs } from 'date-fns/locale';

const statusConfig = {
  plan: { label: 'Plán', className: 'bg-status-plan/15 text-status-plan' },
  active: { label: 'Aktivní', className: 'bg-status-active/15 text-status-active' },
  done: { label: 'Hotovo', className: 'bg-status-done/15 text-status-done' },
  archived: { label: 'Archiv', className: 'bg-muted text-muted-foreground' },
};

export default function Dashboard() {
  const activeProjects = mockProjects.filter(p => p.status === 'active' || p.status === 'plan');

  return (
    <MainLayout title="Dashboard" subtitle="Přehled zakázek a poslední aktivita">
      <div className="space-y-4">
        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-3">
          <div className="bg-card border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Aktivní zakázky</p>
            <p className="text-2xl font-bold text-foreground">{activeProjects.filter(p => p.status === 'active').length}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground">V plánu</p>
            <p className="text-2xl font-bold text-foreground">{activeProjects.filter(p => p.status === 'plan').length}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Fotek tento týden</p>
            <p className="text-2xl font-bold text-foreground">36</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Odpracováno</p>
            <p className="text-2xl font-bold text-foreground">48h</p>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr,320px]">
          {/* Projects Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-foreground">Zakázky</h2>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Filter className="h-3.5 w-3.5 mr-1.5" />
                  Filtr
                </Button>
                <Link to="/projects/new">
                  <Button size="sm">
                    <Plus className="h-3.5 w-3.5 mr-1.5" />
                    Nová
                  </Button>
                </Link>
              </div>
            </div>

            <div className="border border-border rounded-lg overflow-hidden">
              <div className="grid grid-cols-[1fr,140px,100px,80px,80px] bg-primary text-primary-foreground text-sm font-medium">
                <div className="p-2 border-r border-primary-foreground/20">Zakázka</div>
                <div className="p-2 border-r border-primary-foreground/20">Adresa</div>
                <div className="p-2 border-r border-primary-foreground/20 text-center">Stav</div>
                <div className="p-2 border-r border-primary-foreground/20 text-center">Fotky</div>
                <div className="p-2 text-center">Akce</div>
              </div>
              <div className="divide-y divide-border bg-card">
                {activeProjects.map((project, index) => {
                  const status = statusConfig[project.status];
                  return (
                    <div 
                      key={project.id} 
                      className="grid grid-cols-[1fr,140px,100px,80px,80px] text-sm items-center hover:bg-muted/50 animate-fade-in"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="p-2 border-r border-border">
                        <p className="font-medium text-foreground truncate">{project.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{project.customer?.name}</p>
                      </div>
                      <div className="p-2 border-r border-border">
                        {project.site_address && (
                          <div className="flex items-center gap-1 text-muted-foreground text-xs">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="truncate">{project.site_address.city}</span>
                          </div>
                        )}
                      </div>
                      <div className="p-2 border-r border-border text-center">
                        <Badge className={cn('text-xs', status.className)}>
                          {status.label}
                        </Badge>
                      </div>
                      <div className="p-2 border-r border-border text-center">
                        <div className="flex items-center justify-center gap-1 text-muted-foreground">
                          <Camera className="h-3 w-3" />
                          <span className="text-xs">{project.photos_count || 0}</span>
                        </div>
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
              </div>
            </div>
          </div>

          {/* Activity Feed */}
          <div className="space-y-3">
            <h2 className="font-semibold text-foreground">Poslední aktivita</h2>
            <div className="border border-border rounded-lg overflow-hidden bg-card">
              <div className="bg-primary text-primary-foreground text-sm font-medium p-2">
                Aktivita
              </div>
              <div className="divide-y divide-border max-h-[400px] overflow-y-auto">
                {mockActivities.map((activity, index) => (
                  <div 
                    key={activity.id} 
                    className="p-2 text-sm animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-start gap-2">
                      <div className={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-full mt-0.5',
                        activity.type === 'photo_uploaded' && 'bg-primary/10 text-primary',
                        activity.type === 'work_logged' && 'bg-blue-100 text-blue-600',
                        activity.type === 'offer_updated' && 'bg-amber-100 text-amber-600',
                      )}>
                        {activity.type === 'photo_uploaded' && <Camera className="h-3 w-3" />}
                        {activity.type === 'work_logged' && <Clock className="h-3 w-3" />}
                        {activity.type === 'offer_updated' && <ChevronRight className="h-3 w-3" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-foreground">
                          <span className="font-medium">Karel</span>
                          {activity.type === 'photo_uploaded' && ' nahrál fotku'}
                          {activity.type === 'work_logged' && ` zapsal ${(activity.payload as any)?.hours}h práce`}
                          {activity.type === 'offer_updated' && ' upravil nabídku'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {activity.project?.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(activity.created_at), 'd.M. HH:mm', { locale: cs })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
