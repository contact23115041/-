export interface Project {
  id: number;
  name: string;
  code: string;
}

export interface User {
  id: number;
  name: string;
  role: 'admin' | 'executive';
}

export interface Expense {
  id?: number;
  project_id: number;
  user_id: number;
  proxy_user_id: number;
  date: string;
  amount: number;
  vendor: string;
  tax_id: string;
  category: string;
  invoice_number: string;
  image_url: string;
  status: 'pending' | 'approved';
  project_name?: string;
  user_name?: string;
}

export type Category = 'Transportation' | 'Dining' | 'PR Gift' | 'Printing' | 'Venue Rent' | 'Misc';
