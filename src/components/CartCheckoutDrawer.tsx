import React, { useState } from 'react';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  CreditCard,
  Landmark,
  ShieldCheck,
  MessageCircle,
  ArrowRight,
} from 'lucide-react';
import {
  EcommerceOrder,
  EcommerceOrderItem,
} from '../utils/visitTracker';
import { trackMarketingEvent } from '../lib/supabaseLeadService';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: EcommerceOrderItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onCompleteOrder: (payload: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    paymentMethod: EcommerceOrder['paymentMethod'];
  }) => EcommerceOrder;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onCompleteOrder,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [paymentMethod, setPaymentMethod] =
    useState<EcommerceOrder['paymentMethod']>('Financiamento Standard Bank Angola');
  const [confirmedOrder, setConfirmedOrder] = useState<EcommerceOrder | null>(null);

  if (!isOpen) return null;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentChecked) return;
    const order = onCompleteOrder({
      customerName,
      customerPhone,
      customerEmail,
      paymentMethod,
    });
    trackMarketingEvent('purchase_request', {
      order_code: order.orderCode,
      items_count: order.items.length,
      payment_method: order.paymentMethod,
    });
    setConfirmedOrder(order);
    setStep('success');
  };

  const handleClose = () => {
    if (step === 'success') {
      setStep('cart');
      setConfirmedOrder(null);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setConsentChecked(false);
    }
    onClose();
  };

  const buildWhatsAppLink = (order: EcommerceOrder) => {
    const itemsList = order.items
      .map((i) => `- ${i.quantity}x ${i.title}`)
      .join('%0A');
    const text = `Olá! Submeti um pedido de reserva/serviços no site do INARA Residencial Talatona.%0A%0ACódigo: ${order.orderCode}%0ACliente: ${order.customerName}%0ATelefone: ${order.customerPhone}%0AModalidade: ${order.paymentMethod}%0A%0AServiços selecionados:%0A${itemsList}`;
    return `https://wa.me/244931943828?text=${text}`;
  };

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 bg-[#0F1724]/75 backdrop-blur-sm flex justify-end animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col border-l border-[#E8E7E2]"
      >
        {/* Header */}
        <div className="px-6 py-5 bg-[#0F1724] text-white flex items-center justify-between border-b border-[#C49A5C]/25">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-[#C49A5C]" />
            </div>
            <div>
              <span className="text-[10px] font-mono-spec uppercase tracking-widest text-[#C49A5C] font-bold block">
                E-COMMERCE INTEGRADO INARA
              </span>
              <h3 className="text-base font-bold">
                {step === 'cart' && 'Pedido de Reserva & Serviços'}
                {step === 'checkout' && 'Confirmar Dados & Modalidade'}
                {step === 'success' && 'Pedido Registado'}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Fechar carrinho"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#F8F8F6] border border-[#E8E7E2] text-[#0F1724] flex items-center justify-center">
                    <ShoppingBag className="w-7 h-7 text-[#C49A5C]" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-[#0F1724]">
                      O seu pedido está vazio
                    </h4>
                    <p className="text-xs text-[#5A6577] max-w-xs mx-auto">
                      Adicione uma pré-reserva de Moradia T4 Duplex ou serviços integrados para solicitar a sua proposta formal personalizada.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-5 py-2.5 rounded-full bg-[#0F1724] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    Explorar Serviços
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl bg-[#F8F8F6] border border-[#E8E7E2] flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#9B773E] block">
                            {item.category}
                          </span>
                          <h4 className="text-sm font-bold text-[#0F1724] leading-snug">
                            {item.title}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          aria-label="Remover item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#E8E7E2]">
                        <div className="flex items-center gap-2 bg-white border border-[#E8E7E2] rounded-full px-2 py-1">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            className="p-1 text-slate-600 hover:text-[#0F1724] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold w-5 text-center font-mono-spec">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            className="p-1 text-slate-600 hover:text-[#0F1724] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-xs font-bold text-[#0F1724]">
                          Proposta Oficial
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="inara-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F8F8F6] border border-[#E8E7E2] text-xs text-[#475569]">
                <strong className="text-[#0F1724] block uppercase tracking-wider text-[11px]">
                  Resumo ({items.length} {items.length === 1 ? 'item selecionado' : 'itens selecionados'})
                </strong>
                <p className="mt-1">
                  A nossa equipa comercial confirmará disponibilidade e proposta formal com base nos serviços escolhidos.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex: Eng. Manuel Domingos"
                    className="w-full px-4 py-3 rounded-xl border border-[#DCE0E6] text-sm focus:outline-none focus:border-[#0F1724]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1">
                      Telefone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+244 9..."
                      className="w-full px-4 py-3 rounded-xl border border-[#DCE0E6] text-sm focus:outline-none focus:border-[#0F1724]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1">
                      E-mail *
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="cliente@email.com"
                      className="w-full px-4 py-3 rounded-xl border border-[#DCE0E6] text-sm focus:outline-none focus:border-[#0F1724]"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Modalities */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#475569]">
                  Modalidade Preferencial
                </label>

                {(
                  [
                    {
                      id: 'Financiamento Standard Bank Angola',
                      desc: 'Integração direta com crédito à habitação Standard Bank',
                      icon: Landmark,
                    },
                    {
                      id: 'Transferência Bancária (BAI/BFA/Standard Bank)',
                      desc: 'Pagamento direto via conta oficial Finest Investment Partners',
                      icon: ShieldCheck,
                    },
                    {
                      id: 'Multicaixa Express',
                      desc: 'Referência comercial emitida após validação documental',
                      icon: CreditCard,
                    },
                  ] as const
                ).map((method) => {
                  const Icon = method.icon;
                  const active = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                        active
                          ? 'border-[#0F1724] bg-[#F8F8F6] shadow-xs'
                          : 'border-[#E8E7E2] hover:border-[#C49A5C]'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          active ? 'text-[#C49A5C]' : 'text-slate-400'
                        }`}
                      />
                      <div>
                        <strong className="text-xs font-bold text-[#0F1724] block">
                          {method.id}
                        </strong>
                        <span className="text-[11px] text-[#5A6577]">{method.desc}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <label className="flex items-start gap-2.5 text-[11.5px] text-[#475569] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  required
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 accent-[#0F1724]"
                />
                <span>
                  Autorizo o tratamento dos meus dados pessoais pela <strong>Finest Investment Partners</strong> exclusivamente para resposta comercial a este pedido.
                </span>
              </label>
            </form>
          )}

          {step === 'success' && confirmedOrder && (
            <div className="py-6 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <span className="inline-block px-3 py-1 rounded-full bg-[#F8F8F6] border border-[#E8E7E2] text-[#0F1724] font-mono-spec text-xs font-bold">
                  {confirmedOrder.orderCode}
                </span>
                <h4 className="text-lg font-bold text-[#0F1724] pt-1">
                  Pedido Comercial Registado
                </h4>
                <p className="text-xs text-[#5A6577] max-w-sm mx-auto leading-relaxed">
                  O seu pedido foi guardado no painel comercial. Pode agilizar o atendimento enviando o resumo diretamente para o WhatsApp Business da equipa INARA.
                </p>
              </div>

              <a
                href={buildWhatsAppLink(confirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enviar para WhatsApp Business</span>
              </a>
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'cart' && items.length > 0 && (
          <div className="p-6 bg-[#F8F8F6] border-t border-[#E8E7E2] space-y-3">
            <button
              type="button"
              onClick={() => {
                trackMarketingEvent('begin_checkout', { items_count: items.length });
                setStep('checkout');
              }}
              className="btn-sheen w-full py-3.5 rounded-full bg-[#0F1724] hover:bg-[#1B2638] text-white font-semibold text-xs uppercase tracking-widest shadow cursor-pointer flex items-center justify-center gap-2 transition-all"
            >
              <span>Continuar para Pedido</span>
              <ArrowRight className="w-4 h-4 text-[#C49A5C]" />
            </button>
          </div>
        )}

        {step === 'checkout' && (
          <div className="p-6 bg-[#F8F8F6] border-t border-[#E8E7E2] flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStep('cart')}
              className="px-5 py-3.5 rounded-full border border-[#DCE0E6] bg-white text-[#0F1724] font-semibold text-xs uppercase tracking-wider cursor-pointer"
            >
              Voltar
            </button>
            <button
              type="submit"
              form="inara-checkout-form"
              className="btn-sheen flex-1 py-3.5 rounded-full bg-[#0F1724] hover:bg-[#1B2638] text-white font-semibold text-xs uppercase tracking-widest shadow cursor-pointer"
            >
              Confirmar Pedido Comercial
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
