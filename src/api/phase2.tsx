/**
 * Phase 2 API Service
 *
 * Handles all Phase 2 regimen, medicine, calendar, and dose API calls.
 * Uses the centralized api() client with strict TypeScript types.
 *
 * FIXED: This file previously called endpoints/shapes that don't exist
 * on the backend (`POST /intakes/`, `dose_time_id`, `quantity`, `unit`).
 * The backend only exposes:
 *   - GET  /regimens/{id}/calendar/?start=&end=  -> { start, end, calendar: { date: RawCalendarDose[] } }
 *   - POST /doses/{id}/take/
 *   - POST /doses/{id}/missAction/
 * All calendar/intake calls below now match that exactly.
 */

import {
  CalendarResponse,
  LoginResponse,
  LowStockAlert,
  Medicine,
  Regimen,
  RegimenDose,
  ReorderResponse,
  StockItem,
  StockStatus,
} from '@/src/types/phase2';
import { api } from './client';

// ============= AUTH (Phase 1 Compat) =============

/**
 * POST /login/
 * Login and get token
 */
export async function login(email: string, password: string): Promise<LoginResponse> {
  return api<LoginResponse>('login/', {
    method: 'POST',
    body: { email, password } as unknown as Record<string, unknown>,
    skipAuth: true,
  });
}

// ============= REGIMEN MANAGEMENT =============

/**
 * GET /regimens/
 * Fetch all regimens for the current user
 */
export async function listRegimens(): Promise<Regimen[]> {
  const response = await api<Regimen[] | { results: Regimen[] }>('regimens/');

  if (Array.isArray(response)) {
    return response;
  }
  if (response && 'results' in response) {
    return response.results;
  }
  return [];
}

/**
 * POST /regimens/
 * Create a new regimen via the wizard payload.
 * (Backend: RegimenSerializer.create() expects
 *  { start_date, end_date?, is_active?, medicine, dose_times, stock })
 */
export async function createRegimenWizard(payload: {
  start_date: string;
  end_date?: string;
  is_active?: boolean;
  medicine: {
    name: string;
    strength?: string;
    form?: string;
    dosage?: string;
    frequency?: string;
    notes?: string;
    description?: string;
    working_mechanism?: string;
    side_effects?: string;
  };
  dose_times: { time: string }[];
  stock: { current_quantity: number };
}): Promise<Regimen> {
  return api<Regimen>('regimens/', {
    method: 'POST',
    body: payload as unknown as Record<string, unknown>,
  });
}

/**
 * GET /regimens/{id}/
 */
export async function getRegimen(id: number): Promise<Regimen> {
  return api<Regimen>(`regimens/${id}/`);
}

/**
 * PATCH /regimens/{id}/
 */
export async function updateRegimen(
  id: number,
  updates: Partial<{ name: string; start_date: string; end_date: string; is_active: boolean }>
): Promise<Regimen> {
  return api<Regimen>(`regimens/${id}/`, {
    method: 'PATCH',
    body: updates as unknown as Record<string, unknown>,
  });
}

/**
 * DELETE /regimens/{id}/
 */
export async function deleteRegimen(id: number): Promise<void> {
  await api<void>(`regimens/${id}/`, { method: 'DELETE' });
}

// ============= STOCK MANAGEMENT =============

/**
 * GET /regimens/{id}/stock/status/
 */
export async function getStockStatus(id: number): Promise<StockStatus> {
  return api<StockStatus>(`regimens/${id}/stock/status/`);
}

/**
 * GET /regimens/{id}/stock/
 */
export async function getStock(id: number): Promise<StockItem | { quantity_remaining: number }> {
  return api<StockItem | { quantity_remaining: number }>(`regimens/${id}/stock/`);
}

/**
 * PATCH /regimens/{id}/stock/
 * Sets the ABSOLUTE stock quantity (a correction — distinct from restock(),
 * which only adds to the existing count).
 */
export async function updateStock(id: number, current_quantity: number): Promise<StockItem> {
  return api<StockItem>(`regimens/${id}/stock/`, {
    method: 'PATCH',
    body: { current_quantity } as unknown as Record<string, unknown>,
  });
}

