export interface EcommerceService {
  id: string;
  code: string;
  name: string;
  category: 'reserva' | 'acabamentos' | 'energia' | 'decoracao' | 'assessoria';
  categoryLabel: string;
  shortDescription: string;
  priceEUR: number;
  deliveryBadge: string;
  image: string;
  popular?: boolean;
  features: string[];
}

export interface VillaLot {
  id: string;
  lotNumber: string;
  name: string;
  lotAreaM2: number;
  builtAreaM2: number;
  yardAreaM2: number;
  solar: string;
  status: 'available' | 'reserved' | 'sold';
  priceEUR: number;
  reservationFeeEUR: number;
  highlight: string;
  image: string;
}

export const VILLA_LOTS: VillaLot[] = [
  {
    id: 'lote-01',
    lotNumber: 'LOTE 01',
    name: 'Moradia T4 Duplex — Gaveto Alameda',
    lotAreaM2: 358,
    builtAreaM2: 217,
    yardAreaM2: 247,
    solar: 'Nascente / Norte',
    status: 'available',
    priceEUR: 485000,
    reservationFeeEUR: 2500,
    highlight: 'Maior logradouro privativo (247 m²) com piscina individual e vista para a entrada nobre.',
    image: '/media/cover/inara-masterplan-day.jpg',
  },
  {
    id: 'lote-04',
    lotNumber: 'LOTE 04',
    name: 'Moradia T4 Duplex — Alameda Central',
    lotAreaM2: 260,
    builtAreaM2: 217,
    yardAreaM2: 148,
    solar: 'Nascente / Poente',
    status: 'available',
    priceEUR: 455000,
    reservationFeeEUR: 2500,
    highlight: '4 suítes com varandas privativas, cozinha gourmet equipada e piscina com deck.',
    image: '/media/pool/pool-club-private.jpg',
  },
  {
    id: 'lote-07',
    lotNumber: 'LOTE 07',
    name: 'Moradia T4 Duplex — Próximo ao Clube',
    lotAreaM2: 275,
    builtAreaM2: 217,
    yardAreaM2: 164,
    solar: 'Norte / Sul',
    status: 'reserved',
    priceEUR: 465000,
    reservationFeeEUR: 2500,
    highlight: 'A poucos passos do Lote 31 (Clube Social, Piscina Borda Infinita e Quadras).',
    image: '/media/pool/pool-club-private.jpg',
  },
  {
    id: 'lote-12',
    lotNumber: 'LOTE 12',
    name: 'Moradia T4 Duplex — Jardim Privativo',
    lotAreaM2: 245,
    builtAreaM2: 217,
    yardAreaM2: 134,
    solar: 'Nascente',
    status: 'available',
    priceEUR: 448000,
    reservationFeeEUR: 2500,
    highlight: 'Excelente exposição solar matinal, 2 vagas privativas e espaço churrasqueira.',
    image: '/media/interiors/interior-1.jpg',
  },
  {
    id: 'lote-15',
    lotNumber: 'LOTE 15',
    name: 'Moradia T4 Duplex — Zona Tranquila',
    lotAreaM2: 240,
    builtAreaM2: 217,
    yardAreaM2: 129,
    solar: 'Norte',
    status: 'sold',
    priceEUR: 445000,
    reservationFeeEUR: 2500,
    highlight: 'Unidade comercializada na 1ª fase de lançamento.',
    image: '/media/suites/suite-master-acoustic.jpg',
  },
  {
    id: 'lote-22',
    lotNumber: 'LOTE 22',
    name: 'Moradia T4 Duplex — Frente Clube Lote 31',
    lotAreaM2: 312,
    builtAreaM2: 217,
    yardAreaM2: 201,
    solar: 'Nascente / Sul',
    status: 'available',
    priceEUR: 472000,
    reservationFeeEUR: 2500,
    highlight: 'Lote amplo de 312 m² com acesso privilegiado à área de lazer do condomínio.',
    image: '/media/cover/inara-masterplan-day.jpg',
  },
];

