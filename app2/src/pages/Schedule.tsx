import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon } from 'lucide-react';
import { mockEmployees, mockScheduleItems, mockProjects } from '@/lib/mock-data';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { cs } from 'date-fns/locale';
import { cn } from '@/lib/utils';

export default function Schedule() {
  const [currentDate, setCurrentDate] = useState(new Date());

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => addDays(prev, direction === 'next' ? 7 : -7));
  };

  const getScheduleForDay = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return mockScheduleItems.filter(item => item.date === dateStr);
  };

  return (
    <MainLayout title="Plán směn" subtitle="Přehled naplánovaných prací">
      <div className="space-y-4">
        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigateWeek('prev')}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigateWeek('next')}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <h2 className="font-semibold text-foreground">
              {format(weekStart, 'd.', { locale: cs })} - {format(addDays(weekStart, 6), 'd. MMMM yyyy', { locale: cs })}
            </h2>
          </div>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-1.5" />
            Nový termín
          </Button>
        </div>

        {/* Week View */}
        <div className="border border-border rounded-lg overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-7 bg-primary text-primary-foreground text-sm font-medium">
            {weekDays.map((day) => {
              const isToday = isSameDay(day, new Date());
              return (
                <div 
                  key={day.toISOString()} 
                  className={cn(
                    "p-2 text-center border-r border-primary-foreground/20 last:border-r-0",
                    isToday && "bg-primary-foreground/10"
                  )}
                >
                  <p className="text-xs uppercase">{format(day, 'EEE', { locale: cs })}</p>
                  <p className="text-lg font-bold">{format(day, 'd')}</p>
                </div>
              );
            })}
          </div>

          {/* Body */}
          <div className="grid grid-cols-7 bg-card min-h-[300px]">
            {weekDays.map((day) => {
              const isToday = isSameDay(day, new Date());
              const schedules = getScheduleForDay(day);

              return (
                <div 
                  key={day.toISOString()} 
                  className={cn(
                    "p-2 border-r border-border last:border-r-0 min-h-[200px]",
                    isToday && "bg-primary/5"
                  )}
                >
                  {schedules.map((schedule) => {
                    const project = mockProjects.find(p => p.id === schedule.project_id);
                    return (
                      <div
                        key={schedule.id}
                        className="p-2 rounded bg-primary/10 border border-primary/20 text-xs mb-2"
                      >
                        <p className="font-medium text-foreground truncate">
                          {schedule.description}
                        </p>
                        {project && (
                          <p className="text-muted-foreground truncate text-[11px]">
                            {project.name}
                          </p>
                        )}
                        {schedule.time_from && schedule.time_to && (
                          <p className="text-muted-foreground text-[11px]">
                            {schedule.time_from} - {schedule.time_to}
                          </p>
                        )}
                        <div className="flex gap-1 mt-1.5 flex-wrap">
                          {schedule.assigned_employees.slice(0, 2).map((empId) => {
                            const emp = mockEmployees.find(e => e.id === empId);
                            return emp ? (
                              <Badge 
                                key={empId} 
                                variant="secondary" 
                                className="text-[10px] px-1.5 py-0"
                              >
                                {emp.name.split(' ')[0]}
                              </Badge>
                            ) : null;
                          })}
                        </div>
                      </div>
                    );
                  })}
                  {schedules.length === 0 && (
                    <div className="h-full flex items-center justify-center text-muted-foreground/50">
                      <CalendarIcon className="h-6 w-6" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Employee List */}
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="bg-primary text-primary-foreground text-sm font-medium p-2">
            Přehled zaměstnanců
          </div>
          <div className="grid grid-cols-3 gap-3 p-3 bg-card">
            {mockEmployees.filter(e => e.active).map((employee) => (
              <div
                key={employee.id}
                className="flex items-center gap-2 p-2 rounded border border-border"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                  {employee.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{employee.name}</p>
                  <p className="text-xs text-muted-foreground">2 směny</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
