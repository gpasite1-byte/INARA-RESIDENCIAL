// ==============================================================================
// INARA RESIDENCIAL TALATONA — Integrações (Supabase, UTM, GA4, Meta Pixel, CRM)
// ==============================================================================

export interface UTMParams {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  utm_content: string;
  referrer: string;
  landing_url: string;
}

export type LeadStatus =
  | 'novo'
  | 'contactado'
  | 'visita_agendada'
  | 'proposta'
  | 'convertido'
  | 'arquivado';

export interface LeadRecord {
  id: string;
  passCode: string;
  fullName: string;
  phone: string;
  email: string;
  interest: string;
  preferredDate?: string;
  timeSlot?: string;
  message: string;
  consentAccepted: boolean;
  isVisitRequest: boolean;
  status: LeadStatus;
  createdAt: string;
  utm: UTMParams;
  syncStatus: 'supabase_ok' | 'local_queue';
}

const LEADS_STORAGE_KEY = 'inara_crm_leads_v2';
const DUPLICATE_GUARD_KEY = 'inara_last_submission_hash';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function captureUTMParams(): UTMParams {
  if (typeof window === 'undefined') {
    return {
      utm_source: 'direto',
      utm_medium: 'organico',
      utm_campaign: 'institucional',
      utm_term: '',
      utm_content: '',
      referrer: 'Acesso Direto',
      landing_url: '',
    };
  }

  const params = new URLSearchParams(window.location.search);
  const rawReferrer = document.referrer;
  let refHost = 'Acesso Direto';
  try {
    if (rawReferrer) refHost = new URL(rawReferrer).hostname;
  } catch {
    refHost = rawReferrer || 'Acesso Direto';
  }

  return {
    utm_source: params.get('utm_source') || (rawReferrer ? refHost : 'direto'),
    utm_medium: params.get('utm_medium') || (rawReferrer ? 'referral' : 'organico'),
    utm_campaign: params.get('utm_campaign') || 'lancamento_talatona',
    utm_term: params.get('utm_term') || '',
    utm_content: params.get('utm_content') || '',
    referrer: refHost,
    landing_url: window.location.href,
  };
}

const firedLeadEventIds = new Set<string>();

// Track custom events to Google Analytics 4 & Meta Pixel safely
export function trackMarketingEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>,
  eventId?: string
): void {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', eventName, params || {});
    }
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      const fbEventMap: Record<string, string> = {
        generate_lead: 'Lead',
        schedule_visit: 'Lead',
        add_to_cart: 'AddToCart',
        begin_checkout: 'InitiateCheckout',
        purchase_request: 'Purchase',
        whatsapp_click: 'Contact',
      };
      const fbName = fbEventMap[eventName] || 'CustomEvent';

      // Prevent duplicate Meta Pixel Lead events for the same registration
      if (fbName === 'Lead' && eventId) {
        if (firedLeadEventIds.has(eventId)) return;
        firedLeadEventIds.add(eventId);
        window.fbq('track', 'Lead', params || {}, { eventID: eventId });
        return;
      }

      window.fbq('track', fbName, params || {});
    }
  } catch {
    // Non-blocking analytics
  }
}

export function initAnalyticsScripts(): void {
  if (typeof window === 'undefined') return;
  const gaId = import.meta.env.VITE_GA4_MEASUREMENT_ID as string | undefined;
  const pixelId = import.meta.env.VITE_META_PIXEL_ID as string | undefined;

  if (gaId && !document.getElementById('inara-ga4-script')) {
    const script = document.createElement('script');
    script.id = 'inara-ga4-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId);
  }

  if (pixelId && typeof window.fbq !== 'function' && !document.getElementById('inara-meta-pixel')) {
    const script = document.createElement('script');
    script.id = 'inara-meta-pixel';
    script.textContent = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId.replace(/[^0-9]/g, '')}');fbq('track','PageView');`;
    document.head.appendChild(script);
  }
}

export function getLeads(): LeadRecord[] {
  try {
    const raw = localStorage.getItem(LEADS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LeadRecord[]) : [];
  } catch {
    return [];
  }
}

function saveLeads(leads: LeadRecord[]): boolean {
  try {
    localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads));
    return true;
  } catch {
    return false;
  }
}

