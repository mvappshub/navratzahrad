import { Card, CardContent } from '@/components/ui/card';
import { 
  FolderKanban, 
  Camera, 
  Clock, 
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ElementType;
  trend?: number;
  className?: string;
}

function StatCard({ title, value, description, icon: Icon, trend, className }: StatCardProps) {
  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold text-foreground">{value}</p>
            {description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
            {trend !== undefined && (
              <div className={cn(
                'flex items-center gap-1 text-xs font-medium',
                trend >= 0 ? 'text-green-600' : 'text-red-600'
              )}>
                <TrendingUp className={cn('h-3 w-3', trend < 0 && 'rotate-180')} />
                <span>{trend >= 0 ? '+' : ''}{trend}% oproti minulému týdnu</span>
              </div>
            )}
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface StatsCardsProps {
  activeProjects: number;
  photosThisWeek: number;
  hoursThisWeek: number;
}

export function StatsCards({ activeProjects, photosThisWeek, hoursThisWeek }: StatsCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <StatCard
        title="Aktivní zakázky"
        value={activeProjects}
        description="Právě probíhající"
        icon={FolderKanban}
      />
      <StatCard
        title="Fotek tento týden"
        value={photosThisWeek}
        icon={Camera}
        trend={12}
      />
      <StatCard
        title="Odpracováno"
        value={`${hoursThisWeek}h`}
        description="Tento týden"
        icon={Clock}
        trend={8}
      />
    </div>
  );
}
