import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  CalendarCheck,
  Clock,
  Download,
  Eye,
  Lock,
  LogOut,
  Monitor,
  Smartphone,
  Tablet,
  Trash2,
  ShoppingBag,
  X,
  Users,
  Filter,
  ShieldCheck,
} from 'lucide-react';
import {
  EcommerceOrder,
  PageVisitLog,
  exportVisitsToCSV,
} from '../utils/visitTracker';
import {
  LeadRecord,
  LeadStatus,
  exportLeadsToCSV,
} from '../lib/supabaseLeadService';

interface VisitControlDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  pageVisits: PageVisitLog[];
  currentSessionDuration: number;
  leads: LeadRecord[];
  orders: EcommerceOrder[];
  onClearPageVisits: () => void;
  onUpdateLeadStatus: (id: string, status: LeadStatus) => void;
  onDeleteLead: (id: string) => void;
  onUpdateOrderStatus: (id: string, status: EcommerceOrder['status']) => void;
}

const SECTION_LABELS: Record<string, string> = {
  hero: 'Hero Principal',
  institucional: 'Apresentação Institucional',
  diferenciais: 'Diferenciais Arquitetónicos',
  galeria: 'Galeria Fotográfica & Vídeo',
  plantas: 'Tipologias & Plantas T4',
  ecommerce: 'E-commerce & Serviços',
  localizacao: 'Localização & Google Maps',
  agendar: 'Formulário de Visitas / Leads',
};

const LEAD_STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: 'novo', label: 'Novo' },
  { value: 'contactado', label: 'Contactado' },
  { value: 'visita_agendada', label: 'Visita Agendada' },
  { value: 'proposta', label: 'Proposta Enviada' },
  { value: 'convertido', label: 'Convertido' },
  { value: 'arquivado', label: 'Arquivado' },
];

