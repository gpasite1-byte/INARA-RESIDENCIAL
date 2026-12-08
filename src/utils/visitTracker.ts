export interface PageVisitLog {
  id: string;
  timestamp: string;
  device: 'Desktop' | 'Mobile' | 'Tablet';
  source: string;
  sectionsViewed: string[];
  durationSec: number;
}

export interface ScheduledVisit {
  id: string;
  passCode: string;
  name: string;
  phone: string;
  email: string;
  date: string;
  timeSlot: string;
  lotInterest: string;
  notes: string;
  status: 'confirmada' | 'realizada' | 'cancelada';
  createdAt: string;
}

export interface EcommerceOrderItem {
  id: string;
  title: string;
  category: string;
  priceEUR: number;
  quantity: number;
}

export interface EcommerceOrder {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  paymentMethod: 'Multicaixa Express' | 'Transferência Bancária (BAI/BFA/Standard Bank)' | 'Financiamento Standard Bank Angola';
  items: EcommerceOrderItem[];
  totalEUR: number;
  status: 'aguardando_validacao' | 'confirmado' | 'cancelado';
  createdAt: string;
}

const STORAGE_KEYS = {
  PAGE_VISITS: 'inara_page_visits_v1',
  SCHEDULED_VISITS: 'inara_scheduled_visits_v1',
  ORDERS: 'inara_ecommerce_orders_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in private browsing
  }
}

export function detectDevice(): 'Desktop' | 'Mobile' | 'Tablet' {
  if (typeof window === 'undefined') return 'Desktop';
  const w = window.innerWidth;
  if (w < 640) return 'Mobile';
  if (w < 1024) return 'Tablet';
  return 'Desktop';
}

export function getPageVisits(): PageVisitLog[] {
  return safeRead<PageVisitLog[]>(STORAGE_KEYS.PAGE_VISITS, []);
}

export function registerCurrentSessionVisit(): PageVisitLog {
  const visits = getPageVisits();
  const source =
    typeof document !== 'undefined' && document.referrer
      ? new URL(document.referrer).hostname
      : 'Acesso Direto / Link Oficial';

  const newVisit: PageVisitLog = {
    id: `vis-${Date.now()}`,
    timestamp: new Date().toISOString(),
    device: detectDevice(),
    source,
    sectionsViewed: ['hero'],
    durationSec: 0,
  };

  const updated = [newVisit, ...visits].slice(0, 120);
  safeWrite(STORAGE_KEYS.PAGE_VISITS, updated);
  return newVisit;
}

export function updateCurrentSessionVisit(
  sessionId: string,
  sectionId?: string,
  durationSec?: number
): PageVisitLog[] {
  const visits = getPageVisits();
  const updated = visits.map((v) => {
    if (v.id !== sessionId) return v;
    const nextSections =
      sectionId && !v.sectionsViewed.includes(sectionId)
        ? [...v.sectionsViewed, sectionId]
        : v.sectionsViewed;
    return {
      ...v,
      sectionsViewed: nextSections,
      durationSec: typeof durationSec === 'number' ? durationSec : v.durationSec,
    };
  });
  safeWrite(STORAGE_KEYS.PAGE_VISITS, updated);
  return updated;
}

export function clearPageVisits(): PageVisitLog[] {
  safeWrite(STORAGE_KEYS.PAGE_VISITS, []);
  return [];
}

// ── Scheduled Stand Visits ────────────────────────────────────────────────────
export function getScheduledVisits(): ScheduledVisit[] {
  return safeRead<ScheduledVisit[]>(STORAGE_KEYS.SCHEDULED_VISITS, []);
}

export function addScheduledVisit(
  input: Omit<ScheduledVisit, 'id' | 'passCode' | 'status' | 'createdAt'>
): ScheduledVisit[] {
  const list = getScheduledVisits();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const created: ScheduledVisit = {
    ...input,
    id: `stand-${Date.now()}`,
    passCode: `INARA-VIS-${randomNum}`,
    status: 'confirmada',
    createdAt: new Date().toISOString(),
  };
  const updated = [created, ...list];
  safeWrite(STORAGE_KEYS.SCHEDULED_VISITS, updated);
  return updated;
}

export function updateScheduledVisitStatus(
  id: string,
  status: ScheduledVisit['status']
): ScheduledVisit[] {
  const list = getScheduledVisits();
  const updated = list.map((v) => (v.id === id ? { ...v, status } : v));
  safeWrite(STORAGE_KEYS.SCHEDULED_VISITS, updated);
  return updated;
}

export function deleteScheduledVisit(id: string): ScheduledVisit[] {
  const list = getScheduledVisits().filter((v) => v.id !== id);
  safeWrite(STORAGE_KEYS.SCHEDULED_VISITS, list);
  return list;
}

// ── E-commerce Orders ─────────────────────────────────────────────────────────
export function getEcommerceOrders(): EcommerceOrder[] {
  return safeRead<EcommerceOrder[]>(STORAGE_KEYS.ORDERS, []);
}

export function addEcommerceOrder(
  input: Omit<EcommerceOrder, 'id' | 'orderCode' | 'status' | 'createdAt'>
): { order: EcommerceOrder; orders: EcommerceOrder[] } {
  const list = getEcommerceOrders();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const order: EcommerceOrder = {
    ...input,
    id: `ord-${Date.now()}`,
    orderCode: `INARA-PED-${randomNum}`,
    status: 'aguardando_validacao',
    createdAt: new Date().toISOString(),
  };
  const updated = [order, ...list];
  safeWrite(STORAGE_KEYS.ORDERS, updated);
  return { order, orders: updated };
}

export function updateEcommerceOrderStatus(
  id: string,
  status: EcommerceOrder['status']
): EcommerceOrder[] {
  const list = getEcommerceOrders();
  const updated = list.map((o) => (o.id === id ? { ...o, status } : o));
  safeWrite(STORAGE_KEYS.ORDERS, updated);
  return updated;
}

export function exportVisitsToCSV(visits: PageVisitLog[]): void {
  const headers = ['ID', 'Data/Hora', 'Dispositivo', 'Origem', 'Secções Vistas', 'Duração (s)'];
  const rows = visits.map((v) => [
    v.id,
    new Date(v.timestamp).toLocaleString('pt-PT'),
    v.device,
    v.source,
    v.sectionsViewed.join(' | '),
    String(v.durationSec),
  ]);
  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [headers, ...rows].map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `relatorio-visitas-inara-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
