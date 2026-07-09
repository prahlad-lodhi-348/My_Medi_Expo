// src/types/phase2.ts mein add karo (end mein)

export type IntakeStatus = 'TAKEN' | 'SKIPPED' | 'PENDING';

// Alias for screens using the old naming
export type CalendarRange = CalendarResponse;

export type MedicineForm = 'TABLET' | 'CAPSULE' | 'SYRUP' | 'INJECTION' | 'LIQUID';

export interface MedicineInput {
  name: string;
  form?: MedicineForm;
  strength?: string;
  brand?: string;
  description?: string;
  notes?: string;
}

export type DoseUnit = 'TABLET' | 'CAPSULE' | 'ML';

export interface DoseTimeInput {
  time: string;
  quantity: number;
  unit: DoseUnit;
  label: string;
}

export interface StockInput {
  current_quantity: number;
  unit: DoseUnit;
  low_stock_threshold_days: number;
}

export interface RegimenWizardPayload {
  start_date: string;
  end_date?: string;
  medicine: MedicineInput & { existingMedicineId?: number };
  dose_times: DoseTimeInput[];
  stock: StockInput;
}



// ---- Dose status as the backend actually stores it ----
export type DoseStatus = 'scheduled' | 'taken' | 'missed';

// ---- A single dose row, exactly as returned inside calendar.calendar[date] ----
export interface RawCalendarDose {
  id: number;
  scheduled_at: string; // ISO datetime string, e.g. "2026-07-03T08:30:00+05:30"
  status: DoseStatus;
}

// ---- GET /regimens/{id}/calendar/?start=...&end=... response ----
export interface CalendarResponse {
  start: string;
  end: string;
  calendar: {
    [dateKey: string]: RawCalendarDose[];
  };
}

// ---- Medicine, as embedded in Regimen ----
export interface Medicine {
  id: number;
  name: string;
  dosage?: string;
  frequency?: string;
  notes?: string;
  image?: string | null;
  working_mechanism?: string;
  side_effects?: string;
  is_taken?: boolean;
  created_at?: string;
  strength?: string;
  form?: string;
  description?: string;
}

// ---- Regimen, as returned by GET /regimens/ and GET /regimens/{id}/ ----
// The backend's RegimenSerializer exposes:
//   id, name, start_date, end_date, is_active, medicine_detail
// `medicine_detail` is a READ-ONLY nested Medicine object (backend patch:
// RegimenSerializer.medicine_detail = MedicineSerializer(source='medicine', read_only=True)).
// The `medicine` key on this serializer is WRITE-ONLY (create/update payload only)
// and is intentionally NOT part of this read type — use medicine_detail instead.
export interface Regimen {
  id: number;
  name?: string;
  start_date: string | null;
  end_date?: string | null;
  is_active: boolean;
  medicine_detail?: Medicine;
  dose_times_detail?: { id: number; time: string; quantity: number; unit: string }[];
  stock_detail?: { current_quantity: number; unit: string } | null;
}

// ---- Raw dose object as returned by /doses/ list, and by take/missAction actions ----
export interface RegimenDose {
  id: number;
  regimen: number;
  scheduled_at: string;
  taken_at: string | null;
  missed_at: string | null;
  status: DoseStatus;
  created_at: string;
}

// ---- Stock ----
export interface StockStatus {
  quantity_remaining: number;
  threshold: number;
  is_low_stock: boolean;
}

// ---- Raw StockItem as returned by GET/PATCH /regimens/{id}/stock/ and restock/ ----
export interface StockItem {
  id: number;
  regimen: number;
  quantity_remaining: number;
  last_restocked_at: string | null;
}

export interface ReorderResponse {
  regimen: number;
  ordered: boolean;
  alert_acknowledged: boolean;
}

export interface LowStockAlert {
  id: number;
  regimen: number;
  threshold: number;
  is_active: boolean;
  created_at: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  email: string;
  is_email_verified: boolean;
}