import React, { useState } from 'react';
import {
  ShoppingBag,
  Plus,
  Check,
  Sliders,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { ECOMMERCE_SERVICES, EcommerceService } from '../data/ecommerceData';
import { EcommerceOrderItem } from '../utils/visitTracker';
import { trackMarketingEvent } from '../lib/supabaseLeadService';

interface InaraEcommerceSectionProps {
  cartItems: EcommerceOrderItem[];
  onAddToCart: (item: EcommerceOrderItem) => void;
  onOpenCart: () => void;
}

export const InaraEcommerceSection: React.FC<InaraEcommerceSectionProps> = ({
  cartItems,
  onAddToCart,
  onOpenCart,
}) => {
  const [serviceFilter, setServiceFilter] = useState<string>('all');

  const filteredServices =
    serviceFilter === 'all'
      ? ECOMMERCE_SERVICES
      : ECOMMERCE_SERVICES.filter((s) => s.category === serviceFilter);

  const isInCart = (id: string) => cartItems.some((item) => item.id === id);

  const handleAddService = (service: EcommerceService) => {
    onAddToCart({
      id: service.id,
      title: service.name,
      category: service.categoryLabel,
      priceEUR: 0, // Valores oficiais confirmados mediante proposta comercial da Direcção
      quantity: 1,
    });
    trackMarketingEvent('add_to_cart', {
      item_id: service.code,
      item_name: service.name,
      category: service.categoryLabel,
    });
  };

  const totalCartItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <section
      id="ecommerce"
      data-reveal
      className="reveal-section py-20 sm:py-28 bg-[#F8F8F6] border-y border-[#E8E7E2]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-10">
        {/* Minimalist Header matching the attached design */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9B773E]">
              <ShoppingBag className="w-3.5 h-3.5 text-[#C49A5C]" />
              E-COMMERCE IMOBILIÁRIO &amp; SERVIÇOS INTEGRADOS
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0F1724] tracking-tight leading-tight">
              Reservas &amp; Serviços Integrados
            </h2>
            <p className="text-sm text-[#5A6577] leading-relaxed">
              Selecione a pré-reserva da sua Moradia T4 Duplex ou adicione serviços complementares de personalização, autonomia energética, decoração e assessoria Standard Bank ao seu pedido comercial.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs text-[#5A6577] bg-white px-3.5 py-2 rounded-full border border-[#E8E7E2]">
              <Sliders className="w-3.5 h-3.5 text-[#C49A5C]" />
              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                aria-label="Filtrar serviços"
                className="bg-transparent text-xs font-semibold text-[#0F1724] focus:outline-none cursor-pointer"
              >
                <option value="all">Todos os Serviços ({ECOMMERCE_SERVICES.length})</option>
                <option value="reserva">Pré-Reserva de Moradia</option>
                <option value="acabamentos">Acabamentos em Obra</option>
                <option value="energia">Solar &amp; Smart Home</option>
                <option value="decoracao">Decoração Chave na Mão</option>
                <option value="assessoria">Assessoria Standard Bank</option>
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              className="btn-sheen px-4 py-2.5 rounded-full bg-[#0F1724] hover:bg-[#1B2638] text-white text-xs font-semibold shadow-sm cursor-pointer flex items-center gap-2 transition-all"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#C49A5C]" />
              <span>Meu Pedido</span>
              <span className="px-2 py-0.5 rounded-full bg-[#C49A5C] text-[#0F1724] font-bold text-[11px]">
                {totalCartItems}
              </span>
            </button>
          </div>
        </div>

        {/* 3x2 Clean Minimalist Cards Grid (Exact Reference Layout) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => {
            const added = isInCart(service.id);
            const isCampaignImage = service.image.includes('/campaign/');

            return (
              <div
                key={service.id}
                className="group rounded-2xl overflow-hidden bg-white border border-[#E8E7E2] hover:border-[#C49A5C]/70 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                {/* Card Image */}
                <div className="relative h-48 overflow-hidden bg-[#0F1724]">
                  <img
                    src={service.image}
                    alt={service.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1724]/65 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#0F1724] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                    {service.categoryLabel}
                  </span>
                  <span className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded bg-[#0F1724]/75 backdrop-blur-xs text-[9.5px] font-medium text-white/90">
                    {isCampaignImage ? 'Material Oficial' : 'Imagem 3D Ilustrativa'}
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <h3 className="text-[15px] font-bold text-[#0F1724] leading-snug group-hover:text-[#9B773E] transition-colors">
                      {service.name}
                    </h3>
                    <p className="text-xs text-[#5A6577] leading-relaxed">
                      {service.shortDescription}
                    </p>
                    <ul className="space-y-1.5 pt-1">
                      {service.features.map((feat, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-[11.5px] text-[#475569]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#C49A5C] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Card Footer: Transparent Pricing Note + Dark Pill Button */}
                  <div className="pt-4 border-t border-[#EFECE6] flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[9.5px] uppercase tracking-wider font-semibold text-[#8A94A6]">
                        Condições Comerciais
                      </span>
                      <strong className="text-xs font-bold text-[#0F1724]">
                        Sob Consulta Oficial
                      </strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => (added ? onOpenCart() : handleAddService(service))}
                      className={`btn-sheen px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                        added
                          ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                          : 'bg-[#0F1724] hover:bg-[#1B2638] text-white'
                      }`}
                    >
                      {added ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>No Pedido</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5 text-[#C49A5C]" />
                          <span>Adicionar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Compliance Note (Spec §7) */}
        <div className="flex items-center gap-2.5 text-[11.5px] text-[#5A6577] bg-white px-4 py-3 rounded-xl border border-[#E8E7E2]">
          <ShieldCheck className="w-4 h-4 text-[#C49A5C] shrink-0" />
          <span>
            <strong>Transparência Comercial:</strong> Disponibilidade de unidades, tabela de preços atualizada e orçamentos de serviços integrados são confirmados formalmente pela equipa comercial da <strong>Finest Investment Partners</strong> após receção do pedido.
          </span>
        </div>
      </div>
    </section>
  );
};
