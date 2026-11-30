/** Coleta do formulario de cotacao pelo Direct. */
import { extrairMetragem, extrairServicos, refinarServico, GENERICOS, reclamouDeRepeticao, numeroEscrito } from "@/lib/instagram-dm";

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
  /** cliente não soube a metragem: não trava a conversa por causa de um campo */
  areaIndefinida?: boolean;
  /** quantas vezes cada campo já foi perguntado sem resposta (anti-repetição) */
  tentativas?: Record<string, number>;
  /** item cuja metragem está sendo perguntada agora */
  foco?: string;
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
  // quem não sabe a metragem segue a conversa: a visita técnica mede depois
  if (!d.areaIndefinida && lista.some((i) => !i.area)) return "area";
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
  const linhas = lista.map((i) => `• ${i.servico} — ${i.area ? `${i.area} m²` : "metragem a confirmar"}`);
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
  // reclamação não é dado: não deixa "já passei isso" virar cidade/nome
  if (reclamouDeRepeticao(texto)) return { etapa: estado.etapa, dados: estado.dados };
  const naoSei = /^(n[ãa]o\s+sei|n\s*sei|nao tenho|não tenho|nao lembro|não lembro|depois eu vejo)\b/i.test(t);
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

  // resposta curta ("2", "1", "12") preenche o campo que está sendo perguntado.
  // Sem isso o funil travava: perguntava m² pra sempre e o cliente só digitava o número.
  const soNumero = /^\d{1,4}([.,]\d{1,2})?\s*(m2|m²|metros?)?$/.test(t);
  const porExtenso = soNumero ? null : numeroEscrito(texto);
  if (!metragem && (soNumero || porExtenso !== null)) {
    const valor = soNumero ? numero(t) : porExtenso;
    const pendente = faltando(dados);
    if (valor) {
      if (pendente === "area") {
        const alvo = dados.itens!.find((i) => !i.area);
        if (alvo) alvo.area = valor;
      } else if (pendente === "ambientes" && valor <= 200) {
        dados.ambientes = valor;
      } else if (pendente === "area" || (dados.itens!.length && dados.itens!.every((i) => i.area))) {
        // número depois da metragem: guarda como detalhe, não como cidade/bairro
        dados.detalhes = [dados.detalhes, `medida citada: ${valor}`].filter(Boolean).join(" · ");
      }
    }
  }

  // "não sei a metragem" não pode virar loop
  if (!dados.areaIndefinida && /n[ãa]o\s+(sei|tenho|lembro|consigo)|n\s*sei\b|sem\s+medida|depois\s+eu\s+vejo/i.test(t)) {
    if (dados.itens!.length && dados.itens!.some((i) => !i.area)) {
      dados.areaIndefinida = true;
      dados.detalhes = [dados.detalhes, "cliente não informou a metragem"].filter(Boolean).join(" · ");
    }
  }

  if (etapa === "servico" && dados.itens!.length) etapa = "area";
  if (etapa === "area" && dados.itens!.length && (dados.areaIndefinida || !dados.itens!.some((i) => !i.area))) etapa = "tipo";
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
    // "1", "um só", "dois" não são cidade
    const naoCidade = /^\d+$/.test(c) || /^(um|dois|tr[eê]s|quatro|cinco)\s*(s[oó])?$/i.test(c);
    if (c.length >= 2 && !/\?/.test(c) && !naoCidade && !naoSei) { dados.cidade = c.slice(0, 80); etapa = "bairro"; }
  } else if (etapa === "bairro") {
    const b = limpar(texto).replace(/^bairro\s+(de\s+|do\s+|da\s+)?/i, "");
    if (b.length >= 2 && !/\?/.test(b) && !naoSei) { dados.bairro = b.slice(0, 80); etapa = "prazo"; }
  } else if (etapa === "prazo") {
    if (t.length >= 2 && !/\?/.test(t) && !naoSei) { dados.prazo = texto.slice(0, 60); etapa = "nome"; }
  } else if (etapa === "nome") {
    let n = limpar(texto).replace(/^(meu nome (e|é)|me chamo|sou (o|a))\s+/i, "");
    // "Ronan, Tirol" = nome + bairro na mesma mensagem
    if (n.includes(",") && !dados.bairro) {
      const [nomeParte, ...resto] = n.split(",");
      n = nomeParte.trim();
      const bairroParte = resto.join(" ").replace(/^bairro\s+/i, "").trim();
      if (bairroParte.length >= 2) dados.bairro = bairroParte.slice(0, 80);
    }
    if (n.length >= 2 && !/\d/.test(n) && !/\?/.test(n) && !naoSei) { dados.nome = n.slice(0, 120); etapa = "whatsapp"; }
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

/** Segunda tentativa no mesmo campo: pergunta mais fácil, nunca a mesma frase. */
const ALTERNATIVAS: Record<string, string> = {
  area: "Pode chutar pela comparação: um quarto tem uns 12 m², uma sala uns 25 m². É mais ou menos quanto?",
  ambientes: "Quantos ambientes no total? Se for um só, responde 1.",
  tipo: "É casa/apartamento (residencial) ou loja/escritório (comercial)?",
  cidade: "Em qual cidade fica a obra? (BH, Contagem, Betim…)",
  bairro: "Qual o bairro?",
  prazo: "É pra já, este mês ou sem pressa?",
  nome: "Como te chamo?",
  whatsapp: "Me manda o WhatsApp com DDD, só os números.",
  especificar: "Me diz só o tipo: PVC, modular ou gesso? Isso já resolve.",
};

function resumoCurto(d: Dados): string {
  return itens(d)
    .map((i) => `${i.servico}${i.area ? ` em ${i.area} m²` : " (medida a confirmar)"}`)
    .join(" + ");
}

/** Saída limpa: para de perguntar e passa pro Ronan em vez de travar a conversa. */
function passagemHumano(d: Dados): string {
  const resumo = resumoCurto(d);
  const onde = d.cidade ? ` em ${d.cidade}` : "";
  const nome = d.nome ? `${d.nome}, ` : "";
  const canal = d.whatsapp ? "no WhatsApp" : "aqui no Direct mesmo";
  return `Beleza, ${nome}não pergunto mais. Já registrei ${resumo || "o que você mandou"}${onde}. O Ronan te chama ${canal} pra acertar o resto.`;
}

export function atender(texto: string, estado: Estado): { estado: Estado; resposta: string; completo: boolean; handoff?: boolean } {
  const novo = absorver(texto, estado);
  const falta = faltando(novo.dados);

  // cliente reclamando de repetição: encerra a coleta em vez de perguntar de novo
  const reclamou = reclamouDeRepeticao(texto);
  if (reclamou && (itens(novo.dados).length > 0 || falta === null)) {
    return {
      estado: { etapa: "fim", dados: novo.dados },
      completo: true,
      handoff: true,
      resposta: passagemHumano(novo.dados),
    };
  }

  if (!falta) {
    const d = novo.dados;
    return {
      estado: { etapa: "fim", dados: d },
      completo: true,
      resposta: `Pedido registrado, ${d.nome?.split(" ")[0]}! O resumo está comigo e o orçamento chega pelo WhatsApp que você passou. Obrigado!`,
    };
  }

  const tentativas = { ...(novo.dados.tentativas ?? {}) };
  // foco = item que está sendo medido: perguntar m² do item 2 não é repetir o item 1
  const foco = falta === "area" ? itens(novo.dados).find((i) => !i.area)?.servico ?? "" : "";
  const chave = foco ? `${falta}::${foco}` : falta;
  const repetiu = estado.etapa === falta && (falta !== "area" || (estado.dados.foco ?? "") === foco);
  tentativas[chave] = repetiu ? (tentativas[chave] ?? 1) + 1 : 1;

  // metragem não vale travar a conversa: na terceira tentativa assume "a medir" e segue
  if (falta === "area" && tentativas[chave] >= 3) {
    const dadosSemArea: Dados = {
      ...novo.dados,
      tentativas,
      foco,
      areaIndefinida: true,
      detalhes: [novo.dados.detalhes, "metragem a confirmar na visita"].filter(Boolean).join(" · "),
    };
    const proxima = faltando(dadosSemArea);
    if (!proxima) {
      return {
        estado: { etapa: "fim", dados: dadosSemArea },
        completo: true,
        resposta: `Pedido registrado, ${dadosSemArea.nome?.split(" ")[0] ?? ""}! A metragem a gente confere na visita. O orçamento chega pelo WhatsApp.`,
      };
    }
    return {
      estado: { etapa: proxima, dados: dadosSemArea },
      completo: false,
      resposta: proxima === "confirmar"
        ? `${resumoPedido(dadosSemArea)}\n${PERGUNTAS.confirmar}`
        : PERGUNTAS[proxima] ?? "",
    };
  }

  // terceira vez no mesmo campo: assume o que falta e passa pro humano
  if (tentativas[chave] >= 3) {
    const dadosFim: Dados = {
      ...novo.dados,
      tentativas,
      ...(falta === "area" ? { areaIndefinida: true } : {}),
      detalhes: [novo.dados.detalhes, `campo sem resposta: ${falta}`].filter(Boolean).join(" · "),
    };
    return { estado: { etapa: "fim", dados: dadosFim }, completo: true, handoff: true, resposta: passagemHumano(dadosFim) };
  }

  const prefixo = eco(estado.dados, novo.dados);
  const semMedida = !estado.dados.areaIndefinida && Boolean(novo.dados.areaIndefinida);
  let pergunta: string;
  if (repetiu && ALTERNATIVAS[falta]) pergunta = ALTERNATIVAS[falta];
  else if (falta === "especificar") pergunta = perguntaEspecificar(itens(novo.dados).find((i) => GENERICOS.has(i.servico))?.servico);
  else if (falta === "area") pergunta = perguntaDeArea(novo.dados);
  else if (falta === "confirmar") pergunta = `${resumoPedido(novo.dados)}\n${PERGUNTAS.confirmar}`;
  else if (falta === "corrigir") pergunta = "Certo, me diz o que corrigir (metragem, serviço, cidade…).";
  else pergunta = PERGUNTAS[falta] ?? "";

  return {
    estado: { etapa: falta, dados: { ...novo.dados, tentativas, foco } },
    completo: false,
    resposta: falta === "confirmar" || repetiu ? pergunta : semMedida ? `Sem problema, a gente mede na visita. ${pergunta}` : prefixo ? `${prefixo} ${pergunta}` : pergunta,
  };
}
