import { Link } from 'react-router-dom';
import { Project } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Camera, Clock, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNow } from 'date-fns';
import { cs } from 'date-fns/locale';

interface ProjectCardProps {
  project: Project;
}

const statusConfig = {
  plan: { label: 'Plán', className: 'status-plan' },
  active: { label: 'Aktivní', className: 'status-active' },
  done: { label: 'Hotovo', className: 'status-done' },
  archived: { label: 'Archiv', className: 'bg-muted text-muted-foreground' },
};

export function ProjectCard({ project }: ProjectCardProps) {
  const status = statusConfig[project.status];

  return (
    <Card className="card-hover overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge className={cn('status-badge', status.className)}>
                {status.label}
              </Badge>
            </div>
            <h3 className="font-semibold text-foreground leading-tight">
              {project.name}
            </h3>
            <p className="text-sm text-muted-foreground">
              {project.customer?.name}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {project.site_address && (
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
            <span>
              {project.site_address.street}, {project.site_address.city}
            </span>
          </div>
        )}

        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Camera className="h-4 w-4" />
            <span>{project.photos_count || 0} fotek</span>
          </div>
          {project.last_photo_at && (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>
                {formatDistanceToNow(new Date(project.last_photo_at), {
                  addSuffix: true,
                  locale: cs,
                })}
              </span>
            </div>
          )}
        </div>

        <Link to={`/projects/${project.id}`}>
          <Button variant="outline" className="w-full group">
            <span>Otevřít zakázku</span>
            <ChevronRight className="h-4 w-4 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
