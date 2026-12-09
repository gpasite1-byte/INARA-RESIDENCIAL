import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  MapPin,
  Calendar,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Phone,
  Layers,
  X,
  Building2,
  Menu,
  MessageCircle,
  Landmark,
  Send,
  Eye,
  Sun,
  Home,
  Compass,
  ShoppingBag,
  Lock,
  Play,
  Mail,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import {
  TYPOLOGIES,
  Typology,
  RoomSpec,
  PROJECT_INFO,
} from './data/inaraData';
import { ArchitecturalFloorplanSVG } from './components/ArchitecturalFloorplanSVG';
import { InaraEcommerceSection } from './components/InaraEcommerceSection';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { VisitControlDashboard } from './components/VisitControlDashboard';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import {
  EcommerceOrder,
  EcommerceOrderItem,
  PageVisitLog,
  addEcommerceOrder,
  clearPageVisits,
  getEcommerceOrders,
  getPageVisits,
  registerCurrentSessionVisit,
  updateCurrentSessionVisit,
  updateEcommerceOrderStatus,
} from './utils/visitTracker';
import {
  LeadRecord,
  LeadStatus,
  deleteLeadRecord,
  getLeads,
  initAnalyticsScripts,
  isDuplicateSubmission,
  submitLeadToSupabaseAndCRM,
  trackMarketingEvent,
  trackMetaPixelLead,
  updateLeadStatus,
} from './lib/supabaseLeadService';

interface HeroSlide {
  id: string;
  label: string;
  src: string;
  disclosure: 'Perspetiva 3D Ilustrativa' | 'Render 3D de Interiores';
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'masterplan',
    label: 'Implantação Geral',
    src: '/media/cover/inara-masterplan-day.jpg',
    disclosure: 'Perspetiva 3D Ilustrativa',
  },
  {
    id: 'living',
    label: 'Living & Cozinha',
    src: '/media/interiors/interior-1.jpg',
    disclosure: 'Render 3D de Interiores',
  },
  {
    id: 'pool',
    label: 'Piscina Privativa',
    src: '/media/pool/pool-club-private.jpg',
    disclosure: 'Perspetiva 3D Ilustrativa',
  },
  {
    id: 'suite',
    label: 'Suíte Master',
    src: '/media/suites/suite-master-acoustic.jpg',
    disclosure: 'Render 3D de Interiores',
  },
];

interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  src: string;
  type: 'image' | 'video';
  category: '3d' | 'obra' | 'video';
  disclosureLabel: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g-masterplan',
    title: 'Vista Aérea do Condomínio — Via A4A',
    subtitle: 'Implantação das 30 moradias unifamiliares T4 Duplex e clube social no Lote 31.',
    src: '/media/cover/inara-masterplan-day.jpg',
    type: 'image',
    category: '3d',
    disclosureLabel: 'Perspetiva 3D Ilustrativa',
  },
  {
    id: 'g-obra-drone',
    title: 'Evolução Real da Obra em Talatona',
    subtitle: 'Registo aéreo real do terreno de 10.000 m² com fundações e alvenarias em curso.',
    src: '/media/campaign/Inara Residencial.png',
    type: 'image',
    category: 'obra',
    disclosureLabel: 'Fotografia Real da Obra',
  },
  {
    id: 'g-living',
    title: 'Living Integrado & Cozinha Gourmet',
    subtitle: 'Ambiente amplo com iluminação natural, mármore e integração social.',
    src: '/media/interiors/interior-1.jpg',
    type: 'image',
    category: '3d',
    disclosureLabel: 'Imagem 3D Ilustrativa',
  },
  {
    id: 'g-pool',
    title: 'Área Exterior & Piscina Privativa',
    subtitle: 'Espaço de lazer individual com deck solarium em cada lote residencial.',
    src: '/media/pool/pool-club-private.jpg',
    type: 'image',
    category: '3d',
    disclosureLabel: 'Imagem 3D Ilustrativa',
  },
  {
    id: 'g-obra-etapas',
    title: 'Painel de Acompanhamento Construtivo',
    subtitle: 'Fases reais de execução estrutural pela equipa da Finest Investment Partners.',
    src: '/media/campaign/Inara Residencial 01.png',
    type: 'image',
    category: 'obra',
    disclosureLabel: 'Fotografia Real da Obra',
  },
  {
    id: 'g-suite',
    title: 'Suíte Master & Closet Integrado',
    subtitle: '4 quartos em suíte com varandas privativas e acabamento contemporâneo.',
    src: '/media/suites/suite-master-acoustic.jpg',
    type: 'image',
    category: '3d',
    disclosureLabel: 'Imagem 3D Ilustrativa',
  },
  {
    id: 'g-cozinha',
    title: 'Cozinha Gourmet com Ilha Central',
    subtitle: 'Bancada em pedra clara, eletrodomésticos encastrados e iluminação linear.',
    src: '/media/living/living-natural-light.jpg',
    type: 'image',
    category: '3d',
    disclosureLabel: 'Imagem 3D Ilustrativa',
  },
  {
    id: 'g-escritorio',
    title: 'Escritório Privativo & Espaço Home Office',
    subtitle: 'Ambiente funcional com luz natural e marcenaria sob medida.',
    src: '/media/interiors/interior-4.jpg',
    type: 'image',
    category: '3d',
    disclosureLabel: 'Imagem 3D Ilustrativa',
  },
  {
    id: 'g-video-layout',
    title: 'Animação 3D — Distribuição da Moradia T4',
    subtitle: 'Visualização audiovisual da arquitetura interior e exterior em 2 pisos.',
    src: '/media/videos/house-layout-reveal-loop.mp4',
    type: 'video',
    category: 'video',
    disclosureLabel: 'Vídeo 3D Ilustrativo',
  },
  {
    id: 'g-video-pool',
    title: 'Ambiente de Lazer & Piscina',
    subtitle: 'Demonstração audiovisual do conceito de bem-estar ao ar livre.',
    src: '/media/videos/pool-deck-solarium.mp4',
    type: 'video',
    category: 'video',
    disclosureLabel: 'Vídeo 3D Ilustrativo',
  },
];