/**
 * POST /regimens/{id}/stock/restock/
 * Adds `quantity` to the existing stock count.
 */
export async function restock(id: number, quantity: number): Promise<StockItem> {
  return api<StockItem>(`regimens/${id}/stock/restock/`, {
    method: 'POST',
    body: { quantity } as unknown as Record<string, unknown>,
  });
}

/**
 * POST /regimens/{id}/stock/reorder-response/
 * Acknowledges (ordered=true) or dismisses (ordered=false) the active
 * low-stock alert for this regimen.
 */
export async function reorderResponse(id: number, ordered: boolean): Promise<ReorderResponse> {
  return api<ReorderResponse>(`regimens/${id}/stock/reorder-response/`, {
    method: 'POST',
    body: { ordered } as unknown as Record<string, unknown>,
  });
}

// ============= CALENDAR & DOSE TRACKING =============

/**
 * GET /regimens/{id}/calendar/?start={YYYY-MM-DD}&end={YYYY-MM-DD}
 * Returns the RAW backend shape: { start, end, calendar: { date: RawCalendarDose[] } }
 */
export async function getCalendar(
  id: number,
  start: string,
  end: string
): Promise<CalendarResponse> {
  return api<CalendarResponse>(`regimens/${id}/calendar/?start=${start}&end=${end}`);
}

/**
 * POST /doses/{doseId}/take/
 * Marks a specific RegimenDose as taken.
 */
export async function markDoseTaken(doseId: number): Promise<RegimenDose> {
  return api<RegimenDose>(`doses/${doseId}/take/`, { method: 'POST' });
}

/**
 * POST /doses/{doseId}/missAction/
 * Marks a specific RegimenDose as missed.
 */
export async function markDoseMissed(doseId: number): Promise<RegimenDose> {
  return api<RegimenDose>(`doses/${doseId}/missAction/`, { method: 'POST' });
}

/**
 * GET /doses/{doseId}/
 */
export async function getDose(doseId: number): Promise<RegimenDose> {
  return api<RegimenDose>(`doses/${doseId}/`);
}

// ============= ALERTS =============

/**
 * GET /alerts/low-stock/
 */
export async function getLowStockAlerts(): Promise<LowStockAlert[]> {
  const response = await api<LowStockAlert[] | { results: LowStockAlert[] }>('alerts/low-stock/');
  if (Array.isArray(response)) {
    return response;
  }
  if (response && 'results' in response) {
    return response.results;
  }
  return [];
}

// ============= MEDICINES (Phase 1 + Phase 2) =============

/**
 * GET /medicines/
 */
export async function getMedicines(): Promise<Medicine[]> {
  return api<Medicine[]>('medicines/');
}

/**
 * GET /medicines/{id}/
 * NOTE: backend only exposes GET/POST on /medicines/ (MedicineListCreateView),
 * there is no /medicines/{id}/ detail route registered in urls.py today.
 * Kept here for when that route is added; calling it now will 404.
 */
export async function getMedicineDetail(id: number): Promise<Medicine> {
  return api<Medicine>(`medicines/${id}/`);
}

/**
 * POST /medicines/ (multipart/form-data)
 * Create a new medicine with optional image
 */
export async function createMedicineWithImage(
  payload: Omit<Medicine, 'id' | 'created_at'> & { imageUri?: string }
): Promise<Medicine> {
  const form = new FormData();
  form.append('name', payload.name);
  if (payload.form) form.append('form', payload.form);
  if (payload.strength) form.append('strength', payload.strength);
  if (payload.notes) form.append('notes', payload.notes);
  if (payload.description) form.append('description', payload.description);
  if (payload.imageUri) {
    const filename = payload.imageUri.split('/').pop() ?? 'medicine.jpg';
    const ext = filename.split('.').pop()?.toLowerCase() ?? 'jpg';
    const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg';
    form.append('image', { uri: payload.imageUri, name: filename, type: mimeType } as any);
  }
  return api<Medicine>('medicines/', {
    method: 'POST',
    body: form,
    isForm: true,
  });
}

export { listRegimens as getInventory };