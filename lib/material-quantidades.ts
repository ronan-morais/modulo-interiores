import base from "@/lib/coeficientes.json";
import { isUnidade, type OrcamentoUnidade } from "@/lib/orcamento-material";

export type RegraQuantidade =
  | "auto"
  | "area"
  | "comprimento"
  | "perimetro"
  | "fixo";

export type SistemaDef = {
  id: string;
  nome: string;
  medidaA: string;
  medidaB: string;
  usaVaos: boolean;
  padrao: boolean;
};

export type MedidasArea = {
  medidaA: number;
  medidaB: number;
  vaos: number;
  perdaPercent: number;
};

export type TemplateItem = {
  chave: string;
  descricao: string;
  unidade: OrcamentoUnidade;
  valorUnitCents: number;
  regra: RegraQuantidade;
  fator: number | null;
};

export type TemplatesPorSistema = Record<string, TemplateItem[]>;

export const sistemasPadrao: SistemaDef[] = [
  {
    id: "parede",
    nome: "Parede em drywall (2 faces)",
    medidaA: "Comprimento (m)",
    medidaB: "Altura (m)",
    usaVaos: true,
    padrao: true,
  },
  {
    id: "forro",
    nome: "Forro em drywall",
    medidaA: "Largura (m)",
    medidaB: "Comprimento (m)",
    usaVaos: true,
    padrao: true,
  },
  {
    id: "piso",
    nome: "Piso vinílico / modular",
    medidaA: "Largura (m)",
    medidaB: "Comprimento (m)",
    usaVaos: false,
    padrao: true,
  },
];

const PLACA_M2 = 1.8 * 1.2;
const ESPACO_MONTANTE_M = 0.4;

/** Até essa área a lista compra embalagem fracionada (cento, saco 5 kg, rolo 50 m). */
const LIMITE_OBRA_PEQUENA = 10;

const regrasPadrao: Record<string, string> = {
  placa: "Área × 2 faces ÷ 2,16 m² por placa, com perda.",
  montante: "Comprimento ÷ 0,40 m + 1 barra de 3 m.",
  guia: "Comprimento × 2 (piso e teto) ÷ 3 m por barra.",
  parafuso: "Área × 30 parafusos/m², com perda.",
  fita: "Área × 3 m de junta/m² ÷ 90 m por rolo.",
  massa: "Área ÷ 10 m² por saco de 20 kg, com perda.",
  la: "Área da parede, sem perda.",
  perfil: "Área ÷ 2,4 m² por barra de 3 m, com perda.",
  piso: "Área com perda.",
  manta: "Área × 1,05 (sobreposição).",
  rodape: "Perímetro do ambiente em metros.",
  // forro de PVC
  regua_pvc_6: "Fiadas de 20 cm com corte real (bin packing) nas réguas de 6 m, +1 de margem.",
  regua_pvc_4: "Fiadas de 20 cm com corte real (bin packing) nas réguas de 4 m, +1 de margem.",
  regua_pvc_3: "Fiadas de 20 cm com corte real (bin packing) nas réguas de 3 m, +1 de margem.",
  regua_pvc_2: "Fiadas de 20 cm com corte real (bin packing) nas réguas de 2 m, +1 de margem.",
  rodaforro_6m: "Perímetro = 4,25 × √Área + 10% (corte 45°) ÷ barra de 6 m, pra cima.",
  rodaforro_3m: "Perímetro = 4,25 × √Área + 10% (corte 45°) ÷ barra de 3 m, pra cima.",
  canaleta_f530: "((Comprimento ÷ 0,50) + 1) × Largura ÷ barra de 3 m.",
  parafuso_ponta_agulha: "Área × 12 parafusos/m² ÷ cento (100 un).",
  bucha_parafuso_42x32: "Área × 6 conjuntos/m² de Bucha S6 + parafuso ÷ cento (100 un).",
  bucha_parafuso_42x40: "Área × 4 conjuntos/m² de Bucha S6 + parafuso ÷ cento (100 un).",
  bucha_s6: "Área × 4 un/m² (parede) ou 6 un/m² (PVC) ÷ caixa de 100.",
  parafuso_42x32: "Área × 6 parafusos/m² ÷ caixa de 1.000.",
  // parede de drywall — fixação e embalagem por tamanho de obra
  parafuso_metal_metal: "Área × 6 un/m² ÷ cento (100 un).",
  parafuso_42x40: "Área × 4 un/m² ÷ cento (100 un).",
  parafuso_cento: "Só até 10 m²: área × 30 GN25/m² ÷ cento, no lugar da caixa de 1.000.",
  massa_5kg: "Só até 10 m²: 1 saco de 5 kg a cada 2,5 m², no lugar do saco de 20 kg.",
  fita_50m: "Só até 10 m²: área × 3 m de junta ÷ rolo de 50 m.",
  arame: "Área × 0,1 kg/m² (ou tirantes reguláveis).",
};

