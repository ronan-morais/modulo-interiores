import type { Slide } from "@/components/ServiceSlideshow";

/** Fotos por serviço: obra pronta + em execução, curadas à mão.
 *  NÃO edite na mão: rode `python scripts/gerar-galeria.py` depois de trocar as fotos. */
type Meta = { file: string; alt: string; tipo: "pronto" | "execucao" };

const META: Record<string, Meta[]> = {
  "forro-modular": [
    {
      "file": "01.webp",
      "alt": "Forro modular com placas minerais em escritório",
      "tipo": "pronto"
    },
    {
      "file": "02.webp",
      "alt": "Forro modular de grid em ambiente comercial",
      "tipo": "pronto"
    },
    {
      "file": "03.webp",
      "alt": "Forro modular metálico em escritório",
      "tipo": "pronto"
    },
    {
      "file": "04.webp",
      "alt": "Instalação de forro modular em execução",
      "tipo": "execucao"
    },
    {
      "file": "05.webp",
      "alt": "Placas minerais do forro modular em detalhe",
      "tipo": "pronto"
    }
  ],
  "forro-placa-gesso": [
    {
      "file": "01.webp",
      "alt": "Equipe instalando forro de gesso acartonado",
      "tipo": "execucao"
    },
    {
      "file": "02.webp",
      "alt": "Placa de gesso sendo parafusada no forro",
      "tipo": "execucao"
    },
    {
      "file": "03.webp",
      "alt": "Forro de gesso acabado com sanca e iluminação",
      "tipo": "pronto"
    },
    {
      "file": "04.webp",
      "alt": "Forro de drywall acabado com sanca iluminada",
      "tipo": "pronto"
    },
    {
      "file": "05.webp",
      "alt": "Sala com forro de gesso e iluminação embutida",
      "tipo": "pronto"
    }
  ],
  "forro-pvc": [
    {
      "file": "01.webp",
      "alt": "Forro de PVC branco instalado no banheiro",
      "tipo": "execucao"
    },
    {
      "file": "02.webp",
      "alt": "Forro de PVC em escada com perfil aparente",
      "tipo": "pronto"
    },
    {
      "file": "03.webp",
      "alt": "Placas de PVC do forro em detalhe",
      "tipo": "pronto"
    },
    {
      "file": "04.webp",
      "alt": "Forro de PVC com luminária embutida",
      "tipo": "pronto"
    },
    {
      "file": "05.webp",
      "alt": "Forro de PVC com sanca iluminada",
      "tipo": "pronto"
    }
  ],
  "manutencao": [
    {
      "file": "01.webp",
      "alt": "Reparo de furo em parede de drywall com tela",
      "tipo": "execucao"
    },
    {
      "file": "02.webp",
      "alt": "Massa aplicada no remendo da parede",
      "tipo": "execucao"
    },
    {
      "file": "03.webp",
      "alt": "Tratamento de junta e remendo em drywall",
      "tipo": "execucao"
    },
    {
      "file": "04.webp",
      "alt": "Acabamento de reparo com desempenadeira",
      "tipo": "execucao"
    },
    {
      "file": "05.webp",
      "alt": "Parede reparada e pronta para uso",
      "tipo": "pronto"
    }
  ],
  "moveis-drywall": [
    {
      "file": "01.webp",
      "alt": "Nicho em drywall embutido na parede",
      "tipo": "pronto"
    },
    {
      "file": "02.webp",
      "alt": "Armário sob medida em drywall no quarto",
      "tipo": "pronto"
    },
    {
      "file": "03.webp",
      "alt": "Painel e nicho em drywall na sala",
      "tipo": "pronto"
    },
    {
      "file": "04.webp",
      "alt": "Estante e armário em drywall integrados",
      "tipo": "pronto"
    },
    {
      "file": "05.webp",
      "alt": "Closet em drywall com iluminação embutida",
      "tipo": "pronto"
    }
  ],
  "paredes-drywall": [
    {
      "file": "01.webp",
      "alt": "Estrutura metálica e placas de drywall em execução",
      "tipo": "execucao"
    },
    {
      "file": "02.webp",
      "alt": "Corredor com placas de drywall sendo fechadas",
      "tipo": "execucao"
    },
    {
      "file": "03.webp",
      "alt": "Parede de drywall com montantes metálicos aparentes",
      "tipo": "pronto"
    },
    {
      "file": "04.webp",
      "alt": "Divisórias de drywall em obra, estrutura e placas",
      "tipo": "execucao"
    },
    {
      "file": "05.webp",
      "alt": "Divisória de drywall acabada com porta de vidro",
      "tipo": "pronto"
    }
  ],
  "piso-modular": [
    {
      "file": "01.webp",
      "alt": "Escritório amplo com piso elevado modular de placas quadradas cinza, juntas alinhadas e luz natural pelas janelas",
      "tipo": "pronto"
    },
    {
      "file": "02.webp",
      "alt": "Sala técnica com piso elevado modular branco perfurado entre racks de data center",
      "tipo": "pronto"
    },
    {
      "file": "03.webp",
      "alt": "Lounge de escritório com piso elevado modular claro e placa de acesso levantada com ventosa, vista da cidade ao fundo",
      "tipo": "pronto"
    },
    {
      "file": "04.webp",
      "alt": "Instalação de piso elevado: placa branca sendo removida com ventosa e cabos aparecendo sob o piso",
      "tipo": "execucao"
    },
    {
      "file": "05.webp",
      "alt": "Estrutura de piso elevado com pedestais e travessas metálicas antes do assentamento das placas",
      "tipo": "execucao"
    }
  ],
  "piso-vinilico": [
    {
      "file": "01.webp",
      "alt": "Sala de escritório com piso vinílico em régua de madeira clara sob luz natural",
      "tipo": "pronto"
    },
    {
      "file": "02.webp",
      "alt": "Escritório com piso vinílico em régua cinza-marrom e portas amarelas ao fundo",
      "tipo": "pronto"
    },
    {
      "file": "03.webp",
      "alt": "Corredor corporativo com piso vinílico em régua tom madeira clara e plantas",
      "tipo": "pronto"
    },
    {
      "file": "04.webp",
      "alt": "Instalação de piso vinílico: réguas assentadas no contrapiso com ferramentas de corte ao lado",
      "tipo": "execucao"
    },
    {
      "file": "05.webp",
      "alt": "Ajuste de régua de piso vinílico com estilete durante a instalação",
      "tipo": "execucao"
    }
  ]
};

const BASE = "/images/servicos";

export function galeriaDoServico(slug: string): Slide[] {
  return (META[slug] ?? []).map((m) => ({
    src: `${BASE}/${slug}/${m.file}`,
    alt: m.alt,
    tipo: m.tipo,
  }));
}