const OFFICIAL_PHONES = [
  { display: '+244 923 931 373', clean: '244923931373' },
  { display: '+244 931 943 828', clean: '244931943828' },
  { display: '+244 923 436 077', clean: '244923436077' },
  { display: '+244 931 893 859', clean: '244931893859' },
];

const WHATSAPP_SCHEDULE_URL =
  'https://wa.me/244923931373?text=' +
  encodeURIComponent(
    'Olá! Gostaria de agendar uma visita ao INARA Residencial Talatona e receber mais informações.'
  );

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [galleryFilter, setGalleryFilter] = useState<'all' | '3d' | 'obra' | 'video'>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  // Floorplan state
  const [activeTypology, setActiveTypology] = useState<Typology>(TYPOLOGIES[0]);
  const [activeRoom, setActiveRoom] = useState<RoomSpec>(TYPOLOGIES[0].rooms[0]);

  // Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  // E-commerce Cart & CRM / Analytics State
  const [cartItems, setCartItems] = useState<EcommerceOrderItem[]>([]);
  const [pageVisits, setPageVisits] = useState<PageVisitLog[]>(() => getPageVisits());
  const [currentSessionDuration, setCurrentSessionDuration] = useState(0);
  const [leads, setLeads] = useState<LeadRecord[]>(() => getLeads());
  const [orders, setOrders] = useState<EcommerceOrder[]>(() => getEcommerceOrders());

  // Lead / Visit Form State (Spec §3)
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formInterest, setFormInterest] = useState('Agendar Visita ao Stand — Moradia T4 Duplex');
  const [formDate, setFormDate] = useState('');
  const [formTimeSlot, setFormTimeSlot] = useState('10h00 — 11h30');
  const [formMessage, setFormMessage] = useState('');
  const [formConsent, setFormConsent] = useState(false);
  const [honeypot, setHoneypot] = useState(''); // Anti-spam hidden field
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedLead, setSubmittedLead] = useState<LeadRecord | null>(null);

  // Initialize GA4 & Meta Pixel if configured via env + Header scroll state
  useEffect(() => {
    initAnalyticsScripts();
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Gentle Hero Slideshow
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, []);

  // Scroll reveal + automatic page visit tracker
  useEffect(() => {
    const revealTargets = document.querySelectorAll<HTMLElement>('[data-reveal]');
    const session = registerCurrentSessionVisit();
    setPageVisits(getPageVisits());

    let seconds = 0;
    const durationTimer = window.setInterval(() => {
      seconds += 1;
      setCurrentSessionDuration(seconds);
      if (seconds % 5 === 0) {
        setPageVisits(updateCurrentSessionVisit(session.id, undefined, seconds));
      }
    }, 1000);

    if (!('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
      return () => window.clearInterval(durationTimer);
    }

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (entry.target.id) {
              setPageVisits(updateCurrentSessionVisit(session.id, entry.target.id, seconds));
            }
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px -20px 0px' }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));

    return () => {
      window.clearInterval(durationTimer);
      revealObserver.disconnect();
      updateCurrentSessionVisit(session.id, undefined, seconds);
    };
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 84;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  // E-commerce Cart Handlers
  const handleAddToCart = (item: EcommerceOrderItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      }
      return [...prev, item];
    });
  };

  const handleUpdateCartQty = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleCompleteOrder = (payload: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    paymentMethod: EcommerceOrder['paymentMethod'];
  }) => {
    const { order, orders: nextOrders } = addEcommerceOrder({
      ...payload,
      items: cartItems,
      totalEUR: 0,
    });
    setOrders(nextOrders);
    setCartItems([]);
    return order;
  };

  // Lead & Visit Form Submission with Validation, Anti-Spam & Duplicate Guard (Spec §3)
  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Honeypot spam protection
    if (honeypot.trim() !== '') {
      return;
    }

    if (formName.trim().length < 3) {
      setFormError('Por favor, indique o seu nome completo.');
      return;
    }

    const phoneDigits = formPhone.replace(/\D/g, '');
    if (phoneDigits.length < 9) {
      setFormError('Por favor, indique um número de telefone válido.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail.trim())) {
      setFormError('Por favor, indique um endereço de e-mail válido.');
      return;
    }

    if (!formConsent) {
      setFormError('É necessário aceitar o consentimento para tratamento de dados.');
      return;
    }

    if (isDuplicateSubmission(formEmail, formPhone, formInterest)) {
      setFormError(
        'Este pedido já foi submetido recentemente. Aguarde alguns instantes ou contacte-nos via WhatsApp.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const isVisitRequest =
        formInterest.toLowerCase().includes('visita') || Boolean(formDate);
      const { lead, allLeads, persisted } = await submitLeadToSupabaseAndCRM({
        fullName: formName,
        phone: formPhone,
        email: formEmail,
        interest: formInterest,
        preferredDate: formDate || undefined,
        timeSlot: formDate ? formTimeSlot : undefined,
        message: formMessage,
        consentAccepted: formConsent,
        isVisitRequest,
      });

      if (!persisted) {
        setFormError(
          'Não foi possível confirmar a gravação do agendamento na base de dados. Tente novamente ou contacte-nos via WhatsApp.'
        );
        return;
      }

      setLeads(allLeads);
      setSubmittedLead(lead);

      // Fire Meta Pixel standard 'Lead' event ONLY after validated & confirmed registration
      trackMetaPixelLead(lead);
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalCartItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const filteredGallery =
    galleryFilter === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === galleryFilter);

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#0F1724] antialiased font-sans">
      {/* =====================================================================
          MINIMALIST FLOATING HEADER (Transparent over Hero -> Frosted White on Scroll)
      ===================================================================== */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md border-b border-[#E8E7E2] shadow-xs text-[#0F1724]'
            : 'bg-gradient-to-b from-[#0F1724]/70 via-[#0F1724]/30 to-transparent text-white'
        }`}
      >
        <div className="w-full max-w-[1440px] mx-auto pl-2 pr-4 sm:pl-4 sm:pr-8 h-20 sm:h-24 flex items-center justify-between gap-4">
          {/* Original INARA Logomarca + Finest Sub-brand */}
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => scrollToSection('hero')}
              className="flex items-center gap-3 group cursor-pointer"
              title="INARA Residencial Talatona"
            >
              <img
                src="/media/logo/inara-logomarca-oficial.jpg"
                alt="INARA RESIDÊNCIAL TALATONA"
                className="h-16 sm:h-20 w-auto rounded-xl border border-white/25 object-contain group-hover:scale-103 transition-transform shadow-md"
              />
            </button>
            <div className={`hidden xl:block h-7 w-px ${isScrolled ? 'bg-[#E8E7E2]' : 'bg-white/20'}`} />
            <div className="hidden xl:block leading-none">
              <span className={`block text-[10px] font-bold uppercase tracking-[0.22em] ${isScrolled ? 'text-[#0F1724]' : 'text-white'}`}>
                FINEST
              </span>
              <span className={`block text-[8.5px] font-semibold uppercase tracking-[0.16em] mt-1 ${isScrolled ? 'text-[#8A94A6]' : 'text-white/70'}`}>
                Investment Partners
              </span>
            </div>
          </div>

          {/* Clean Minimalist Navigation */}
          <nav
            className={`hidden lg:flex items-center gap-6 text-xs font-semibold ${
              isScrolled ? 'text-[#475569]' : 'text-white/85'
            }`}
          >
            <button onClick={() => scrollToSection('institucional')} className={`nav-link cursor-pointer py-1 ${isScrolled ? 'hover:text-[#0F1724]' : 'hover:text-white'}`}>
              Empreendimento
            </button>
            <button onClick={() => scrollToSection('diferenciais')} className={`nav-link cursor-pointer py-1 ${isScrolled ? 'hover:text-[#0F1724]' : 'hover:text-white'}`}>
              Diferenciais
            </button>
            <button onClick={() => scrollToSection('galeria')} className={`nav-link cursor-pointer py-1 ${isScrolled ? 'hover:text-[#0F1724]' : 'hover:text-white'}`}>
              Galeria
            </button>
            <button onClick={() => scrollToSection('plantas')} className={`nav-link cursor-pointer py-1 ${isScrolled ? 'hover:text-[#0F1724]' : 'hover:text-white'}`}>
              Plantas T4
            </button>
            <button onClick={() => scrollToSection('ecommerce')} className={`nav-link font-bold cursor-pointer py-1 ${isScrolled ? 'text-[#9B773E] hover:text-[#0F1724]' : 'text-[#DFC08A] hover:text-white'}`}>
              Reservas &amp; Serviços
            </button>
            <button onClick={() => scrollToSection('localizacao')} className={`nav-link cursor-pointer py-1 ${isScrolled ? 'hover:text-[#0F1724]' : 'hover:text-white'}`}>
              Localização
            </button>
          </nav>

          {/* Header Actions: Cart + Protected Admin + Schedule CTA */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              title="Meu Pedido E-commerce"
              className={`px-3.5 py-2 rounded-full border text-xs font-semibold cursor-pointer flex items-center gap-1.5 transition-all ${
                isScrolled
                  ? 'border-[#E8E7E2] hover:border-[#C49A5C] bg-[#F8F8F6] text-[#0F1724]'
                  : 'border-white/25 hover:border-[#C49A5C] bg-white/10 backdrop-blur-md text-white'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#C49A5C]" />
              <span className="hidden xl:inline">Pedido</span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#C49A5C] text-[#0F1724] text-[10px] font-mono-spec font-bold">
                {totalCartItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              title="Painel Administrativo Protegido"
              className={`px-3 py-2 rounded-full border text-xs font-semibold cursor-pointer flex items-center gap-1.5 transition-all ${
                isScrolled
                  ? 'border-[#E8E7E2] hover:border-[#0F1724] bg-white text-[#5A6577] hover:text-[#0F1724]'
                  : 'border-white/20 hover:border-white/50 bg-white/5 backdrop-blur-md text-white/80 hover:text-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5 text-[#C49A5C]" />
              <span className="hidden xl:inline">Admin</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('agendar')}
              className={`btn-sheen px-4 py-2 rounded-full text-xs font-semibold cursor-pointer flex items-center gap-1.5 shadow-sm transition-all ${
                isScrolled
                  ? 'bg-[#0F1724] hover:bg-[#1B2638] text-white'
                  : 'bg-[#C49A5C] hover:bg-[#B58E52] text-[#0F1724]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Agendar Visita</span>
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`lg:hidden p-2 rounded-xl border ${
              isScrolled ? 'border-[#E8E7E2] text-[#0F1724]' : 'border-white/25 text-white'
            }`}
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#E8E7E2] px-6 py-5 space-y-4">
            <div className="flex flex-col gap-2.5 text-sm font-semibold text-[#0F1724]">
              <button onClick={() => scrollToSection('institucional')} className="text-left py-1.5">Empreendimento</button>
              <button onClick={() => scrollToSection('diferenciais')} className="text-left py-1.5">Diferenciais</button>
              <button onClick={() => scrollToSection('galeria')} className="text-left py-1.5">Galeria</button>
              <button onClick={() => scrollToSection('plantas')} className="text-left py-1.5">Plantas T4</button>
              <button onClick={() => scrollToSection('ecommerce')} className="text-left py-1.5 text-[#9B773E]">Reservas &amp; Serviços</button>
              <button onClick={() => scrollToSection('localizacao')} className="text-left py-1.5">Localização</button>
            </div>
            <div className="pt-3 border-t border-[#E8E7E2] space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsCartOpen(true);
                  }}
                  className="py-2.5 rounded-xl border border-[#E8E7E2] text-xs font-bold text-[#0F1724]"
                >
                  Pedido ({totalCartItems})
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsAdminOpen(true);
                  }}
                  className="py-2.5 rounded-xl border border-[#E8E7E2] text-xs font-bold text-[#5A6577]"
                >
                  Painel Admin
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => scrollToSection('agendar')}
                  className="py-2.5 rounded-xl bg-[#0F1724] text-white text-xs font-bold"
                >
                  Agendar Visita
                </button>
                <a
                  href={WHATSAPP_SCHEDULE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    trackMarketingEvent('whatsapp_click', { placement: 'mobile_menu' });
                  }}
                  className="py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold text-center"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* =====================================================================
          1. HERO SECTION (Balanced Height — Zero Vertical Void)
      ===================================================================== */}
      <section
        id="hero"
        className="relative min-h-[560px] sm:min-h-[620px] lg:h-[76vh] lg:max-h-[740px] flex items-end overflow-hidden bg-[#0F1724] pt-24"
      >
        {/* Background Slideshow with Subtle Ken Burns */}
        <div className="absolute inset-0 z-0">
          {HERO_SLIDES.map((slide, idx) => {
            const active = idx === activeSlideIdx;
            return (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                  active ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <img
                  key={active ? `${slide.id}-on` : slide.id}
                  src={slide.src}
                  alt={slide.label}
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  decoding="async"
                  className={`w-full h-full object-cover object-center ${
                    active ? 'animate-ken-burns' : ''
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1724]/88 via-[#0F1724]/45 to-[#0F1724]/35" />
              </div>
            );
          })}
        </div>

        {/* Clear 3D Disclosure Badge (Spec §7) */}
        <div className="absolute top-24 right-5 sm:top-24 sm:right-8 z-20 px-3 py-1 rounded-full bg-[#0F1724]/65 backdrop-blur-md border border-white/15 text-[10px] font-medium text-white/80 tracking-wide">
          {HERO_SLIDES[activeSlideIdx].disclosure}
        </div>

        {/* Hero Copy */}
        <div className="relative z-20 max-w-[1280px] w-full mx-auto px-4 sm:px-8 py-10 sm:py-14">
          <div className="max-w-2xl space-y-4 text-white">
            <div className="hero-rise inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-[#C49A5C]/40 text-[#DFC08A] text-[10.5px] font-bold uppercase tracking-[0.22em]">
              <MapPin className="w-3.5 h-3.5 text-[#C49A5C]" />
              <span>Via A4A · Talatona, Luanda</span>
            </div>

            <h1 className="hero-rise hero-rise-delay-1 text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-white">
              INARA Residencial{' '}
              <span className="text-shimmer-gold block sm:inline">Talatona.</span>
            </h1>

            <p className="hero-rise hero-rise-delay-2 text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-xl font-normal">
              Condomínio fechado de alto padrão composto por <strong>30 moradias unifamiliares T4 Duplex de 217 m²</strong>, em terreno de 10.000 m², com clube de lazer privativo no Lote 31 e parceria de financiamento <strong>Standard Bank Angola</strong>.
            </p>

            <div className="hero-rise hero-rise-delay-3 pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('agendar')}
                className="btn-sheen inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#C49A5C] hover:bg-[#B58E52] text-[#0F1724] text-xs font-bold uppercase tracking-wider shadow-lg transition-all cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Agendar Visita Privada</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('ecommerce')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#DFC08A]" />
                <span>Reservas &amp; Serviços</span>
              </button>
            </div>
            {/* Minimal Slide Switcher — Flows cleanly on mobile, anchored right on desktop */}
            <div className="pt-3 sm:pt-0 sm:absolute sm:bottom-6 sm:right-8 z-20 flex flex-wrap items-center gap-1.5 bg-[#0F1724]/70 backdrop-blur-md p-1 rounded-full border border-white/15 w-fit">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlideIdx(idx)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                    idx === activeSlideIdx
                      ? 'bg-white text-[#0F1724]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {slide.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. APRESENTAÇÃO INSTITUCIONAL (Exact Minimalist 3-Card Layout from Mockup)
      ===================================================================== */}
      <section
        id="institucional"
        data-reveal
        className="reveal-section py-12 sm:py-16 bg-[#F8F8F6] px-4 sm:px-8"
      >
        <div className="max-w-[1160px] mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#9B773E]">
              RESIDENCIAL INARA TALATONA
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-[#0F1724]">
              Um lugar para viver bem,{' '}
              <span className="text-[#8A94A6] font-semibold">
                um endereço para ficar.
              </span>
            </h2>
            <p className="text-sm text-[#5A6577] leading-relaxed">
              Promovido pela <strong>Finest Investment Partners</strong>, o INARA combina arquitetura contemporânea, privacidade de baixa densidade e acesso direto às principais infraestruturas de Talatona.
            </p>
          </div>

          {/* 3 Clean Minimalist White Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Home,
                title: '30 Moradias T4 Duplex',
                desc: 'Residências unifamiliares de 217 m² com 4 suítes com varanda, jardim privativo e 2 lugares de estacionamento.',
              },
              {
                icon: Sun,
                title: 'Terreno Nobre de 10.000 m²',
                desc: 'Implantado na Via A4A (Estrada do Rio Cambambe) em 31 lotes urbanizados com baixa densidade construtiva.',
              },
              {
                icon: ShieldCheck,
                title: 'Clube Lote 31 & Segurança',
                desc: '767 m² dedicados ao lazer privativo dos moradores, portaria com controlo de acesso 24h e financiamento Standard Bank.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="p-8 rounded-2xl bg-white border border-[#E8E7E2] hover:border-[#C49A5C]/60 hover:shadow-lg transition-all duration-300 text-center space-y-3"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#F8F8F6] border border-[#E8E7E2] text-[#0F1724] flex items-center justify-center mx-auto">
                    <Icon className="w-5 h-5 text-[#9B773E]" />
                  </div>
                  <h3 className="text-base font-bold text-[#0F1724]">{card.title}</h3>
                  <p className="text-xs text-[#5A6577] leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. DIFERENCIAIS & CARACTERÍSTICAS ARQUITECTÓNICAS (Exact 2x2 Grid + Center Gold Arrow)
      ===================================================================== */}
      <section
        id="diferenciais"
        data-reveal
        className="reveal-section py-12 sm:py-16 bg-white border-y border-[#E8E7E2] px-4 sm:px-8"
      >
        <div className="max-w-[1160px] mx-auto space-y-8">
          {/* Split Header matching the mockup */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#9B773E]">
                ARQUITETURA &amp; DIFERENCIAIS
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#0F1724] leading-tight tracking-tight">
                O Que Está a Nascer <br />
                Vai Surpreender-te
              </h2>
              <p className="text-xs sm:text-sm text-[#5A6577] leading-relaxed">
                Cada moradia foi projetada para maximizar luz natural, ventilação cruzada e conforto familiar, com obras em curso na Via A4A acompanhadas com total transparência.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0F1724]">
                    <span className="w-2 h-2 rounded-full bg-[#C49A5C]" />
                    <span>Engenharia &amp; Execução Real</span>
                  </div>
                  <p className="text-xs text-[#5A6577] leading-relaxed">
                    Estrutura em betão armado, paredes duplas com conforto termoacústico e infraestruturas viárias e técnicas enterradas.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0F1724]">
                    <span className="w-2 h-2 rounded-full bg-[#C49A5C]" />
                    <span>Parceria Standard Bank Angola</span>
                  </div>
                  <p className="text-xs text-[#5A6577] leading-relaxed">
                    Possibilidade de acesso a crédito à habitação através do Standard Bank Angola, com apoio documental da nossa equipa.
                  </p>
                </div>
              </div>

              <div className="flex justify-start lg:justify-end">
                <button
                  type="button"
                  onClick={() => scrollToSection('galeria')}
                  className="btn-sheen px-5 py-2.5 rounded-full bg-[#0F1724] hover:bg-[#1B2638] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-2 transition-all"
                >
                  <span>Explorar Galeria Completa</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#C49A5C]" />
                </button>
              </div>
            </div>
          </div>

          {/* 2x2 Rounded Architectural Grid with Centered Champagne-Gold Arrow Badge */}
          <div className="relative grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {[
              {
                id: 'dif-masterplan',
                src: '/media/cover/inara-masterplan-day.jpg',
                caption: 'Implantação Geral — 30 Moradias T4',
                badge: 'Perspetiva 3D Ilustrativa',
                subtitle: 'Vista aérea das 30 moradias T4 Duplex e clube social no Lote 31 na Via A4A.',
              },
              {
                id: 'dif-obra',
                src: '/media/campaign/Inara Residencial 01.png',
                caption: 'Obras Reais em Andamento — Talatona',
                badge: 'Fotografia Real da Obra',
                subtitle: 'Acompanhamento real das fundações e alvenarias no terreno de 10.000 m².',
              },
              {
                id: 'dif-living',
                src: '/media/interiors/interior-1.jpg',
                caption: 'Living Integrado & Cozinha Gourmet',
                badge: 'Imagem 3D Ilustrativa',
                subtitle: 'Sala de estar integrada à cozinha gourmet com acabamentos contemporâneos.',
              },
              {
                id: 'dif-pool',
                src: '/media/pool/pool-club-private.jpg',
                caption: 'Espaço Exterior & Piscina Privativa',
                badge: 'Imagem 3D Ilustrativa',
                subtitle: 'Área de lazer exterior privativa com piscina e solário em cada lote.',
              },
            ].map((item) => (
              <div
                key={item.id}
                onClick={() =>
                  setLightboxItem({
                    id: item.id,
                    title: item.caption,
                    subtitle: item.subtitle,
                    src: item.src,
                    type: 'image',
                    category: '3d',
                    disclosureLabel: item.badge,
                  })
                }
                className="group cursor-pointer relative h-56 sm:h-68 rounded-2xl overflow-hidden bg-[#0F1724] border border-[#E8E7E2]"
              >
                <img
                  src={item.src}
                  alt={item.caption}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1724]/80 via-transparent to-transparent" />
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#0F1724]/75 backdrop-blur-xs text-[10px] font-medium text-white/90">
                  {item.badge}
                </span>
                <span className="absolute bottom-3.5 left-4 text-xs sm:text-sm font-semibold text-white">
                  {item.caption}
                </span>
              </div>
            ))}

            {/* Centered Circular Champagne-Gold Accent Arrow (Exact Signature Detail from Mockup) */}
            <button
              type="button"
              onClick={() => scrollToSection('galeria')}
              aria-label="Ver galeria completa"
              className="hidden md:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-[#C49A5C] hover:bg-[#B58E52] text-white items-center justify-center shadow-xl border-4 border-white cursor-pointer transition-transform hover:scale-110"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. GALERIA FOTOGRÁFICA E AUDIOVISUAL (With Strict 3D vs Real Labels)
      ===================================================================== */}
      <section
        id="galeria"
        data-reveal
        className="reveal-section py-12 sm:py-16 bg-[#F8F8F6] px-4 sm:px-8"
      >
        <div className="max-w-[1280px] mx-auto space-y-7">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8E7E2] pb-6">
            <div className="space-y-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#9B773E]">
                GALERIA FOTOGRÁFICA &amp; AUDIOVISUAL
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#0F1724] tracking-tight">
                Perspetivas 3D, Obra Real &amp; Vídeos
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'Tudo' },
                  { id: '3d', label: 'Imagens 3D Ilustrativas' },
                  { id: 'obra', label: 'Obra Real' },
                  { id: 'video', label: 'Vídeos 3D' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGalleryFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    galleryFilter === tab.id
                      ? 'bg-[#0F1724] text-white border-[#0F1724]'
                      : 'bg-white text-[#5A6577] border-[#E8E7E2] hover:border-[#C49A5C]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredGallery.map((item) => (
              <div
                key={item.id}
                onClick={() => setLightboxItem(item)}
                className="group cursor-pointer rounded-2xl overflow-hidden bg-white border border-[#E8E7E2] hover:border-[#C49A5C] hover:shadow-xl transition-all flex flex-col"
              >
                <div className="relative h-52 bg-[#0F1724] overflow-hidden">
                  {item.type === 'video' ? (
                    <video
                      muted
                      loop
                      playsInline
                      autoPlay
                      className="w-full h-full object-cover"
                    >
                      <source src={item.src} type="video/mp4" />
                    </video>
                  ) : (
                    <img
                      src={item.src}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#0F1724]/80 text-white text-[9.5px] font-semibold">
                    {item.disclosureLabel}
                  </span>
                  <div className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white/90 text-[#0F1724] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.type === 'video' ? <Play className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </div>
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="text-sm font-bold text-[#0F1724] leading-snug">{item.title}</h3>
                  <p className="text-[11.5px] text-[#5A6577] line-clamp-2">{item.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. TIPOLOGIAS & PLANTAS DAS MORADIAS (Verified Specs Only — Spec §7)
      ===================================================================== */}
      <section
        id="plantas"
        data-reveal
        className="reveal-section py-12 sm:py-16 bg-white border-y border-[#E8E7E2] px-4 sm:px-8"
      >
        <div className="max-w-[1280px] mx-auto space-y-7">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8E7E2] pb-6">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#9B773E]">
                <Layers className="w-3.5 h-3.5 text-[#C49A5C]" />
                TIPOLOGIAS &amp; PLANTAS TÉCNICAS
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#0F1724] tracking-tight">
                30 Moradias T4 Duplex de 217 m²
              </h2>
              <p className="text-sm text-[#5A6577] max-w-xl">
                Inspecione a planta técnica interativa clicando nas divisões para ver dimensões e distribuição dos ambientes.
              </p>
            </div>

            <div className="bg-[#F8F8F6] p-1 rounded-xl border border-[#E8E7E2] flex gap-1">
              {TYPOLOGIES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveTypology(t);
                    setActiveRoom(t.rooms[0]);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTypology.id === t.id
                      ? 'bg-[#0F1724] text-white'
                      : 'text-[#5A6577] hover:text-[#0F1724]'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <ArchitecturalFloorplanSVG
                typology={activeTypology}
                activeRoom={activeRoom}
                onSelectRoom={setActiveRoom}
              />
            </div>

            <div className="lg:col-span-4">
              <div className="p-6 rounded-2xl bg-[#F8F8F6] border border-[#E8E7E2] space-y-4">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#9B773E] block">
                  FICHA TÉCNICA CONFIRMADA
                </span>
                <h3 className="text-xl font-bold text-[#0F1724]">
                  Moradia Unifamiliar T4 Duplex
                </h3>

                <div className="divide-y divide-[#E8E7E2] text-xs">
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#5A6577]">Área Bruta de Construção</span>
                    <strong className="font-mono-spec text-[#0F1724]">{PROJECT_INFO.houseAbcM2}</strong>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#5A6577]">Lotes Residenciais</span>
                    <strong className="font-mono-spec text-[#0F1724]">{PROJECT_INFO.lotsSizeRange}</strong>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#5A6577]">Logradouros Privativos</span>
                    <strong className="font-mono-spec text-[#0F1724]">{PROJECT_INFO.logradourosRange}</strong>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#5A6577]">Quartos</span>
                    <strong className="text-[#0F1724]">4 Quartos (100% Suítes)</strong>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#5A6577]">Estacionamento</span>
                    <strong className="text-[#0F1724]">2 Vagas Privativas</strong>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#5A6577]">Financiamento</span>
                    <strong className="text-[#0F1724]">Standard Bank Angola</strong>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#5A6577]">Tabela &amp; Disponibilidade</span>
                    <strong className="text-[#9B773E]">Sob Consulta Comercial</strong>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToSection('agendar')}
                  className="btn-sheen w-full py-3 rounded-full bg-[#0F1724] hover:bg-[#1B2638] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Solicitar Tabela Oficial
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. INFRA-ESTRUTURAS & COMODIDADES CONFIRMADAS
      ===================================================================== */}
      <section className="py-10 sm:py-12 bg-white border-b border-[#E8E7E2] px-4 sm:px-8">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: ShieldCheck,
              title: 'Portaria & Acesso Controlado',
              desc: 'Controlo de entradas e saídas 24h na Via A4A com muro perimetral.',
            },
            {
              icon: Building2,
              title: 'Lote 31 — Clube de Apoio',
              desc: '767 m² dedicados exclusivamente a lazer e convívio dos moradores.',
            },
            {
              icon: Landmark,
              title: 'Parceria Standard Bank',
              desc: 'Financiamento imobiliário facilitado através do Standard Bank Angola.',
            },
            {
              icon: Compass,
              title: 'Registo Predial Confirmado',
              desc: 'Prédio nº 1062-Talatona da 2ª Secção da Conservatória de Luanda.',
            },
          ].map((inf) => {
            const Icon = inf.icon;
            return (
              <div
                key={inf.title}
                className="p-5 rounded-2xl bg-[#F8F8F6] border border-[#E8E7E2] space-y-2"
              >
                <Icon className="w-5 h-5 text-[#C49A5C]" />
                <h3 className="text-sm font-bold text-[#0F1724]">{inf.title}</h3>
                <p className="text-xs text-[#5A6577] leading-relaxed">{inf.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          6.5 E-COMMERCE INTEGRADO — RESERVAS & SERVIÇOS INARA
      ===================================================================== */}
      <InaraEcommerceSection
        cartItems={cartItems}
        onAddToCart={handleAddToCart}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* =====================================================================
          7. LOCALIZAÇÃO & MAPA GOOGLE MAPS (Spec §2.7 & §4)
      ===================================================================== */}
      <section
        id="localizacao"
        data-reveal
        className="reveal-section py-12 sm:py-16 bg-white px-4 sm:px-8"
      >
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#9B773E]">
              <MapPin className="w-3.5 h-3.5 text-[#C49A5C]" />
              LOCALIZAÇÃO PRIVILEGIADA
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0F1724] leading-tight tracking-tight">
              No Coração de Talatona, Via A4A
            </h2>
            <p className="text-sm text-[#5A6577] leading-relaxed">
              Situado na <strong>{PROJECT_INFO.address}</strong>, o Residencial Inara oferece acesso rápido a escolas internacionais, Belas Shopping, centros empresariais, bancos e clínicas de referência.
            </p>

            <div className="p-4 rounded-xl bg-white border border-[#E8E7E2] text-xs space-y-1">
              <span className="text-[#8A94A6] font-mono-spec block">COORDENADAS GPS OFICIAIS</span>
              <strong className="font-mono-spec text-[#0F1724]">{PROJECT_INFO.coordinates}</strong>
            </div>

            <a
              href="https://www.google.com/maps/search/?api=1&query=-8.925925,13.194494"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#0F1724] hover:bg-[#1B2638] text-white text-xs font-semibold uppercase tracking-wider transition-all"
            >
              <span>Abrir Rota no Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#C49A5C]" />
            </a>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl overflow-hidden border border-[#E8E7E2] shadow-lg bg-white h-[360px] sm:h-[420px]">
              <iframe
                title="Mapa de Localização — INARA Residencial Talatona"
                src="https://www.google.com/maps?q=-8.925925,13.194494&z=15&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. FORMULÁRIO DE AGENDAMENTO DE VISITAS & CAPTAÇÃO DE LEADS (Spec §3)
      ===================================================================== */}
      <section
        id="agendar"
        data-reveal
        className="reveal-section py-12 sm:py-16 bg-[#F8F8F6] border-t border-[#E8E7E2] px-4 sm:px-8"
      >
        <div className="max-w-[920px] mx-auto space-y-7">
          <div className="text-center space-y-2.5 max-w-xl mx-auto">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#9B773E]">
              AGENDAMENTO &amp; ATENDIMENTO COMERCIAL
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0F1724] tracking-tight">
              Agende a Sua Visita ao Stand
            </h2>
            <p className="text-sm text-[#5A6577]">
              Preencha os seus dados para receber a apresentação oficial, agendar visita ao terreno na Via A4A ou simular o financiamento Standard Bank Angola.
            </p>
          </div>

          <div className="p-6 sm:p-10 rounded-3xl bg-[#F8F8F6] border border-[#E8E7E2] shadow-sm">
            {!submittedLead ? (
              <form onSubmit={handleLeadSubmit} className="space-y-5" noValidate>
                {/* Honeypot anti-spam field (hidden from human users) */}
                <input
                  type="text"
                  name="company_website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0F1724] mb-1.5">
                      Nome completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Ex: Dr. António Silva"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE0E6] text-sm text-[#0F1724] focus:outline-none focus:border-[#0F1724]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0F1724] mb-1.5">
                      Telefone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      placeholder="+244 9XX XXX XXX"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE0E6] text-sm text-[#0F1724] focus:outline-none focus:border-[#0F1724]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0F1724] mb-1.5">
                      E-mail *
                    </label>
                    <input
                      type="email"
                      required
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="nome@empresa.co.ao"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE0E6] text-sm text-[#0F1724] focus:outline-none focus:border-[#0F1724]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0F1724] mb-1.5">
                      Interesse *
                    </label>
                    <select
                      value={formInterest}
                      onChange={(e) => setFormInterest(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE0E6] text-sm text-[#0F1724] focus:outline-none focus:border-[#0F1724]"
                    >
                      <option value="Agendar Visita ao Stand — Moradia T4 Duplex">
                        Agendar Visita ao Stand — Moradia T4 Duplex
                      </option>
                      <option value="Solicitar Tabela Comercial & Disponibilidade">
                        Solicitar Tabela Comercial &amp; Disponibilidade
                      </option>
                      <option value="Informações de Financiamento Standard Bank Angola">
                        Financiamento Standard Bank Angola
                      </option>
                      <option value="Investimento Imobiliário / Aquisição Corporativa">
                        Investimento / Aquisição Corporativa
                      </option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0F1724] mb-1.5">
                      Data Preferida para Visita (Opcional)
                    </label>
                    <input
                      type="date"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE0E6] text-sm text-[#0F1724] focus:outline-none focus:border-[#0F1724]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0F1724] mb-1.5">
                      Horário Preferido
                    </label>
                    <select
                      value={formTimeSlot}
                      onChange={(e) => setFormTimeSlot(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE0E6] text-sm text-[#0F1724] focus:outline-none focus:border-[#0F1724]"
                    >
                      <option value="09h00 — 10h30">09h00 — 10h30</option>
                      <option value="10h00 — 11h30">10h00 — 11h30</option>
                      <option value="14h00 — 15h30">14h00 — 15h30</option>
                      <option value="16h00 — 17h30">16h00 — 17h30</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0F1724] mb-1.5">
                    Mensagem
                  </label>
                  <textarea
                    rows={3}
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder="Indique questões específicas ou o melhor horário para contacto..."
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE0E6] text-sm text-[#0F1724] focus:outline-none focus:border-[#0F1724]"
                  />
                </div>

                {/* Mandatory Data Consent Checkbox (Spec §3) */}
                <label className="flex items-start gap-2.5 text-xs text-[#475569] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formConsent}
                    onChange={(e) => setFormConsent(e.target.checked)}
                    className="mt-0.5 accent-[#0F1724]"
                  />
                  <span>
                    Autorizo o tratamento dos meus dados pessoais pela <strong>Finest Investment Partners</strong> para efeitos de contacto comercial e agendamento de visita, de acordo com a{' '}
                    <button
                      type="button"
                      onClick={() => setIsPrivacyOpen(true)}
                      className="text-[#0F1724] font-semibold underline cursor-pointer"
                    >
                      Política de Privacidade
                    </button>
                    . *
                  </span>
                </label>

                {formError && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-sheen w-full py-4 rounded-full bg-[#0F1724] hover:bg-[#1B2638] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-widest shadow-md cursor-pointer flex items-center justify-center gap-2 transition-all"
                >
                  <Send className="w-4 h-4 text-[#C49A5C]" />
                  <span>
                    {isSubmitting ? 'A registar contacto...' : 'Confirmar Pedido / Agendar Visita'}
                  </span>
                </button>
              </form>
            ) : (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#0F1724] text-[#C49A5C] font-mono-spec text-xs font-bold">
                  CÓDIGO: {submittedLead.passCode}
                </span>
                <h3 className="text-xl font-bold text-[#0F1724]">
                  Contacto Registado com Sucesso!
                </h3>
                <p className="text-xs sm:text-sm text-[#5A6577] max-w-md mx-auto leading-relaxed">
                  Obrigado, <strong>{submittedLead.fullName}</strong>. O seu pedido foi registado com sucesso (origem:{' '}
                  <code className="font-mono-spec text-[#0F1724]">{submittedLead.utm.utm_source}</code>). A nossa equipa comercial entrará em contacto através do número oficial{' '}
                  <a
                    href="tel:+244923931373"
                    className="font-bold text-[#0F1724] hover:text-[#9B773E] underline"
                  >
                    +244 923 931 373
                  </a>
                  .
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedLead(null);
                      setFormMessage('');
                    }}
                    className="px-5 py-2.5 rounded-full border border-[#DCE0E6] bg-white text-xs font-bold text-[#0F1724] cursor-pointer"
                  >
                    Enviar Novo Pedido
                  </button>
                  <a
                    href={`https://wa.me/244923931373?text=${encodeURIComponent(
                      `Olá! Acabei de agendar/registar a minha visita ao INARA Residencial Talatona (Código: ${submittedLead.passCode}). Nome: ${submittedLead.fullName}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Confirmar no WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          9. CONTACTOS COMERCIAIS (Atmospheric Dark Banner Matching Mockup Bottom)
      ===================================================================== */}
      <section
        id="contactos"
        className="relative overflow-hidden bg-[#0F1724] text-white py-12 sm:py-14 px-4 sm:px-8 border-t border-white/10"
      >
        <img
          src="/media/pool/pool-club-private.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F1724]/95 via-[#0F1724]/85 to-[#0F1724]/80" />

        <div className="relative z-10 max-w-[1160px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-center gap-4">
            <img
              src="/media/logo/inara-logomarca-oficial.jpg"
              alt="INARA RESIDÊNCIAL TALATONA"
              className="h-16 sm:h-20 w-auto rounded-xl border border-white/15 object-contain"
            />
            <div className="space-y-1.5 max-w-md">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#C49A5C] block">
                ATENDIMENTO COMERCIAL DIRECTO
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Fale com a Nossa Equipa em Talatona
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 font-mono-spec pt-1">
                {OFFICIAL_PHONES.map((p) => (
                  <a key={p.clean} href={`tel:+${p.clean}`} className="hover:text-[#C49A5C] flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#C49A5C]" />
                    <span>{p.display}</span>
                  </a>
                ))}
                <a href="mailto:vendas@inara-africa.com" className="hover:text-[#C49A5C] flex items-center gap-1">
                  <Mail className="w-3 h-3 text-[#C49A5C]" />
                  <span>vendas@inara-africa.com</span>
                </a>
              </div>
            </div>
          </div>

          <a
            href={WHATSAPP_SCHEDULE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackMarketingEvent('whatsapp_click', { placement: 'contact_banner' })}
            className="btn-sheen px-6 py-3.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2.5 shadow-xl shrink-0 transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Business</span>
          </a>
        </div>
      </section>

      {/* =====================================================================
          10. RODAPÉ INSTITUCIONAL & POLÍTICA DE PRIVACIDADE
      ===================================================================== */}
      <footer className="bg-[#0B111B] text-slate-400 border-t border-white/10 py-8 px-4 sm:px-8 text-xs">
        <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-slate-300 font-semibold">
              © {new Date().getFullYear()} {PROJECT_INFO.officialName} — {PROJECT_INFO.developer}
            </p>
            <p className="text-[11px] text-slate-500">
              {PROJECT_INFO.legalRegistration} • Imagens 3D meramente ilustrativas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-semibold text-slate-400">
            <button
              type="button"
              onClick={() => setIsPrivacyOpen(true)}
              className="hover:text-white cursor-pointer transition-colors"
            >
              Política de Privacidade
            </button>
            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              className="hover:text-[#C49A5C] cursor-pointer transition-colors flex items-center gap-1"
            >
              <Lock className="w-3 h-3" />
              <span>Painel Administrativo</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Business CTA */}
      <a
        href={WHATSAPP_SCHEDULE_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackMarketingEvent('whatsapp_click', { placement: 'floating_cta' })}
        title="Atendimento via WhatsApp Business"
        className="fixed bottom-5 right-5 z-40 px-4 py-3 rounded-full bg-[#0F1724] hover:bg-emerald-700 text-white border border-[#C49A5C]/40 shadow-2xl flex items-center gap-2 text-xs font-bold transition-all hover:scale-105"
      >
        <MessageCircle className="w-4 h-4 text-emerald-400" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      {/* Lightbox Modal for Gallery */}
      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 bg-[#0F1724]/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-[#0F1724] rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
          >
            <div className="px-5 py-3.5 flex items-center justify-between border-b border-white/10 text-white">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#C49A5C] font-bold block">
                  {lightboxItem.disclosureLabel}
                </span>
                <h4 className="text-sm font-bold">{lightboxItem.title}</h4>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="p-2 rounded-full hover:bg-white/10 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-black/50 flex items-center justify-center">
              {lightboxItem.type === 'video' ? (
                <video controls autoPlay className="max-h-[75vh] w-auto rounded-lg">
                  <source src={lightboxItem.src} type="video/mp4" />
                </video>
              ) : (
                <img
                  src={lightboxItem.src}
                  alt={lightboxItem.title}
                  className="max-h-[75vh] w-auto object-contain rounded-lg"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* E-commerce Cart & Checkout Drawer */}
      <CartCheckoutDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCompleteOrder={handleCompleteOrder}
      />

      {/* Protected Admin Dashboard (Spec §5) */}
      <VisitControlDashboard
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        pageVisits={pageVisits}
        currentSessionDuration={currentSessionDuration}
        leads={leads}
        orders={orders}
        onClearPageVisits={() => setPageVisits(clearPageVisits())}
        onUpdateLeadStatus={(id: string, status: LeadStatus) =>
          setLeads(updateLeadStatus(id, status))
        }
        onDeleteLead={(id: string) => setLeads(deleteLeadRecord(id))}
        onUpdateOrderStatus={(id, status) =>
          setOrders(updateEcommerceOrderStatus(id, status))
        }
      />

      {/* Privacy Policy Modal (Spec §2.10) */}
      <PrivacyPolicyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />
    </div>
  );
}
