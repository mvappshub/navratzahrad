export interface ProjectService {
  id: string;
  quantity: number;
  unit_price: number | string;
  total_price: number | string;
  created_at?: string;
  services: {
    name: string;
    unit: string;
  };
}