export const VisitControlDashboard: React.FC<VisitControlDashboardProps> = ({
  isOpen,
  onClose,
  pageVisits,
  currentSessionDuration,
  leads,
  orders,
  onClearPageVisits,
  onUpdateLeadStatus,
  onDeleteLead,
  onUpdateOrderStatus,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('inara_admin_auth') === '1';
    } catch {
      return false;
    }
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'leads' | 'trafego' | 'pedidos'>('leads');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [onlyVisitsFilter, setOnlyVisitsFilter] = useState<boolean>(false);

  if (!isOpen) return null;

  const expectedPasscode =
    (import.meta.env.VITE_ADMIN_PASSCODE as string | undefined) || 'INARA2026';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim() === expectedPasscode) {
      setIsAuthenticated(true);
      setAuthError('');
      try {
        sessionStorage.setItem('inara_admin_auth', '1');
      } catch {
        // Ignore
      }
    } else {
      setAuthError('Código de acesso inválido. Verifique com a Direcção Comercial.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPasscodeInput('');
    try {
      sessionStorage.removeItem('inara_admin_auth');
    } catch {
      // Ignore
    }
  };

  const totalVisits = pageVisits.length;
  const avgDuration =
    totalVisits > 0
      ? Math.round(pageVisits.reduce((acc, v) => acc + v.durationSec, 0) / totalVisits)
      : 0;

  const uniqueSources = Array.from(
    new Set(leads.map((l) => l.utm.utm_source).filter(Boolean))
  );

  const filteredLeads = leads.filter((l) => {
    const matchSource = sourceFilter === 'all' || l.utm.utm_source === sourceFilter;
    const matchVisit = !onlyVisitsFilter || l.isVisitRequest;
    return matchSource && matchVisit;
  });

  const sectionCounts: Record<string, number> = {};
  Object.keys(SECTION_LABELS).forEach((k) => {
    sectionCounts[k] = 0;
  });
  pageVisits.forEach((v) => {
    v.sectionsViewed.forEach((sec) => {
      sectionCounts[sec] = (sectionCounts[sec] || 0) + 1;
    });
  });

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#0F1724]/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-[#E8E7E2] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-5 bg-[#0F1724] text-white flex items-center justify-between gap-4 border-b border-[#C49A5C]/25">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#C49A5C]" />
            </div>
            <div>
              <span className="text-[10px] font-mono-spec uppercase tracking-widest text-[#C49A5C] font-bold block">
                ÁREA PROTEGIDA • CRM &amp; AUTOCONTROLO
              </span>
              <h3 className="text-base sm:text-lg font-bold tracking-tight">
                Painel Administrativo — INARA Residencial Talatona
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Fechar painel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate (Spec §5: Área Protegida) */}
        {!isAuthenticated ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-5 bg-[#F8F8F6]">
            <div className="w-14 h-14 rounded-2xl bg-[#0F1724] text-[#C49A5C] flex items-center justify-center shadow-lg">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1 max-w-sm">
              <h4 className="text-lg font-bold text-[#0F1724]">
                Acesso Restrito à Equipa Comercial
              </h4>
              <p className="text-xs text-[#5A6577] leading-relaxed">
                Introduza o código de autorização para consultar leads, filtrar origens UTM, atualizar estados, gerir visitas e exportar relatórios.
              </p>
            </div>

            <form onSubmit={handleLogin} className="w-full max-w-xs space-y-3">
              <input
                type="password"
                required
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Código de acesso"
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE0E6] text-center font-mono-spec text-sm focus:outline-none focus:border-[#0F1724]"
              />
              {authError && (
                <p className="text-xs text-red-600 font-medium">{authError}</p>
              )}
              <button
                type="submit"
                className="btn-sheen w-full py-3 rounded-full bg-[#0F1724] hover:bg-[#1B2638] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Desbloquear Painel
              </button>
              <p className="text-[11px] text-[#8A94A6]">
                Ambiente local de revisão: <code className="font-mono-spec text-[#0F1724]">INARA2026</code>
              </p>
            </form>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="px-6 py-3.5 bg-[#F8F8F6] border-b border-[#E8E7E2] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('leads')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                    activeTab === 'leads'
                      ? 'bg-[#0F1724] text-white shadow-xs'
                      : 'bg-white text-[#475569] border border-[#E8E7E2] hover:border-[#C49A5C]'
                  }`}
                >
                  <CalendarCheck className="w-3.5 h-3.5 text-[#C49A5C]" />
                  <span>Leads &amp; Visitas ({leads.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('trafego')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                    activeTab === 'trafego'
                      ? 'bg-[#0F1724] text-white shadow-xs'
                      : 'bg-white text-[#475569] border border-[#E8E7E2] hover:border-[#C49A5C]'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5 text-[#C49A5C]" />
                  <span>Tráfego na Página ({totalVisits})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('pedidos')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                    activeTab === 'pedidos'
                      ? 'bg-[#0F1724] text-white shadow-xs'
                      : 'bg-white text-[#475569] border border-[#E8E7E2] hover:border-[#C49A5C]'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#C49A5C]" />
                  <span>Pedidos E-commerce ({orders.length})</span>
                </button>
              </div>

              {activeTab === 'leads' && (
                <button
                  type="button"
                  onClick={() => exportLeadsToCSV(filteredLeads)}
                  disabled={filteredLeads.length === 0}
                  className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exportar Leads CSV</span>
                </button>
              )}

              {activeTab === 'trafego' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => exportVisitsToCSV(pageVisits)}
                    disabled={pageVisits.length === 0}
                    className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Exportar CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClearPageVisits}
                    disabled={pageVisits.length === 0}
                    className="px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-40 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Limpar</span>
                  </button>
                </div>
              )}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* TAB 1: LEADS & VISITS CRM */}
              {activeTab === 'leads' && (
                <div className="space-y-4">
                  {/* Filters */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F8F8F6] border border-[#E8E7E2]">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="flex items-center gap-1.5 font-bold text-[#0F1724]">
                        <Filter className="w-3.5 h-3.5 text-[#C49A5C]" />
                        Filtrar por origem:
                      </span>
                      <select
                        value={sourceFilter}
                        onChange={(e) => setSourceFilter(e.target.value)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-[#DCE0E6] text-xs font-semibold text-[#0F1724]"
                      >
                        <option value="all">Todas as Origens ({leads.length})</option>
                        {uniqueSources.map((src) => (
                          <option key={src} value={src}>
                            {src}
                          </option>
                        ))}
                      </select>

                      <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-[#475569]">
                        <input
                          type="checkbox"
                          checked={onlyVisitsFilter}
                          onChange={(e) => setOnlyVisitsFilter(e.target.checked)}
                          className="accent-[#0F1724]"
                        />
                        <span>Apenas Pedidos de Visita</span>
                      </label>
                    </div>

                    <span className="text-[11px] font-mono-spec text-[#5A6577]">
                      {filteredLeads.length} registos encontrados
                    </span>
                  </div>

                  {filteredLeads.length === 0 ? (
                    <div className="py-12 text-center space-y-2">
                      <Users className="w-10 h-10 text-slate-300 mx-auto" />
                      <h4 className="text-sm font-bold text-[#0F1724]">
                        Sem leads registados para este filtro
                      </h4>
                      <p className="text-xs text-[#5A6577]">
                        Os contactos submetidos no formulário da Landing Page aparecem aqui automaticamente com origem UTM e estado.
                      </p>
                    </div>
                  ) : (
                    filteredLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className="p-5 rounded-2xl bg-[#F8F8F6] border border-[#E8E7E2] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#0F1724] text-[#C49A5C] font-mono-spec text-[11px] font-bold">
                              {lead.passCode}
                            </span>
                            {lead.isVisitRequest && (
                              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider">
                                Pedido de Visita
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-full bg-white border border-[#E8E7E2] text-[10px] font-mono-spec text-[#5A6577]">
                              Origem: {lead.utm.utm_source} / {lead.utm.utm_campaign}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                lead.syncStatus === 'supabase_ok'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {lead.syncStatus === 'supabase_ok' ? 'Supabase OK' : 'Registo Local'}
                            </span>
                          </div>

                          <h4 className="text-sm font-bold text-[#0F1724]">
                            {lead.fullName} •{' '}
                            <span className="font-mono-spec text-[#5A6577]">{lead.phone}</span> •{' '}
                            <span className="text-[#5A6577] font-normal">{lead.email}</span>
                          </h4>
                          <p className="text-xs text-[#475569]">
                            Interesse: <strong>{lead.interest}</strong>
                            {lead.preferredDate && (
                              <>
                                {' '}• Data: <strong>{lead.preferredDate}</strong> ({lead.timeSlot})
                              </>
                            )}
                          </p>
                          {lead.message && (
                            <p className="text-xs text-[#5A6577] italic">"{lead.message}"</p>
                          )}
                          <span className="block text-[10px] font-mono-spec text-[#8A94A6]">
                            Registado em {new Date(lead.createdAt).toLocaleString('pt-PT')}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            value={lead.status}
                            onChange={(e) =>
                              onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)
                            }
                            aria-label="Estado do contacto"
                            className="px-3 py-2 rounded-xl bg-white border border-[#DCE0E6] text-xs font-bold text-[#0F1724] cursor-pointer"
                          >
                            {LEAD_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => onDeleteLead(lead.id)}
                            className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                            aria-label="Remover registo"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 2: PAGE TRAFFIC */}
              {activeTab === 'trafego' && (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 rounded-2xl bg-[#F8F8F6] border border-[#E8E7E2]">
                      <div className="flex items-center justify-between text-[#9B773E] mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider">
                          Visitas na Página
                        </span>
                        <Eye className="w-4 h-4" />
                      </div>
                      <strong className="text-2xl font-bold text-[#0F1724] font-mono-spec">
                        {totalVisits}
                      </strong>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F8F8F6] border border-[#E8E7E2]">
                      <div className="flex items-center justify-between text-emerald-700 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider">
                          Sessão Atual
                        </span>
                        <Clock className="w-4 h-4" />
                      </div>
                      <strong className="text-2xl font-bold text-[#0F1724] font-mono-spec">
                        {formatSeconds(currentSessionDuration)}
                      </strong>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F8F8F6] border border-[#E8E7E2]">
                      <div className="flex items-center justify-between text-[#0F1724] mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider">
                          Tempo Médio
                        </span>
                        <Activity className="w-4 h-4" />
                      </div>
                      <strong className="text-2xl font-bold text-[#0F1724] font-mono-spec">
                        {formatSeconds(avgDuration)}
                      </strong>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F8F8F6] border border-[#E8E7E2]">
                      <div className="flex items-center justify-between text-[#0F1724] mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider">
                          Dispositivos
                        </span>
                        <Monitor className="w-4 h-4" />
                      </div>
                      <div className="flex items-center gap-3 text-xs font-mono-spec font-bold text-[#0F1724] pt-1">
                        <span className="flex items-center gap-1">
                          <Monitor className="w-3.5 h-3.5 text-[#C49A5C]" />
                          {pageVisits.filter((v) => v.device === 'Desktop').length}
                        </span>
                        <span className="flex items-center gap-1">
                          <Smartphone className="w-3.5 h-3.5 text-[#C49A5C]" />
                          {pageVisits.filter((v) => v.device === 'Mobile').length}
                        </span>
                        <span className="flex items-center gap-1">
                          <Tablet className="w-3.5 h-3.5 text-[#C49A5C]" />
                          {pageVisits.filter((v) => v.device === 'Tablet').length}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-[#E8E7E2] space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F1724]">
                      Secções Mais Visitadas
                    </h4>
                    {Object.entries(SECTION_LABELS).map(([key, label]) => {
                      const count = sectionCounts[key] || 0;
                      const pct = totalVisits > 0 ? Math.round((count / totalVisits) * 100) : 0;
                      return (
                        <div key={key} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-[#475569]">{label}</span>
                            <span className="font-mono-spec text-[#5A6577]">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-[#F8F8F6] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#0F1724] transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* TAB 3: E-COMMERCE ORDERS */}
              {activeTab === 'pedidos' && (
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <div className="py-12 text-center space-y-2">
                      <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
                      <h4 className="text-sm font-bold text-[#0F1724]">
                        Nenhum pedido E-commerce registado ainda
                      </h4>
                    </div>
                  ) : (
                    orders.map((order) => (
                      <div
                        key={order.id}
                        className="p-5 rounded-2xl bg-[#F8F8F6] border border-[#E8E7E2] space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#0F1724] text-[#C49A5C] font-mono-spec text-[11px] font-bold">
                              {order.orderCode}
                            </span>
                            <span className="text-xs font-bold text-[#0F1724]">
                              {order.customerName} • {order.customerPhone}
                            </span>
                          </div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9B773E]">
                            {order.status.replace('_', ' ')}
                          </span>
                        </div>
                        <ul className="text-xs text-[#475569] space-y-1 bg-white p-3 rounded-xl border border-[#E8E7E2]">
                          {order.items.map((item) => (
                            <li key={item.id}>
                              • {item.quantity}x {item.title}
                            </li>
                          ))}
                        </ul>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus(order.id, 'confirmado')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus(order.id, 'cancelado')}
                            className="px-3 py-1.5 rounded-xl border border-[#DCE0E6] bg-white text-[#475569] text-xs font-bold cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