export const ECOMMERCE_SERVICES: EcommerceService[] = [
  {
    id: 'srv-reserva-prioritaria',
    code: 'SRV-01',
    name: 'Bloqueio Prioritário de Moradia (72h)',
    category: 'reserva',
    categoryLabel: 'Reserva Online',
    shortDescription:
      'Garanta a exclusividade da sua moradia T4 Duplex por 72 horas enquanto finaliza a visita ou simulação bancária. Valor 100% dedutível no sinal.',
    priceEUR: 2500,
    deliveryBadge: 'Confirmação Imediata',
    image: '/media/cover/inara-masterplan-day.jpg',
    popular: true,
    features: [
      'Bloqueio imediato do lote no mapa de vendas',
      'Congelamento da tabela de lançamento',
      '100% abatido no sinal de entrada',
    ],
  },
  {
    id: 'srv-tailor-made',
    code: 'SRV-02',
    name: 'Pacote Acabamentos Tailor-Made Luxo',
    category: 'acabamentos',
    categoryLabel: 'Personalização em Obra',
    shortDescription:
      'Upgrade de materiais nobres executados diretamente em obra: mármore natural, soalho de madeira nas 4 suítes e iluminação LED arquitetural.',
    priceEUR: 14500,
    deliveryBadge: 'Execução em Obra',
    image: '/media/suites/suite-master-acoustic.jpg',
    popular: true,
    features: [
      'Revestimento em pedra natural e porcelanato grande formato',
      'Projeto luminotécnico LED embutido',
      'Louças e metais sanitários linha Signature',
    ],
  },
  {
    id: 'srv-energia-autonoma',
    code: 'SRV-03',
    name: 'Kit Autonomia Solar & Backup Inteligente',
    category: 'energia',
    categoryLabel: 'Energia & Infraestrutura',
    shortDescription:
      'Sistema fotovoltaico híbrido com baterias de lítio integrado à rede da moradia, assegurando energia silenciosa 24h e economia mensal.',
    priceEUR: 9800,
    deliveryBadge: 'Chave na Mão',
    image: '/media/pool/pool-club-private.jpg',
    features: [
      'Painéis solares de alta eficiência no telhado',
      'Inversor híbrido + baterias de lítio 15 kWh',
      'Monitorização de consumo pelo telemóvel',
    ],
  },
  {
    id: 'srv-decoracao-chave',
    code: 'SRV-04',
    name: 'Decoração & Mobiliário Chave na Mão',
    category: 'decoracao',
    categoryLabel: 'Design de Interiores',
    shortDescription:
      'Receba a sua moradia totalmente mobilada e decorada conforme os projetos 3D do Residencial Inara, pronta para morar ou arrendar.',
    priceEUR: 28000,
    deliveryBadge: 'Pronta a Habitar',
    image: '/media/interiors/interior-1.jpg',
    features: [
      'Mobiliário completo para Living, Sala de Jantar e 4 Suítes',
      'Eletrodomésticos encastrados de gama alta',
      'Cortinados, tapetes e decoração curada',
    ],
  },
  {
    id: 'srv-smart-home',
    code: 'SRV-05',
    name: 'Pacote Smart Home & Segurança Privada',
    category: 'energia',
    categoryLabel: 'Domótica & Segurança',
    shortDescription:
      'Automação completa da moradia: fechadura biométrica, controlo de ar condicionado, estores elétricos e CCTV privativo via smartphone.',
    priceEUR: 5900,
    deliveryBadge: 'Instalação Integrada',
    image: '/media/pool/pool-club-private.jpg',
    features: [
      'Fechadura digital biométrica na porta principal',
      'Controlo de climatização e iluminação por app',
      '4 câmaras privativas HD com acesso remoto',
    ],
  },
  {
    id: 'srv-assessoria-standard-bank',
    code: 'SRV-06',
    name: 'Fast-Track Crédito Standard Bank & Jurídico',
    category: 'assessoria',
    categoryLabel: 'Serviços Financeiros',
    shortDescription:
      'Acompanhamento dedicado da Finest Investment Partners para instrução prioritária do crédito habitação Standard Bank e escritura.',
    priceEUR: 950,
    deliveryBadge: 'Atendimento VIP',
    image: '/media/campaign/Post Inara 03.png',
    features: [
      'Revisão completa do dossier de crédito habitação',
      'Intermediação direta com gestor Standard Bank Angola',
      'Apoio jurídico e registo predial em Luanda',
    ],
  },
];
