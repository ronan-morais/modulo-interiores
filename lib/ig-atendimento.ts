/** Coleta do formulario de cotacao pelo Direct. */
import { extrairMetragem, extrairServicos, refinarServico, GENERICOS } from "@/lib/instagram-dm";

export type ItemServico = { servico: string; area?: number };

export type Dados = {
  /** espelho do primeiro item, mantido pro CRM e pra IA */
  servico?: string;
  area?: number;
  /** um item por serviço pedido (o cliente pode pedir forro + parede) */
  itens?: ItemServico[];
  tipo?: string;
  ambientes?: number;
  cidade?: string;
  bairro?: string;
  prazo?: string;
  nome?: string;
  whatsapp?: string;
  detalhes?: string;
  confirmado?: boolean;
};

export type Estado = { etapa: string; dados: Dados };

const ORDEM = ["servico", "area", "tipo", "ambientes", "cidade", "bairro", "prazo", "nome", "whatsapp", "confirmar"] as const;

export const PERGUNTAS: Record<string, string> = {
  servico: "Qual serviço você precisa? (parede de drywall, forro, piso, móvel sob medida...)",
  area: "Quantos metros quadrados, mais ou menos?",
  tipo: "E o imóvel: residencial ou comercial?",
  ambientes: "Quantos ambientes entram na obra?",
  cidade: "Em qual cidade?",
  bairro: "Qual bairro?",
  prazo: "Pra quando você precisa? (este mês, em 30 dias, sem pressa)",
  nome: "Qual seu nome?",
  whatsapp: "Me passa um WhatsApp pra contato.",
  confirmar: "Tá certo assim? Responda SIM pra eu registrar o pedido.",
};

const AFIRMA = /^(sim|s|isso|isso mesmo|confirmo|confirmado|certo|correto|pode|pode ser|ok|okay|blz|beleza|ta certo|tá certo|exato|perfeito|positivo)\b/i;
const NEGA = /^(n[ãa]o|errado|errado|corrige|corrigir|tem erro|falta|não está)\b/i;

export function itens(d: Dados): ItemServico[] {
  if (d.itens && d.itens.length) return d.itens;
  if (d.servico) return [{ servico: d.servico, area: d.area }];
  return [];
}

function espelhar(d: Dados): Dados {
  const lista = itens(d);
  if (lista.length) {
    d.itens = lista;
    d.servico = lista[0].servico;
    if (lista[0].area !== undefined) d.area = lista[0].area;
  }
  return d;
}

export function faltando(d: Dados): string | null {
  const lista = itens(d);
  if (!lista.length) return "servico";
  if (lista.some((i) => GENERICOS.has(i.servico))) return "especificar";
  if (lista.some((i) => !i.area)) return "area";
  for (const campo of ORDEM) {
    if (campo === "servico" || campo === "area") continue;
    const valor = d[campo as keyof Dados];
    if (valor === undefined || valor === null || valor === "") {
      if (campo === "confirmar") return d.confirmado === true ? null : "confirmar";
      return campo;
    }
  }
  return d.confirmado === true ? null : "confirmar";
}

/** Texto do resumo que o cliente confirma antes de virar pedido no CRM. */
export function resumoPedido(d: Dados): string {
  const lista = itens(d);
  const linhas = lista.map((i) => `• ${i.servico} — ${i.area ?? "?"} m²`);
  const local = [d.cidade, d.bairro].filter(Boolean).join(" / ");
  return [
    "Confere pra mim:",
    ...linhas,
    `${d.tipo ?? "-"}, ${d.ambientes ?? "?"} ambiente(s)`,
    `${local || "-"} · prazo: ${d.prazo ?? "-"}`,
    `${d.nome ?? "-"} · ${d.whatsapp ?? "-"}`,
  ].join("\n");
}

function limpar(t: string): string {
  return t.replace(/^(meu nome e|meu nome é|sou o|sou a|e o|é o|e a|é a|fica em|fica no|moro em|moro no)\s+/i, "").trim();
}

function numero(t: string): number | null {
  const m = t.match(/\d{1,4}([.,]\d{1,2})?/);
  if (!m) return null;
  const n = Number(m[1] ? m[0].replace(",", ".") : m[0]);
  return Number.isFinite(n) && n > 0 && n <= 100000 ? Math.round(n) : null;
}

