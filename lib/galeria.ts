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
      "file": "c01.webp",
      "alt": "Forro de PVC branco em ambiente interno",
      "tipo": "pronto"
    },
    {
      "file": "c02.webp",
      "alt": "Forro de PVC com réguas e spots embutidos",
      "tipo": "pronto"
    },
    {
      "file": "c03.webp",
      "alt": "Forro de PVC branco em área molhada",
      "tipo": "pronto"
    },
    {
      "file": "c04.webp",
      "alt": "Forro de réguas de PVC branco com iluminação",
      "tipo": "pronto"
    },
    {
      "file": "c05.webp",
      "alt": "Modelos de réguas de PVC para forro",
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
      "file": "c01.webp",
      "alt": "Instalação de placa de drywall em parede com estrutura metálica",
      "tipo": "execucao"
    },
    {
      "file": "c02.webp",
      "alt": "Medição e tratamento de junta entre placas de drywall",
      "tipo": "execucao"
    },
    {
      "file": "c03.webp",
      "alt": "Placas acartonadas verdes no forro com estrutura metálica aparente",
      "tipo": "execucao"
    },
    {
      "file": "c04.webp",
      "alt": "Corte de placa de drywall na obra",
      "tipo": "execucao"
    },
    {
      "file": "c05.webp",
      "alt": "Instalação de forro de drywall com placa parafusada",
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
