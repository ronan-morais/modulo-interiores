export const site = {
  name: "Módulo Interiores",
  shortName: "Módulo",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://modulointeriores.com.br",
  description:
    "Drywall, forros e pisos em Belo Horizonte: paredes, divisórias, sancas, rebaixamento de teto e móveis sob medida. Obra a seco, sem quebra-quebra.",
  phone: {
    display: "(31) 99740-8629",
    href: "tel:+5531997408629",
    e164: "+5531997408629",
  },
  whatsapp: {
    display: "(31) 99740-8629",
    number: "5531997408629",
    href: "https://wa.me/5531997408629",
  },
  email: "contato@modulointeriores.com.br",
  instagram: "@modulointeriores",
  instagramUrl: "https://www.instagram.com/modulointeriores",
  areasServed: ["Belo Horizonte", "Contagem"],
  openingHours: [
    { days: "Segunda a sexta", hours: "8h às 18h" },
    { days: "Sábado", hours: "8h às 12h" },
  ],
} as const;

export type Service = {
  id: string;
  index: string;
  category: string;
  title: string;
  homeDescription: string;
  pageDescription: string;
  lead: string;
  bullets: string[];
  image: string;
  alt: string;
};

export const services: Service[] = [
  {
    id: "paredes-drywall",
    index: "01",
    category: "Drywall",
    title: "Paredes de drywall",
    homeDescription:
      "Divisórias e paredes com estrutura metálica e isolamento acústico.",
    pageDescription:
      "Estrutura metálica com montantes reforçados, isolamento em lã de vidro e fechamento em placas. Executamos paredes e divisórias prontas para pintura, sem demolição e sem entulho.",
    lead: "Divisória que resolve o layout.",
    bullets: [
      "Paredes e divisórias com isolamento acústico",
      "Montantes reforçados e vãos de porta e janela",
      "Pronto para pintura, sem entulho",
    ],
    image: "/images/divisorias-drywall-bh.webp",
    alt: "Sala integrada com divisória em drywall e porta de vidro",
  },
  {
    id: "moveis-drywall",
    index: "02",
    category: "Drywall",
    title: "Móveis de drywall",
    homeDescription:
      "Closets, guarda-roupas, nichos de TV e bancadas sob medida.",
    pageDescription:
      "Armários, closets, guarda-roupas, nichos e bancadas em drywall, desenhados sob medida e executados com o mesmo acabamento da parede. Estrutura metálica, prateleiras e reforços para cargas, prontos para pintura.",
    lead: "Mobiliário que nasce da parede.",
    bullets: [
      "Nichos, closets e guarda-roupas",
      "Bancadas e estantes sob medida",
      "Mesmo acabamento da parede",
    ],
    image: "/images/servicos/moveis-drywall/01.webp",
    alt: "Nicho, estante e bancada em drywall sob medida",
  },
  {
    id: "forro-pvc",
    index: "03",
    category: "Forro",
    title: "Forro de PVC",
    homeDescription:
      "Cores e padrões que imitam madeira, com resistência à umidade em áreas molhadas.",
    pageDescription:
      "Placas de PVC com perfis aparentes ou ocultos, resistentes à umidade e disponíveis em diferentes cores e padrões que imitam madeira. Instalação seca sobre a laje existente, sem quebrar o revestimento nem tirar o ambiente de uso.",
    lead: "Visual de madeira, sem a manutenção da madeira.",
    bullets: [
      "Diferentes cores e padrões que imitam madeira",
      "Perfis aparentes ou ocultos",
      "Instalação seca, sem quebra de alvenaria",
    ],
    image: "/images/forro-pvc-bh.webp",
    alt: "Forro de PVC instalado em banheiro com iluminação embutida",
  },
  {
    id: "forro-modular",
    index: "04",
    category: "Forro",
    title: "Forro modular",
    homeDescription:
      "Placas removíveis com acesso à infraestrutura elétrica e hidráulica.",
    pageDescription:
      "Malha de sustentação oculta com placas removíveis, permitindo acesso à infraestrutura elétrica e hidráulica sem obra. Muito usado em escritórios, lojas e clínicas que não podem parar.",
    lead: "Manutenção simples, com a operação rodando.",
    bullets: [
      "Placas removíveis para infraestrutura",
      "Malha alinhada ao layout e à iluminação",
      "Integração com luminárias e difusores",
    ],
    image: "/images/forro-modular-bh.webp",
    alt: "Forro modular instalado em corredor de escritório",
  },
  {
    id: "forro-placa-gesso",
    index: "05",
    category: "Forro",
    title: "Forro de drywall",
    homeDescription:
      "Sancas, rebaixamento e iluminação embutida desenhados para cada ambiente.",
    pageDescription:
      "Forro em placa de gesso com acabamento liso, iluminação indireta, spots e cortineiros desenhados sob medida. Montagem em estrutura seca sob a laje, com acabamento em gesso liso ou massa corrida, sem emendas aparentes.",
    lead: "Desenho de luz que valoriza cada ambiente.",
    bullets: [
      "Iluminação indireta e spots embutidos",
      "Forro liso sem emendas aparentes",
      "Cortineiros e detalhes sob medida",
    ],
    image: "/images/forro-gesso-bh.webp",
    alt: "Sala de estar com forro de gesso e iluminação indireta",
  },
  {
    id: "piso-modular",
    index: "06",
    category: "Piso",
    title: "Piso modular",
    homeDescription:
      "Piso elevado com acesso ao cabeamento, instalado sem parar a operação.",
    pageDescription:
      "Placas elevadas de alta resistência sobre pedestais, com acesso rápido ao piso técnico. Para salas de servidores, lojas, auditórios e áreas com cabeamento — instalado sem parar a operação.",
    lead: "Piso técnico com acesso imediato à infraestrutura.",
    bullets: [
      "Acesso rápido ao piso técnico",
      "Alta resistência a carga e tráfego",
      "Instalação sem parar a operação",
    ],
    image: "/images/piso-modular-bh.webp",
    alt: "Escritório amplo com piso modular elevado",
  },
  {
    id: "piso-vinilico",
    index: "07",
    category: "Piso",
    title: "Piso vinílico",
    homeDescription:
      "Aplicado sobre o piso atual, com conforto acústico e limpeza fácil.",
    pageDescription:
      "Régua, manta ou placa adesiva, em camadas de uso residencial e comercial. Aplicado sobre o piso existente: sem quebra-quebra, sem entulho e com o ambiente de volta no mesmo dia.",
    lead: "Acabamento quente, silencioso e resistente.",
    bullets: [
      "Régua, manta ou placa adesiva",
      "Aplicação sobre piso existente",
      "Conforto acústico e limpeza fácil",
    ],
    image: "/images/piso-vinilico-bh.webp",
    alt: "Sala de estar com piso vinílico claro",
  },
];

