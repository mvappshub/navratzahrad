import { Card } from "@/components/ui/card";
import { Calendar, FileText, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { cs } from "date-fns/locale";

interface Project {
  id: string;
  project_number: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  total_amount: number;
  due_date?: string;
  created_at: string;
  customers?: {
    name: string;
    company?: string;
  };
}

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard = ({ project }: ProjectCardProps) => {
  const navigate = useNavigate();

  return (
    <Card
      className="p-6 md:p-4 hover:shadow-lg transition-all cursor-pointer hover:bg-card-hover min-h-touch"
      onClick={() => navigate(`/projects/${project.id}`)}
    >
      <div className="space-y-4 md:space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm md:text-xs font-mono text-muted-foreground">
                {project.project_number}
              </span>
            </div>
            <h3 className="text-lg md:text-base font-semibold text-foreground mb-1">
              {project.title}
            </h3>
            {project.customers && (
              <p className="text-sm text-muted-foreground">
                {project.customers.name} {project.customers.company && `• ${project.customers.company}`}
              </p>
            )}
          </div>
          <div className="text-right">
            <div className="text-xl md:text-lg font-bold text-primary">
              {project.total_amount.toLocaleString('cs-CZ')} Kč
            </div>
          </div>
        </div>

        {project.description && (
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <FileText className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <p className="line-clamp-2">{project.description}</p>
          </div>
        )}

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4 md:h-3 md:w-3" />
            <span>
              Vytvořeno: {format(new Date(project.created_at), "d. M. yyyy", { locale: cs })}
            </span>
          </div>
          {project.due_date && (
            <div className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4 md:h-3 md:w-3" />
              <span>
                Termín: {format(new Date(project.due_date), "d. M. yyyy", { locale: cs })}
              </span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
