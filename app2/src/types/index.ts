// GreenKeep System Types

export type ProjectStatus = 'plan' | 'active' | 'done' | 'archived';
export type UserRole = 'admin' | 'manager' | 'tech';

export interface Company {
  id: string;
  name: string;
  ico: string;
  dic?: string;
  address_street: string;
  address_city: string;
  address_zip: string;
  created_at: string;
}

export interface User {
  id: string;
  company_id: string;
  full_name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface Employee {
  id: string;
  user_id?: string;
  company_id: string;
  name: string;
  hourly_rate: number;
  active: boolean;
  created_at: string;
}

export interface Customer {
  id: string;
  company_id: string;
  name: string;
  ico?: string;
  dic?: string;
  email?: string;
  phone?: string;
  note?: string;
  created_at: string;
}

export interface CustomerAddress {
  id: string;
  customer_id: string;
  type: 'billing' | 'site';
  label: string;
  street: string;
  city: string;
  zip: string;
  country: string;
  gps_lat?: number;
  gps_lon?: number;
}

export interface Project {
  id: string;
  company_id: string;
  customer_id: string;
  site_address_id: string;
  name: string;
  status: ProjectStatus;
  start_date?: string;
  end_date?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  // Joined data
  customer?: Customer;
  site_address?: CustomerAddress;
  photos_count?: number;
  last_photo_at?: string;
}

export interface ProjectAssignment {
  id: string;
  project_id: string;
  employee_id: string;
  role: string;
}

export interface PriceCatalogItem {
  id: string;
  company_id: string;
  name: string;
  unit: string;
  unit_price: number;
  vat_rate: number;
  category: string;
  active: boolean;
}

export interface ProjectPriceItem {
  id: string;
  project_id: string;
  catalog_item_id?: string;
  name: string;
  unit: string;
  quantity: number;
  unit_price: number;
  vat_rate: number;
  discount_percent: number;
  order_index: number;
  line_total_no_vat: number;
  line_total_vat: number;
}

export interface ProjectScheduleItem {
  id: string;
  project_id: string;
  date: string;
  time_from?: string;
  time_to?: string;
  description: string;
  assigned_employees: string[];
}

export interface WorkLog {
  id: string;
  project_id: string;
  employee_id: string;
  date: string;
  time_from?: string;
  time_to?: string;
  hours: number;
  description?: string;
  created_by: string;
  created_at: string;
  // Joined
  employee?: Employee;
  project?: Project;
}

export interface ShiftPlan {
  id: string;
  employee_id: string;
  date: string;
  time_from: string;
  time_to: string;
  planned_project_id?: string;
}

export interface Photo {
  id: string;
  project_id: string;
  uploaded_by: string;
  storage_path: string;
  thumbnail_path?: string;
  taken_at_server: string;
  taken_at_exif?: string;
  gps_lat?: number;
  gps_lon?: number;
  gps_accuracy?: number;
  source: 'mobile_uploader' | 'web';
  note?: string;
  created_at: string;
  // Joined
  uploader?: User | Employee;
}

export interface Activity {
  id: string;
  company_id: string;
  project_id: string;
  type: 'photo_uploaded' | 'work_logged' | 'offer_updated' | 'project_created' | 'offer_exported';
  actor_id: string;
  created_at: string;
  payload: Record<string, unknown>;
  // Joined
  project?: Project;
  actor?: User | Employee;
  photo?: Photo;
}