export const maintenance = {
  id: "manutencao",
  index: "08",
  category: "Manutenção",
  title: "Manutenção e reparo",
  homeDescription:
    "Reparo pontual, troca de placas e revisão de acabamento em paredes, forros e pisos, sem obra no restante do imóvel.",
  pageDescription:
    "Reparo pontual, troca de placas e revisão de acabamento em paredes, forros e pisos já instalados. A intervenção fica restrita ao ponto danificado, sem demolição e sem parar o imóvel inteiro.",
  bullets: [
    "Reparo pontual em placas e emendas",
    "Troca de placas de forro e parede",
    "Revisão de forro já instalado",
  ],
} as const;

export const maintenanceWhatsappHref = `${site.whatsapp.href}?text=${encodeURIComponent(
  "Olá! Preciso de manutenção em parede, forro ou piso.",
)}`;

export type QuoteOption = {
  id: string;
  index: string;
  title: string;
  description: string;
};

export const quoteOptions: QuoteOption[] = [
  { id: "paredes-drywall", index: "01", title: "Paredes de drywall",
    description: "Divisórias, paredes e fechamentos" },
  { id: "moveis-drywall", index: "02", title: "Móveis de drywall",
    description: "Guarda-roupas, closets, nichos de TV, bancadas" },
  { id: "forro-placa-gesso", index: "03", title: "Forro de drywall",
    description: "Sancas, rebaixamento e iluminação embutida" },
  { id: "forro-pvc", index: "04", title: "Forro de PVC",
    description: "Branco, amadeirado e áreas molhadas" },
  { id: "forro-modular", index: "05", title: "Forro modular",
    description: "Placas removíveis com acesso à infraestrutura" },
  { id: "piso-modular", index: "06", title: "Piso modular",
    description: "Placas modulares sobre estrutura elevada" },
  { id: "piso-vinilico", index: "07", title: "Piso vinílico",
    description: "Régua ou manta, colado sobre o piso atual" },
  { id: "manutencao", index: "08", title: "Manutenção ou reparo",
    description: "Pequenos reparos, troca de placas, reforço" },
];

export type Advantage = {
  index: string;
  title: string;
  description: string;
};

export const advantages: Advantage[] = [
  {
    index: "01",
    title: "Sem demolição",
    description:
      "Perfis, placas e painéis chegam prontos. Nada de quebrar alvenaria ou carregar entulho pela casa.",
  },
  {
    index: "02",
    title: "Prazo previsível",
    description:
      "A etapa seca não espera cura de cimento nem secagem de argamassa.",
  },
  {
    index: "03",
    title: "Imóvel em uso",
    description:
      "Obra por etapas, com piso e móveis protegidos e limpeza ao fim de cada dia.",
  },
];

export const navLinks = [
  { label: "Início", href: "/" },
  { label: "Serviços", href: "/servicos" },
  { label: "Contato", href: "/#contato" },
];
