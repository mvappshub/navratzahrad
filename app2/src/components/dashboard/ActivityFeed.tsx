import { Activity } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Camera, 
  Clock, 
  FileText, 
  FolderPlus,
  Download,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { cs } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface ActivityFeedProps {
  activities: Activity[];
}

const activityConfig = {
  photo_uploaded: {
    icon: Camera,
    label: 'Foto nahráno',
    color: 'text-primary bg-primary/10',
  },
  work_logged: {
    icon: Clock,
    label: 'Zapsaná práce',
    color: 'text-blue-600 bg-blue-100',
  },
  offer_updated: {
    icon: FileText,
    label: 'Nabídka upravena',
    color: 'text-amber-600 bg-amber-100',
  },
  project_created: {
    icon: FolderPlus,
    label: 'Zakázka vytvořena',
    color: 'text-green-600 bg-green-100',
  },
  offer_exported: {
    icon: Download,
    label: 'Nabídka exportována',
    color: 'text-purple-600 bg-purple-100',
  },
};

function ActivityItem({ activity }: { activity: Activity }) {
  const config = activityConfig[activity.type];
  const Icon = config.icon;

  const getDescription = () => {
    switch (activity.type) {
      case 'photo_uploaded':
        return `nahrál/a fotku`;
      case 'work_logged':
        const hours = (activity.payload as { hours?: number })?.hours;
        const desc = (activity.payload as { description?: string })?.description;
        return `zapsal/a ${hours}h práce${desc ? `: ${desc}` : ''}`;
      case 'offer_updated':
        return `upravil/a nabídku`;
      case 'project_created':
        return `vytvořil/a zakázku`;
      case 'offer_exported':
        return `exportoval/a nabídku do PDF`;
      default:
        return '';
    }
  };

  return (
    <div className="flex gap-3 py-3 animate-fade-in">
      <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', config.color)}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">
          <span className="font-medium">Karel</span>{' '}
          <span className="text-muted-foreground">{getDescription()}</span>
        </p>
        {activity.project && (
          <p className="text-sm text-muted-foreground truncate">
            {activity.project.name}
          </p>
        )}
        <p className="text-xs text-muted-foreground mt-1">
          {format(new Date(activity.created_at), 'd.M. HH:mm', { locale: cs })}
          {' · '}
          {formatDistanceToNow(new Date(activity.created_at), {
            addSuffix: true,
            locale: cs,
          })}
        </p>
      </div>
    </div>
  );
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold">Poslední aktivita</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="divide-y divide-border">
          {activities.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Žádná nedávná aktivita
            </p>
          ) : (
            activities.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
