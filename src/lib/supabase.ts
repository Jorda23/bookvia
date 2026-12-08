import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Service {
  id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price: number;
  deposit_percent: number;
  active: boolean;
  created_at: string;
}

export interface BusinessHour {
  day_of_week: number;
  open_time: string;
  close_time: string;
  closed: boolean;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface Appointment {
  id: string;
  service_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  starts_at: string;
  ends_at: string;
  status: AppointmentStatus;
  deposit_amount: number;
  deposit_paid: boolean;
  notes: string | null;
  reminder_sent_at: string | null;
  created_at: string;
  service?: Service;
}