const regrasForro: Record<string, string> = {
  placa: "Área ÷ 2,16 m² por placa, com perda.",
  perfil: "Área ÷ 2,4 m² por barra de 3 m, com perda.",
  guia: "Perímetro ÷ 3 m por barra.",
  parafuso: "Área × 25 parafusos/m², com perda.",
  fita: "Área × 1,5 m de junta/m² ÷ 90 m por rolo.",
  massa: "Área ÷ 12 m² por saco de 20 kg, com perda.",
};

export const templatesPadrao: TemplatesPorSistema = {
  parede: [
    {
      chave: "placa",
      descricao: "Placa de drywall 1,80 × 1,20",
      unidade: "un",
      valorUnitCents: 4290,
      regra: "auto",
      fator: null,
    },
    {
      chave: "montante",
      descricao: "Montante 48 mm (barra 3 m)",
      unidade: "un",
      valorUnitCents: 1850,
      regra: "auto",
      fator: null,
    },
    {
      chave: "guia",
      descricao: "Guia 48 mm (barra 3 m)",
      unidade: "un",
      valorUnitCents: 1590,
      regra: "auto",
      fator: null,
    },
    {
      chave: "parafuso",
      descricao: "Parafuso GN25 para drywall",
      unidade: "un",
      valorUnitCents: 12,
      regra: "auto",
      fator: null,
    },
    {
      chave: "fita",
      descricao: "Fita para junta (rolo 90 m)",
      unidade: "un",
      valorUnitCents: 2850,
      regra: "auto",
      fator: null,
    },
    {
      chave: "massa",
      descricao: "Massa para junta 20 kg",
      unidade: "un",
      valorUnitCents: 6200,
      regra: "auto",
      fator: null,
    },
    {
      chave: "la",
      descricao: "Lã de vidro 50 mm",
      unidade: "m²",
      valorUnitCents: 1250,
      regra: "auto",
      fator: null,
    },
  ],
  forro: [
    {
      chave: "placa",
      descricao: "Placa de drywall 1,80 × 1,20",
      unidade: "un",
      valorUnitCents: 4290,
      regra: "auto",
      fator: null,
    },
    {
      chave: "perfil",
      descricao: "Perfil metálico (barra 3 m)",
      unidade: "un",
      valorUnitCents: 2200,
      regra: "auto",
      fator: null,
    },
    {
      chave: "guia",
      descricao: "Guia 48 mm (barra 3 m)",
      unidade: "un",
      valorUnitCents: 1590,
      regra: "auto",
      fator: null,
    },
    {
      chave: "parafuso",
      descricao: "Parafuso GN25 para drywall",
      unidade: "un",
      valorUnitCents: 12,
      regra: "auto",
      fator: null,
    },
    {
      chave: "fita",
      descricao: "Fita para junta (rolo 90 m)",
      unidade: "un",
      valorUnitCents: 2850,
      regra: "auto",
      fator: null,
    },
    {
      chave: "massa",
      descricao: "Massa para junta 20 kg",
      unidade: "un",
      valorUnitCents: 6200,
      regra: "auto",
      fator: null,
    },
  ],
  piso: [
    {
      chave: "piso",
      descricao: "Piso vinílico / modular",
      unidade: "m²",
      valorUnitCents: 9500,
      regra: "auto",
      fator: null,
    },
    {
      chave: "manta",
      descricao: "Manta / adesivo para piso",
      unidade: "m²",
      valorUnitCents: 950,
      regra: "auto",
      fator: null,
    },
    {
      chave: "rodape",
      descricao: "Rodapé",
      unidade: "m",
      valorUnitCents: 1400,
      regra: "auto",
      fator: null,
    },
  ],
};

export function isRegraQuantidade(value: unknown): value is RegraQuantidade {
  return (
    value === "auto" ||
    value === "area" ||
    value === "comprimento" ||
    value === "perimetro" ||
    value === "fixo"
  );
}