export function isDuplicateSubmission(email: string, phone: string, interest: string): boolean {
  try {
    const signature = `${email.trim().toLowerCase()}|${phone.replace(/\D/g, '')}|${interest}`;
    const raw = sessionStorage.getItem(DUPLICATE_GUARD_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { signature: string; ts: number };
    // Block accidental identical submissions within 2 minutes
    return parsed.signature === signature && Date.now() - parsed.ts < 120000;
  } catch {
    return false;
  }
}

function recordSubmissionHash(email: string, phone: string, interest: string): void {
  try {
    const signature = `${email.trim().toLowerCase()}|${phone.replace(/\D/g, '')}|${interest}`;
    sessionStorage.setItem(
      DUPLICATE_GUARD_KEY,
      JSON.stringify({ signature, ts: Date.now() })
    );
  } catch {
    // Ignore
  }
}

function generateUniquePassCode(
  isVisitRequest: boolean,
  existingLeads: LeadRecord[]
): string {
  const prefix = isVisitRequest ? 'INARA-VIS' : 'INARA-LED';
  const used = new Set(existingLeads.map((l) => l.passCode));

  for (let attempt = 0; attempt < 10; attempt++) {
    const timePart = Date.now().toString(36).toUpperCase().slice(-4);
    let randPart = '';
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const bytes = new Uint8Array(2);
      crypto.getRandomValues(bytes);
      randPart = Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
    } else {
      randPart = Math.floor(1000 + Math.random() * 9000).toString();
    }
    const candidate = `${prefix}-${timePart}${randPart}`;
    if (!used.has(candidate)) {
      return candidate;
    }
  }
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

export function trackMetaPixelLead(lead: LeadRecord): boolean {
  try {
    if (!lead || !lead.passCode) return false;
    if (firedLeadEventIds.has(lead.passCode)) return false;
    firedLeadEventIds.add(lead.passCode);

    const payload = {
      content_name: lead.interest,
      content_category: 'INARA Residencial Talatona',
      utm_source: lead.utm.utm_source,
      utm_campaign: lead.utm.utm_campaign,
    };

    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', payload);
    }

    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq('track', 'Lead', payload, { eventID: lead.passCode });
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function submitLeadToSupabaseAndCRM(input: {
  fullName: string;
  phone: string;
  email: string;
  interest: string;
  preferredDate?: string;
  timeSlot?: string;
  message: string;
  consentAccepted: boolean;
  isVisitRequest: boolean;
}): Promise<{ lead: LeadRecord; allLeads: LeadRecord[]; persisted: boolean }> {
  const utm = captureUTMParams();
  const existing = getLeads();
  const passCode = generateUniquePassCode(input.isVisitRequest, existing);
  const createdAt = new Date().toISOString();

  let syncStatus: 'supabase_ok' | 'local_queue' = 'local_queue';

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  const crmWebhook = import.meta.env.VITE_CRM_WEBHOOK_URL as string | undefined;

  const dbPayload = {
    pass_code: passCode,
    full_name: input.fullName.trim(),
    phone: input.phone.trim(),
    email: input.email.trim().toLowerCase(),
    interest: input.interest,
    preferred_date: input.preferredDate || null,
    time_slot: input.timeSlot || null,
    message: input.message.trim(),
    consent_accepted: input.consentAccepted,
    is_visit_request: input.isVisitRequest,
    utm_source: utm.utm_source,
    utm_medium: utm.utm_medium,
    utm_campaign: utm.utm_campaign,
    utm_term: utm.utm_term,
    utm_content: utm.utm_content,
    referrer: utm.referrer,
    created_at: createdAt,
  };

  // 1. Supabase REST API Insert (protected by RLS policies on table `inara_leads`)
  if (supabaseUrl && supabaseAnonKey) {
    const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/inara_leads`;
    const headers = {
      'Content-Type': 'application/json',
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
      Prefer: 'return=minimal',
    };
    try {
      let response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(dbPayload),
      });

      // Fallback if the existing Supabase table does not yet include the `pass_code` column
      if (!response.ok && response.status === 400) {
        const { pass_code: _omit, ...corePayload } = dbPayload;
        response = await fetch(endpoint, {
          method: 'POST',
          headers,
          body: JSON.stringify(corePayload),
        });
      }

      if (response.ok) {
        syncStatus = 'supabase_ok';
      }
    } catch {
      // Gracefully falls back to local queue so no lead is ever lost
    }
  }

  // 2. Optional CRM Commercial Webhook
  if (crmWebhook) {
    try {
      await fetch(crmWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dbPayload),
      });
    } catch {
      // Non-blocking CRM forward
    }
  }

  const lead: LeadRecord = {
    id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    passCode,
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    email: input.email.trim().toLowerCase(),
    interest: input.interest,
    preferredDate: input.preferredDate,
    timeSlot: input.timeSlot,
    message: input.message.trim(),
    consentAccepted: input.consentAccepted,
    isVisitRequest: input.isVisitRequest,
    status: input.isVisitRequest ? 'visita_agendada' : 'novo',
    createdAt,
    utm,
    syncStatus,
  };

  recordSubmissionHash(input.email, input.phone, input.interest);
  const allLeads = [lead, ...existing];
  const savedLocally = saveLeads(allLeads);

  // Confirm database persistence before allowing the form success handler to fire Meta Pixel Lead
  const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
  const persisted = supabaseConfigured ? syncStatus === 'supabase_ok' : savedLocally;

  return { lead, allLeads, persisted };
}

export function updateLeadStatus(id: string, status: LeadStatus): LeadRecord[] {
  const updated = getLeads().map((l) => (l.id === id ? { ...l, status } : l));
  saveLeads(updated);
  return updated;
}

export function deleteLeadRecord(id: string): LeadRecord[] {
  const updated = getLeads().filter((l) => l.id !== id);
  saveLeads(updated);
  return updated;
}

export function exportLeadsToCSV(leads: LeadRecord[]): void {
  const headers = [
    'Código',
    'Data/Hora',
    'Nome Completo',
    'Telefone',
    'E-mail',
    'Interesse',
    'Pedido de Visita',
    'Data Visita',
    'Estado',
    'Origem (UTM Source)',
    'Campanha (UTM Campaign)',
    'Sincronização',
    'Mensagem',
  ];
  const rows = leads.map((l) => [
    l.passCode,
    new Date(l.createdAt).toLocaleString('pt-PT'),
    l.fullName,
    l.phone,
    l.email,
    l.interest,
    l.isVisitRequest ? 'Sim' : 'Não',
    l.preferredDate || '-',
    l.status,
    l.utm.utm_source,
    l.utm.utm_campaign,
    l.syncStatus === 'supabase_ok' ? 'Supabase' : 'Fila Local',
    l.message,
  ]);
  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
  const link = document.createElement('a');
  link.setAttribute('href', encodeURI(csvContent));
  link.setAttribute(
    'download',
    `leads-inara-talatona-${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