/** Lê a mensagem e preenche o campo que está sendo perguntado (e atalhos). */
export function absorver(texto: string, estado: Estado): Estado {
  const t = texto.toLowerCase().trim();
  const dados: Dados = { ...estado.dados, itens: [...itens(estado.dados)] };
  let etapa = estado.etapa || "servico";

  // atalhos: serviços e metragem podem vir em qualquer mensagem
  for (const nome of extrairServicos(texto)) {
    if (GENERICOS.has(nome) && dados.itens!.length && !dados.itens!.some((i) => GENERICOS.has(i.servico))) continue;
    if (!dados.itens!.some((i) => i.servico === nome)) dados.itens!.push({ servico: nome });
  }

  // refino de genérico ("Piso" -> "Piso vinílico")
  dados.itens = dados.itens!.map((item) => {
    if (!GENERICOS.has(item.servico)) return item;
    const refinado = refinarServico(item.servico, t);
    return refinado ? { ...item, servico: refinado } : item;
  });

  const metragem = extrairMetragem(texto);
  if (metragem) {
    const valor = numero(metragem);
    if (valor) {
      const mencionados = extrairServicos(texto);
      const alvo =
        dados.itens!.find((i) => !i.area) ??
        (mencionados.length ? dados.itens!.find((i) => mencionados.includes(i.servico)) : undefined) ??
        (dados.itens!.length === 1 ? dados.itens![0] : undefined);
      if (alvo) alvo.area = valor;
    }
  }

  if (etapa === "servico" && dados.itens!.length) etapa = "area";
  if (etapa === "area" && dados.itens!.length && !dados.itens!.some((i) => !i.area)) etapa = "tipo";
  if (etapa !== estado.etapa) return { etapa, dados: espelhar(dados) };

  // um campo por mensagem: o que não foi respondido agora fica pra próxima
  if (etapa === "confirmar") {
    if (AFIRMA.test(t)) {
      dados.confirmado = true;
      return { etapa: "fim", dados: espelhar(dados) };
    }
    if (NEGA.test(t)) {
      return { etapa: "corrigir", dados: espelhar(dados) };
    }
  } else if (etapa === "corrigir") {
    if (metragem || extrairServicos(texto).length) {
      return { etapa: "confirmar", dados: espelhar(dados) };
    }
    return { etapa: "corrigir", dados: espelhar(dados) };
  } else if (etapa === "tipo") {
    if (/comercial|loja|escritorio|escritório|clinica|clínica|galpao|galpão/.test(t)) { dados.tipo = "Comercial"; etapa = "ambientes"; }
    else if (/residencial|casa|apartamento|apto|sobrado|cozinha|quarto|sala/.test(t)) { dados.tipo = "Residencial"; etapa = "ambientes"; }
  } else if (etapa === "ambientes") {
    const n = numero(t);
    if (n && n <= 200) { dados.ambientes = n; etapa = "cidade"; }
  } else if (etapa === "cidade") {
    const c = limpar(texto);
    if (c.length >= 2 && !/\?/.test(c)) { dados.cidade = c.slice(0, 80); etapa = "bairro"; }
  } else if (etapa === "bairro") {
    const b = limpar(texto).replace(/^bairro\s+(de\s+|do\s+|da\s+)?/i, "");
    if (b.length >= 2 && !/\?/.test(b)) { dados.bairro = b.slice(0, 80); etapa = "prazo"; }
  } else if (etapa === "prazo") {
    if (t.length >= 2 && !/\?/.test(t)) { dados.prazo = texto.slice(0, 60); etapa = "nome"; }
  } else if (etapa === "nome") {
    let n = limpar(texto).replace(/^(meu nome (e|é)|me chamo|sou (o|a))\s+/i, "");
    // "Ronan, Tirol" = nome + bairro na mesma mensagem
    if (n.includes(",") && !dados.bairro) {
      const [nomeParte, ...resto] = n.split(",");
      n = nomeParte.trim();
      const bairroParte = resto.join(" ").replace(/^bairro\s+/i, "").trim();
      if (bairroParte.length >= 2) dados.bairro = bairroParte.slice(0, 80);
    }
    if (n.length >= 2 && !/\d/.test(n) && !/\?/.test(n)) { dados.nome = n.slice(0, 120); etapa = "whatsapp"; }
  } else if (etapa === "whatsapp") {
    const digitos = texto.replace(/\D/g, "");
    if (digitos.length >= 10) {
      dados.whatsapp = digitos.length >= 12
        ? texto.slice(0, 160)
        : `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
      etapa = "confirmar";
    }
  }
  return { etapa, dados: espelhar(dados) };
}

function eco(antes: Dados, depois: Dados): string {
  const novos = itens(depois).filter((i) => !itens(antes).some((a) => a.servico === i.servico));
  if (novos.length) return `${novos.map((i) => i.servico).join(" + ")}, certo.`;
  if (depois.area && depois.area !== antes.area) return `${depois.area} m2, anotado.`;
  if (depois.tipo && depois.tipo !== antes.tipo) return `${depois.tipo}, ok.`;
  if (depois.nome && depois.nome !== antes.nome) return `Prazer, ${depois.nome}.`;
  return "";
}

function perguntaDeArea(d: Dados): string {
  const pendencias = itens(d).filter((i) => !i.area);
  if (pendencias.length === 1 && itens(d).length === 1) return PERGUNTAS.area;
  const alvo = pendencias[0];
  return alvo ? `Quantos m² de ${alvo.servico}?` : PERGUNTAS.area;
}

function perguntaEspecificar(servico?: string): string {
  if (servico === "Piso") return "Piso tem dois: vinílico (régua/manta, imita madeira) ou modular (elevado, acesso ao piso). Qual é?";
  if (servico === "Forro") return "Forro pode ser de PVC, modular ou em gesso. Qual você quer?";
  return "Me diz qual tipo você quer.";
}

export function atender(texto: string, estado: Estado): { estado: Estado; resposta: string; completo: boolean } {
  const novo = absorver(texto, estado);
  const falta = faltando(novo.dados);

  if (!falta) {
    const d = novo.dados;
    return {
      estado: { etapa: "fim", dados: d },
      completo: true,
      resposta: `Pedido registrado, ${d.nome?.split(" ")[0]}! O resumo está comigo e o orçamento chega pelo WhatsApp que você passou. Obrigado!`,
    };
  }

  const prefixo = eco(estado.dados, novo.dados);
  let pergunta: string;
  if (falta === "especificar") pergunta = perguntaEspecificar(itens(novo.dados).find((i) => GENERICOS.has(i.servico))?.servico);
  else if (falta === "area") pergunta = perguntaDeArea(novo.dados);
  else if (falta === "confirmar") pergunta = `${resumoPedido(novo.dados)}\n${PERGUNTAS.confirmar}`;
  else if (falta === "corrigir") pergunta = "Certo, me diz o que corrigir (metragem, serviço, cidade…).";
  else pergunta = PERGUNTAS[falta] ?? "";

  return {
    estado: { etapa: falta, dados: novo.dados },
    completo: false,
    resposta: falta === "confirmar" ? pergunta : prefixo ? `${prefixo} ${pergunta}` : pergunta,
  };
}