export function sistemaPorId(
  sistemas: SistemaDef[],
  id: string,
): SistemaDef {
  return sistemas.find((sistema) => sistema.id === id) ?? sistemas[0];
}

function arredondar(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Evita 11,0000000002 virar 12 peças por erro de ponto flutuante. */
function pecas(value: number): number {
  return Math.max(0, Math.ceil(value - 1e-9));
}

/* ---------- forro de PVC: corte real das réguas e arremates ---------- */

/** Comprimentos comerciais da régua de PVC 20 cm (m), do menor ao maior. */
const REGUAS_COMERCIAIS = [2, 3, 4, 6] as const;
const REGUA_MAIS_LONGA = REGUAS_COMERCIAIS[REGUAS_COMERCIAIS.length - 1];
const LARGURA_REGUA_PVC = 0.2;

type PlanoReguas = {
  porComprimento: Record<number, number>;
  maior: number;
  total: number;
};

/**
 * Divide a largura em fiadas de 20 cm e faz bin packing 1D nas réguas
 * comerciais: cada trecho é coberto pela menor régua que serve e a sobra de
 * uma faixa é reaproveitada na faixa seguinte antes de abrir barra nova.
 * Sem planta o ambiente é tratado como quadrado (A = B = √área).
 */
function planoReguas(largura: number, comprimento: number): PlanoReguas {
  const larguraSegura = Math.max(largura, 0.01);
  const comprimentoSeguro = Math.max(comprimento, 0.01);
  const fiadas = pecas(larguraSegura / LARGURA_REGUA_PVC);

  // trecho maior que a maior régua comercial é dividido em partes iguais
  const partes = pecas(comprimentoSeguro / REGUA_MAIS_LONGA);
  const trecho = comprimentoSeguro / partes;
  const trechos: number[] = [];
  for (let fiada = 0; fiada < fiadas; fiada += 1) trechos.push(trecho);

  const barras: { comprimento: number; sobra: number }[] = [];
  for (const medida of trechos.sort((a, b) => b - a)) {
    let melhor = -1;
    barras.forEach((barra, indice) => {
      if (barra.sobra + 1e-9 < medida) return;
      if (melhor < 0 || barra.sobra < barras[melhor].sobra) melhor = indice;
    });
    if (melhor >= 0) {
      barras[melhor].sobra -= medida;
      continue;
    }
    const comprimentoBarra =
      REGUAS_COMERCIAIS.find((comercial) => comercial >= medida - 1e-9) ??
      REGUA_MAIS_LONGA;
    barras.push({
      comprimento: comprimentoBarra,
      sobra: comprimentoBarra - medida,
    });
  }

  const porComprimento: Record<number, number> = {};
  for (const barra of barras) {
    porComprimento[barra.comprimento] =
      (porComprimento[barra.comprimento] ?? 0) + 1;
  }
  const maior =
    Object.keys(porComprimento)
      .map(Number)
      .sort((a, b) => b - a)[0] ?? REGUA_MAIS_LONGA;

  return { porComprimento, maior, total: barras.length };
}

/** Rodaforro: perímetro com margem retangular de segurança e 10% de corte a 45°. */
function perimetroRodaforro(area: number): number {
  return 4.25 * Math.sqrt(Math.max(area, 0.01)) * 1.1;
}

/** Barra de 3 m ou 6 m que cobre o perímetro com menos sobra, sempre pra cima. */
function barrasRodaforro(area: number): { comprimento: number; quantidade: number } {
  const perimetro = perimetroRodaforro(area);
  let escolha = { comprimento: 6 as number, quantidade: pecas(perimetro / 6) };
  let sobra = escolha.quantidade * 6 - perimetro;

  for (const comprimento of [3]) {
    const quantidade = pecas(perimetro / comprimento);
    const sobraBarra = quantidade * comprimento - perimetro;
    if (sobraBarra < sobra - 1e-9) {
      escolha = { comprimento, quantidade };
      sobra = sobraBarra;
    }
  }

  return escolha;
}

/** Estrutura do forro PVC: perfis a cada 50 cm no sentido do comprimento. */
function metragemEstruturaPvc(largura: number, comprimento: number): number {
  const linhas = pecas(Math.max(comprimento, 0.01) / 0.5) + 1;
  return linhas * Math.max(largura, 0.01);
}

export function areaDoProjeto(
  sistema: SistemaDef,
  medidas: MedidasArea,
): number {
  const bruto = Math.max(0, medidas.medidaA * medidas.medidaB);
  const desconto = sistema.usaVaos ? Math.max(0, medidas.vaos) : 0;
  return arredondar(Math.max(0, bruto - desconto));
}

function perimetro(medidas: MedidasArea): number {
  return 2 * (medidas.medidaA + medidas.medidaB);
}

function rotuloCurto(label: string): string {
  return label.replace(/\s*\(m\)\s*$/i, "").toLowerCase();
}

export function formulaArea(sistema: SistemaDef): string {
  const base = `Área = ${rotuloCurto(sistema.medidaA)} × ${rotuloCurto(sistema.medidaB)}`;
  return sistema.usaVaos ? `${base} − vãos.` : `${base}.`;
}

function quantidadeAuto(
  chave: string,
  sistema: SistemaDef,
  medidas: MedidasArea,
): number {
  const area = areaDoProjeto(sistema, medidas);
  const perda = 1 + Math.max(0, medidas.perdaPercent) / 100;
  const lado = Math.sqrt(Math.max(area, 0.01));

  switch (chave) {
    case "placa":
      return sistema.id === "parede"
        ? pecas((area * 2 * perda) / PLACA_M2)
        : pecas((area * perda) / PLACA_M2);
    case "montante":
      return pecas(medidas.medidaA / ESPACO_MONTANTE_M) + 1;
    case "guia":
      return sistema.id === "forro"
        ? pecas(perimetro(medidas) / 3)
        : pecas((medidas.medidaA * 2) / 3);
    case "perfil":
      return pecas((area * perda) / 2.4);
    case "parafuso":
      return pecas(area * (sistema.id === "forro" ? 25 : 30) * perda);
    case "fita":
      // parede pequena compra rolo de 50 m (fita_50m), não de 150 m
      if (sistema.id === "parede" && area < LIMITE_OBRA_PEQUENA) return 0;
      return pecas((area * (sistema.id === "forro" ? 1.5 : 3)) / 90);
    case "massa":
      // parede pequena compra saco de 5 kg (massa_5kg), não de 20 kg
      if (sistema.id === "parede" && area < LIMITE_OBRA_PEQUENA) return 0;
      return pecas((area * perda) / (sistema.id === "forro" ? 12 : 10));
    case "la":
      return arredondar(area);
    case "piso":
      return arredondar(area * perda);
    case "manta":
      return arredondar(area * 1.05);
    case "rodape":
      return arredondar(perimetro(medidas));
    case "parafuso_cx":
      // parede pequena (< 10 m²) compra cento, não caixa de 1.000
      if (sistema.id === "parede" && area < LIMITE_OBRA_PEQUENA) return 0;
      return Math.max(1, pecas((area * (sistema.id === "forro" ? 25 : 30) * perda) / 1000));
    case "pendural":
      return pecas((area * perda) / 1.44);
    case "f530":
      return pecas((area * 1.7 * perda) / 3);
    // parede de drywall — fixação estrutural
    case "parafuso_metal_metal":
      return Math.max(1, pecas((area * 6) / 100));
    case "parafuso_42x40":
      return Math.max(1, pecas((area * 4) / 100));
    // obras pequenas: embalagem fracionada no lugar da caixa/saco/rolo fechado
    case "parafuso_cento":
      return sistema.id === "parede" && area < LIMITE_OBRA_PEQUENA
        ? Math.max(1, pecas((area * 30 * perda) / 100))
        : 0;
    case "massa_5kg":
      return sistema.id === "parede" && area < LIMITE_OBRA_PEQUENA
        ? pecas((area * perda) / 2.5)
        : 0;
    case "fita_50m":
      return sistema.id === "parede" && area < LIMITE_OBRA_PEQUENA
        ? pecas((area * 3) / 50)
        : 0;
    // forro de PVC — réguas por bin packing (corte real) + 1 de margem
    case "regua_pvc_2":
    case "regua_pvc_3":
    case "regua_pvc_4":
    case "regua_pvc_6": {
      const plano = planoReguas(medidas.medidaA, medidas.medidaB);
      const bitola = Number(chave.slice(-1));
      const quantidade = plano.porComprimento[bitola] ?? 0;
      // margem de perda: 1 régua extra da maior bitola usada
      return quantidade + (bitola === plano.maior ? 1 : 0);
    }
    case "regua_pvc": {
      // template antigo (régua única): devolve o plano completo + margem
      const plano = planoReguas(medidas.medidaA, medidas.medidaB);
      return plano.total + 1;
    }
    case "rodaforro_3m":
      return barrasRodaforro(area).comprimento === 3
        ? barrasRodaforro(area).quantidade
        : 0;
    case "rodaforro_6m":
      return barrasRodaforro(area).comprimento === 6
        ? barrasRodaforro(area).quantidade
        : 0;
    case "canaleta_f530":
    case "montante_pvc": {
      const metragem = metragemEstruturaPvc(medidas.medidaA, medidas.medidaB);
      return pecas(metragem / 3);
    }
    // fixação em cento (100 un): nada de caixa fechada de 1.000
    case "parafuso_ponta_agulha":
      return Math.max(1, pecas((area * 12) / 100));
    case "bucha_parafuso_42x32":
      return Math.max(1, pecas((area * 6) / 100));
    case "bucha_parafuso_42x40":
      return Math.max(1, pecas((area * 4) / 100));
    // legado: templates antigos com as chaves separadas
    case "bucha_s6":
      return Math.max(1, pecas((area * (sistema.id === "forro_pvc" ? 6 : 4)) / 100));
    case "parafuso_42x32":
      return Math.max(1, pecas((area * 6) / 100));
    case "arame":
      return arredondar(area * 0.1);
    // forro modular
    case "placa_mineral":
      return pecas((area * perda) / 0.3906);
    case "perfil_t_principal":
      return pecas((area * 0.8) / 3.6);
    case "perfil_t_secundario":
      return pecas((area * 1.6) / 1.2);
    case "tirante":
      return pecas(area * 0.7);
    // piso vinílico
    case "piso_vinilico":
      return arredondar(area * perda);
    case "cola_piso":
      return arredondar(area * 0.3);
    case "rodape_pvc":
      return pecas(perimetro(medidas) / 2.4);
    // piso modular
    case "placa_modular":
      return pecas((area * perda) / 0.36);
    case "pedestal":
      return pecas(area * 3.2);
    case "borda_piso":
      return pecas(perimetro(medidas) / 0.6);
    // móveis de drywall (painel = área do móvel × 2,2 faces)
    case "chapa_movel":
      return pecas((area * 2.2 * perda) / 2.16);
    case "montante_movel": {
      const linhas = pecas(lado / 0.5) + 1;
      return pecas((linhas * 2.4) / 3);
    }
    case "guia_movel":
      return pecas((2 * lado + 4.8) / 3);
    case "parafuso_movel":
      return Math.max(1, pecas((area * 2.2 * 28) / 1000));
    case "massa_movel":
      return Math.max(1, pecas((area * 2.2 * 0.6) / 20));
    case "fita_movel":
      return Math.max(1, pecas((area * 2.2 * 2.2) / 150));
    default:
      return 0;
  }
}

function baseDaRegra(
  regra: RegraQuantidade,
  sistema: SistemaDef,
  medidas: MedidasArea,
): number {
  switch (regra) {
    case "area":
      return areaDoProjeto(sistema, medidas);
    case "comprimento":
      return Math.max(0, medidas.medidaA);
    case "perimetro":
      return perimetro(medidas);
    case "fixo":
      return 1;
    default:
      return 0;
  }
}

export function quantidadeDoItem(
  item: TemplateItem,
  sistema: SistemaDef,
  medidas: MedidasArea,
): number {
  if (item.regra === "auto") {
    return quantidadeAuto(item.chave, sistema, medidas);
  }

  const fator = Math.max(0, item.fator ?? 0);
  const bruto = baseDaRegra(item.regra, sistema, medidas) * fator;

  return item.unidade === "un" ? pecas(bruto) : arredondar(bruto);
}

export function descricaoRegra(
  item: TemplateItem,
  sistema: SistemaDef,
): string {
  if (item.regra === "auto") {
    const map = sistema.id === "forro" ? regrasForro : regrasPadrao;
    return (
      map[item.chave] ??
      "Regra do sistema; ajuste a quantidade manualmente se precisar."
    );
  }

  const fator = String(Number((item.fator ?? 0).toFixed(4))).replace(".", ",");

  if (item.regra === "area") {
    return `Área × ${fator} por m², sem perda.`;
  }
  if (item.regra === "comprimento") {
    return `${rotuloCurto(sistema.medidaA)} × ${fator}.`;
  }
  if (item.regra === "perimetro") {
    return `Perímetro × ${fator}.`;
  }
  return `Quantidade fixa: ${fator}.`;
}

/** Aceita apenas itens completos vindos do editor de template. */
export function sanitizeTemplateItens(value: unknown): TemplateItem[] {
  if (!Array.isArray(value)) return [];

  const itens: TemplateItem[] = [];
  const chaves = new Set<string>();

  for (const entry of value.slice(0, 40)) {
    if (!entry || typeof entry !== "object") continue;
    const row = entry as Record<string, unknown>;

    const descricao = String(row.descricao ?? "")
      .trim()
      .slice(0, 120);
    if (!descricao) continue;

    const valorUnitCents = Math.max(
      0,
      Math.round(Number(row.valorUnitCents ?? 0)),
    );
    if (!Number.isFinite(valorUnitCents)) continue;

    const regra = isRegraQuantidade(row.regra) ? row.regra : "auto";
    const fatorRaw =
      row.fator === null || row.fator === undefined ? null : Number(row.fator);
    const fator =
      fatorRaw !== null && Number.isFinite(fatorRaw) && fatorRaw >= 0
        ? fatorRaw
        : regra === "auto"
          ? null
          : 0;

    let chave = String(row.chave ?? "").trim().slice(0, 40);
    if (!chave || chaves.has(chave)) chave = `item-${itens.length + 1}`;
    chaves.add(chave);

    itens.push({
      chave,
      descricao,
      unidade: isUnidade(row.unidade) ? row.unidade : "un",
      valorUnitCents,
      regra,
      fator,
    });
  }

  return itens;
}

/* ---------- sistemas adicionais (mesma engine, templates por m²) ---------- */

const PRECOS = base.precos as unknown as Record<string, { preco: number }>;
const pr = (codigo: string, fallback = 0): number =>
  Math.round((PRECOS[codigo]?.preco ?? fallback) * 100);

sistemasPadrao.push(
  {
    id: "forro_pvc",
    nome: "Forro de PVC",
    medidaA: "Largura (m)",
    medidaB: "Comprimento (m)",
    usaVaos: true,
    padrao: true,
  },
  {
    id: "forro_modular",
    nome: "Forro modular",
    medidaA: "Largura (m)",
    medidaB: "Comprimento (m)",
    usaVaos: true,
    padrao: true,
  },
  {
    id: "piso_vinilico",
    nome: "Piso vinílico",
    medidaA: "Largura (m)",
    medidaB: "Comprimento (m)",
    usaVaos: false,
    padrao: true,
  },
  {
    id: "piso_modular",
    nome: "Piso modular elevado",
    medidaA: "Largura (m)",
    medidaB: "Comprimento (m)",
    usaVaos: false,
    padrao: true,
  },
  {
    id: "movel",
    nome: "Móveis de drywall",
    medidaA: "Frente (m)",
    medidaB: "Altura (m)",
    usaVaos: false,
    padrao: true,
  },
);

const templatesNovos: TemplatesPorSistema = {
  // Forro de PVC — réguas por bitola comercial (corte real por bin packing),
  // rodaforro com margem de 45°, estrutura F530 a cada 50 cm e fixação.
  // Preço das réguas: proporcional ao R$/m da régua de 5,95 m da tabela.
  forro_pvc: [
    { chave: "regua_pvc_6", descricao: "Régua de PVC 20 cm × 6 m", unidade: "un", valorUnitCents: pr("regua_pvc_6m", 46.39), regra: "auto", fator: null },
    { chave: "regua_pvc_4", descricao: "Régua de PVC 20 cm × 4 m", unidade: "un", valorUnitCents: pr("regua_pvc_4m", 30.92), regra: "auto", fator: null },
    { chave: "regua_pvc_3", descricao: "Régua de PVC 20 cm × 3 m", unidade: "un", valorUnitCents: pr("regua_pvc_3m", 23.19), regra: "auto", fator: null },
    { chave: "regua_pvc_2", descricao: "Régua de PVC 20 cm × 2 m", unidade: "un", valorUnitCents: pr("regua_pvc_2m", 15.46), regra: "auto", fator: null },
    { chave: "rodaforro_6m", descricao: "Rodaforro PVC — barra 6 m", unidade: "un", valorUnitCents: pr("rodaforro_6m", 44), regra: "auto", fator: null },
    { chave: "rodaforro_3m", descricao: "Rodaforro PVC — barra 3 m", unidade: "un", valorUnitCents: pr("rodaforro_3m", 22), regra: "auto", fator: null },
    { chave: "canaleta_f530", descricao: "Perfil Canaleta F530 — barra 3 m", unidade: "un", valorUnitCents: pr("perfil_f530", 23.5), regra: "auto", fator: null },
    { chave: "parafuso_ponta_agulha", descricao: "Parafuso ponta agulha 4,2 × 13 mm — cento", unidade: "cx", valorUnitCents: pr("parafuso_ponta_agulha_cento", 7.8), regra: "auto", fator: null },
    { chave: "bucha_parafuso_42x32", descricao: "Bucha S6 + parafuso 4,2 × 32 mm — cento", unidade: "cx", valorUnitCents: pr("bucha_parafuso_cento", 7.8), regra: "auto", fator: null },
    { chave: "arame", descricao: "Arame galvanizado nº 18", unidade: "kg", valorUnitCents: pr("arame_18", 14), regra: "auto", fator: null },
  ],
  forro_modular: [
    { chave: "placa_mineral", descricao: "Placa mineral 625 × 625 mm", unidade: "un", valorUnitCents: pr("placa_mineral", 32), regra: "auto", fator: null },
    { chave: "perfil_t_principal", descricao: "Perfil T principal — barra 3,60 m", unidade: "un", valorUnitCents: pr("perfil_t_principal", 36), regra: "auto", fator: null },
    { chave: "perfil_t_secundario", descricao: "Perfil T secundário — barra 1,20 m", unidade: "un", valorUnitCents: pr("perfil_t_secundario", 11), regra: "auto", fator: null },
    { chave: "tirante", descricao: "Tirante / arame de sustentação", unidade: "un", valorUnitCents: pr("tirante", 8.5), regra: "auto", fator: null },
  ],
};

Object.assign(templatesNovos, {
  piso_vinilico: [
    { chave: "piso_vinilico", descricao: "Piso vinílico em régua (m²)", unidade: "m²", valorUnitCents: pr("piso_vinilico_m2", 89), regra: "auto", fator: null },
    { chave: "cola_piso", descricao: "Cola para piso vinílico", unidade: "kg", valorUnitCents: pr("cola_piso", 28), regra: "auto", fator: null },
    { chave: "rodape_pvc", descricao: "Rodapé PVC — barra 2,40 m", unidade: "un", valorUnitCents: pr("rodape", 34), regra: "auto", fator: null },
  ],
  piso_modular: [
    { chave: "placa_modular", descricao: "Placa modular 60 × 60 cm", unidade: "un", valorUnitCents: pr("placa_modular", 46), regra: "auto", fator: null },
    { chave: "pedestal", descricao: "Pedestal regulável", unidade: "un", valorUnitCents: pr("pedestal", 9.5), regra: "auto", fator: null },
    { chave: "borda_piso", descricao: "Perfil de borda — peça 60 cm", unidade: "un", valorUnitCents: pr("canaleta_f47", 16.9), regra: "auto", fator: null },
  ],
  movel: [
    { chave: "chapa_movel", descricao: "Chapa drywall 1,80 × 1,20 × 12,5 mm", unidade: "un", valorUnitCents: pr("placa_std_125", 62), regra: "auto", fator: null },
    { chave: "montante_movel", descricao: "Montante 48 — barra 3 m", unidade: "un", valorUnitCents: pr("montante_48", 21.5), regra: "auto", fator: null },
    { chave: "guia_movel", descricao: "Guia 48 — barra 3 m", unidade: "un", valorUnitCents: pr("guia_48", 17.8), regra: "auto", fator: null },
    { chave: "parafuso_movel", descricao: "Parafuso GN25 — caixa 1.000", unidade: "cx", valorUnitCents: pr("parafuso_gn25", 92), regra: "auto", fator: null },
    { chave: "massa_movel", descricao: "Massa para juntas — saco 20 kg", unidade: "un", valorUnitCents: pr("massa_20kg", 79), regra: "auto", fator: null },
    { chave: "fita_movel", descricao: "Fita de papel — rolo 150 m", unidade: "un", valorUnitCents: pr("fita_150m", 46), regra: "auto", fator: null },
  ],
});

/* ---------- templates base (drywall e piso) com preço da tabela única ---------- */

const templatesBase: TemplatesPorSistema = {
  parede: [
    { chave: "placa", descricao: "Chapa drywall 1,80 × 1,20 × 12,5 mm", unidade: "un", valorUnitCents: pr("placa_std_125", 62), regra: "auto", fator: null },
    { chave: "montante", descricao: "Montante 48 mm — barra 3 m", unidade: "un", valorUnitCents: pr("montante_48", 21.5), regra: "auto", fator: null },
    { chave: "guia", descricao: "Guia 48 mm — barra 3 m", unidade: "un", valorUnitCents: pr("guia_48", 17.8), regra: "auto", fator: null },
    { chave: "parafuso_cx", descricao: "Parafuso GN25 — caixa 1.000", unidade: "cx", valorUnitCents: pr("parafuso_gn25", 92), regra: "auto", fator: null },
    { chave: "parafuso_cento", descricao: "Parafuso GN25 — cento", unidade: "cx", valorUnitCents: pr("parafuso_cento", 9.2), regra: "auto", fator: null },
    { chave: "massa", descricao: "Massa para juntas — saco 20 kg", unidade: "un", valorUnitCents: pr("massa_20kg", 79), regra: "auto", fator: null },
    { chave: "massa_5kg", descricao: "Massa para juntas — saco 5 kg", unidade: "un", valorUnitCents: pr("massa_5kg", 19.75), regra: "auto", fator: null },
    { chave: "fita", descricao: "Fita de papel — rolo 150 m", unidade: "un", valorUnitCents: pr("fita_150m", 46), regra: "auto", fator: null },
    { chave: "fita_50m", descricao: "Fita de papel — rolo 50 m", unidade: "un", valorUnitCents: pr("fita_50m", 15.33), regra: "auto", fator: null },
    { chave: "parafuso_metal_metal", descricao: "Parafuso metal-metal 4,2 × 13 mm — cento", unidade: "cx", valorUnitCents: pr("parafuso_metal_metal_cento", 7.8), regra: "auto", fator: null },
    { chave: "bucha_parafuso_42x40", descricao: "Bucha S6 + parafuso 4,2 × 40 mm — cento", unidade: "cx", valorUnitCents: pr("bucha_parafuso_cento", 7.8), regra: "auto", fator: null },
  ],
  forro: [
    { chave: "placa", descricao: "Chapa drywall 1,80 × 1,20 × 12,5 mm", unidade: "un", valorUnitCents: pr("placa_std_125", 62), regra: "auto", fator: null },
    { chave: "f530", descricao: "Perfil F530 — barra 3 m (a cada 0,60 m)", unidade: "un", valorUnitCents: pr("perfil_f530", 23.5), regra: "auto", fator: null },
    { chave: "guia", descricao: "Canaleta perimetral F47 — barra 3 m", unidade: "un", valorUnitCents: pr("canaleta_f47", 16.9), regra: "auto", fator: null },
    { chave: "pendural", descricao: "Pendural regulável (grade 1,20 × 1,20 m)", unidade: "un", valorUnitCents: pr("pendural_reg", 5.2), regra: "auto", fator: null },
    { chave: "parafuso_cx", descricao: "Parafuso GN25 — caixa 1.000", unidade: "cx", valorUnitCents: pr("parafuso_gn25", 92), regra: "auto", fator: null },
    { chave: "massa", descricao: "Massa para juntas — saco 20 kg", unidade: "un", valorUnitCents: pr("massa_20kg", 79), regra: "auto", fator: null },
    { chave: "fita", descricao: "Fita de papel — rolo 150 m", unidade: "un", valorUnitCents: pr("fita_150m", 46), regra: "auto", fator: null },
  ],
  piso: [
    { chave: "piso", descricao: "Piso vinílico em régua (m²)", unidade: "m²", valorUnitCents: pr("piso_vinilico_m2", 89), regra: "auto", fator: null },
    { chave: "cola_piso", descricao: "Cola para piso vinílico", unidade: "kg", valorUnitCents: pr("cola_piso", 28), regra: "auto", fator: null },
    { chave: "rodape_pvc", descricao: "Rodapé PVC — barra 2,40 m", unidade: "un", valorUnitCents: pr("rodape", 34), regra: "auto", fator: null },
  ],
};

Object.assign(templatesPadrao, templatesBase);
Object.assign(templatesPadrao, templatesNovos);
