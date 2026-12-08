import React from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { PROJECT_INFO } from '../data/inaraData';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#0F1724]/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-[#E6E5E0] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-5 bg-[#0F1724] text-white flex items-center justify-between border-b border-[#C49A5C]/25">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#C49A5C]" />
            <div>
              <span className="text-[10px] font-mono-spec uppercase tracking-widest text-[#C49A5C] font-bold block">
                PROTEÇÃO DE DADOS &amp; CONFORMIDADE
              </span>
              <h3 className="text-base font-bold">
                Política de Privacidade — INARA Residencial Talatona
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Fechar política de privacidade"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs sm:text-sm text-[#475569] leading-relaxed">
          <p>
            A <strong>{PROJECT_INFO.developer}</strong>, entidade promotora do empreendimento{' '}
            <strong>{PROJECT_INFO.officialName}</strong>, compromete-se a proteger a privacidade e os dados pessoais dos visitantes e potenciais clientes em conformidade com a Lei de Protecção de Dados Pessoais da República de Angola (Lei n.º 22/11) e boas práticas internacionais.
          </p>

          <div>
            <h4 className="font-bold text-[#0F1724] mb-1">1. Dados Recolhidos</h4>
            <p>
              Ao preencher o formulário de agendamento de visita, contacto comercial ou reserva de serviços integrados, recolhemos nome completo, telefone, e-mail, interesse comercial, data preferida e parâmetros de origem da campanha (UTM) estritamente para fins de atendimento e gestão comercial.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-[#0F1724] mb-1">2. Finalidade &amp; Segurança</h4>
            <p>
              Os dados são registados de forma segura no nosso sistema de gestão comercial (Supabase / CRM com políticas de acesso restrito) para agendar visitas ao stand, enviar documentação oficial do empreendimento e apoiar processos de financiamento junto do Standard Bank Angola. Não vendemos nem partilhamos dados com terceiros não autorizados.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-[#0F1724] mb-1">3. Aviso sobre Imagens e Valores</h4>
            <p>
              As imagens identificadas como <strong>3D / Ilustrativas</strong> representam perspetivas artísticas do projeto arquitetónico. Fotografias reais do canteiro de obras estão devidamente identificadas como <strong>Fotografia Real da Obra</strong>. Valores, condições de financiamento e disponibilidade de unidades são confirmados exclusivamente mediante proposta formal da equipa comercial.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-[#0F1724] mb-1">4. Direitos do Titular</h4>
            <p>
              Pode solicitar a qualquer momento o acesso, retificação ou eliminação dos seus dados através do e-mail oficial{' '}
              <a href="mailto:vendas@inara-africa.com" className="text-[#0F1724] font-semibold underline">
                vendas@inara-africa.com
              </a>
              .
            </p>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#F8F8F6] border-t border-[#E6E5E0] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-[#0F1724] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Compreendi
          </button>
        </div>
      </div>
    </div>
  );
};
