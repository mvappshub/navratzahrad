import { Card } from "@/components/ui/card";
import { Building2, Mail, Phone, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  company?: string;
}

interface CustomerCardProps {
  customer: Customer;
}

export const CustomerCard = ({ customer }: CustomerCardProps) => {
  const navigate = useNavigate();

  return (
    <Card
      className="p-6 md:p-4 hover:shadow-lg transition-all cursor-pointer hover:bg-card-hover min-h-touch"
      onClick={() => navigate(`/customers/${customer.id}`)}
    >
      <div className="space-y-4 md:space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg md:text-base font-semibold text-foreground">{customer.name}</h3>
            {customer.company && (
              <div className="flex items-center gap-2 mt-1 text-muted-foreground">
                <Building2 className="h-4 w-4" />
                <span className="text-sm">{customer.company}</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3 md:space-y-2">
          {customer.email && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="h-4 w-4" />
              <span>{customer.email}</span>
            </div>
          )}
          {customer.phone && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="h-4 w-4" />
              <span>{customer.phone}</span>
            </div>
          )}
          {customer.address && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{customer.address}</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
