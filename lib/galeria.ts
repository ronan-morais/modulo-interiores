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
      "file": "a01.webp",
      "alt": "Banheiro com forro amadeirado e parede de pedra",
      "tipo": "pronto"
    },
    {
      "file": "a02.webp",
      "alt": "Cozinha com forro de réguas amadeiradas no teto",
      "tipo": "pronto"
    },
    {
      "file": "a03.webp",
      "alt": "Quarto com forro ripado amadeirado e iluminação em LED",
      "tipo": "pronto"
    },
    {
      "file": "a04.webp",
      "alt": "Cozinha e sala com forro de madeira no teto",
      "tipo": "pronto"
    },
    {
      "file": "a05.webp",
      "alt": "Teto ripado amadeirado em ambiente branco",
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
      "file": "a01.webp",
      "alt": "Sala de estar integrada com parede de drywall lisa e escada embutida",
      "tipo": "pronto"
    },
    {
      "file": "a02.webp",
      "alt": "Sala residencial clara com parede de drywall e iluminação embutida",
      "tipo": "pronto"
    },
    {
      "file": "a03.webp",
      "alt": "Sala de jantar com divisória e painel de drywall",
      "tipo": "pronto"
    },
    {
      "file": "a04.webp",
      "alt": "Loja de roupas com nichos curvos em drywall iluminados",
      "tipo": "pronto"
    },
    {
      "file": "a05.webp",
      "alt": "Loja com nichos de drywall iluminados nas laterais",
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
