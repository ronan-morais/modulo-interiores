/**
 * Fallback de IA no atendimento do Direct (aprovado pelo Ronan em 30/11/2026).
 *
 * Papel: só entra quando o roteiro determinístico NÃO entendeu a mensagem.
 * O roteiro continua dono dos campos do orçamento (serviço, metragem, cidade…) —
 * preço e prazo nunca saem daqui.
 */
import type { Dados, Estado } from "@/lib/ig-atendimento";

type RespostaIA = {
  resposta: string;
  dados: Dados;
};

const SISTEMA = `Você atende o Direct da Módulo Interiores, empresa de obra a seco em Belo Horizonte e região metropolitana (drywall, forros, pisos e móveis sob medida).

Como falar:
- português do Brasil, direto e cordial, no máximo 3 frases curtas.
- uma pergunta por mensagem, só a próxima informação que falta.
- nunca invente preço, prazo fechado, desconto ou garantia. Valor só depois de medir: "passo pro Ronan com a metragem".
- nunca mande link, a não ser que o cliente peça.
- se o cliente já disse algo, não pergunte de novo.

Sua tarefa: entender a mensagem, responder como a Módulo responderia, e devolver em JSON os campos que o cliente informou:
{"resposta": "...", "dados": {"servico":"...","area":12,"tipo":"Residencial|Comercial","ambientes":2,"cidade":"...","bairro":"...","prazo":"...","nome":"...","whatsapp":"..."}}

Regras do JSON:
- só inclua campos que o cliente realmente informou nesta conversa;
- "servico" sempre no padrão: "Parede de drywall", "Móveis de drywall", "Forro de PVC", "Forro modular", "Forro em gesso", "Piso modular", "Piso vinílico" ou "Manutenção e reparo";
- "area" é número (m²), sem unidade;
- se não souber, omita o campo.
- responda APENAS o JSON, sem markdown.`;

function credenciais() {
  const chave =
    process.env.IG_IA_API_KEY ??
    process.env.DEEPSEEK_API_KEY ??
    process.env.OPENAI_API_KEY ??
    "";
  const base =
    process.env.IG_IA_BASE_URL ??
    (process.env.DEEPSEEK_API_KEY ? "https://api.deepseek.com/v1" : "https://api.openai.com/v1");
  const modelo =
    process.env.IG_IA_MODEL ?? (process.env.DEEPSEEK_API_KEY ? "deepseek-chat" : "gpt-4o-mini");
  return { chave, base, modelo };
}

export function iaDisponivel(): boolean {
  return Boolean(credenciais().chave);
}

function limparDados(bruto: unknown): Dados {
  const dados: Dados = {};
  if (!bruto || typeof bruto !== "object") return dados;
  const obj = bruto as Record<string, unknown>;
  const texto = (valor: unknown, max: number) =>
    typeof valor === "string" && valor.trim() ? valor.trim().slice(0, max) : undefined;

  dados.servico = texto(obj.servico, 60);
  dados.tipo = texto(obj.tipo, 30);
  dados.cidade = texto(obj.cidade, 80);
  dados.bairro = texto(obj.bairro, 80);
  dados.prazo = texto(obj.prazo, 60);
  dados.nome = texto(obj.nome, 120);
  dados.whatsapp = texto(obj.whatsapp, 30);

  const numero = (valor: unknown) => {
    const n = typeof valor === "number" ? valor : Number(String(valor ?? "").replace(",", "."));
    return Number.isFinite(n) && n > 0 && n <= 100000 ? Math.round(n) : undefined;
  };
  dados.area = numero(obj.area);
  dados.ambientes = numero(obj.ambientes);

  for (const chave of Object.keys(dados) as (keyof Dados)[]) {
    if (dados[chave] === undefined) delete dados[chave];
  }
  return dados;
}

export async function responderComIA(
  texto: string,
  estado: Estado,
  historico: { recebidos: string[]; respostas: string[] },
): Promise<RespostaIA | null> {
  const { chave, base, modelo } = credenciais();
  if (!chave) return null;

  const contexto = [
    `Etapa da coleta: ${estado.etapa || "inicio"}`,
    `Dados já confirmados: ${JSON.stringify(estado.dados)}`,
    historico.recebidos.length
      ? `Últimas mensagens do cliente: ${historico.recebidos.slice(-3).join(" | ")}`
      : "Primeira mensagem do cliente.",
  ].join("\n");

  const controle = new AbortController();
  const prazo = setTimeout(() => controle.abort(), 9000);
  try {
    const resposta = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${chave}` },
      signal: controle.signal,
      body: JSON.stringify({
        model: modelo,
        temperature: 0.3,
        max_tokens: 320,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SISTEMA },
          { role: "user", content: `${contexto}\n\nMensagem do cliente: """${texto.slice(0, 800)}"""` },
        ],
      }),
    });

    if (!resposta.ok) {
      console.error("[ig-ia] http", resposta.status, (await resposta.text()).slice(0, 200));
      return null;
    }

    const corpo = (await resposta.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const conteudo = corpo.choices?.[0]?.message?.content ?? "";
    const json = conteudo.slice(conteudo.indexOf("{"), conteudo.lastIndexOf("}") + 1);
    if (!json) return null;

    const cru = JSON.parse(json) as { resposta?: unknown; dados?: unknown };
    const fala = typeof cru.resposta === "string" ? cru.resposta.trim().slice(0, 700) : "";
    if (!fala) return null;

    return { resposta: fala, dados: limparDados(cru.dados) };
  } catch (erro) {
    console.error("[ig-ia] falhou", String(erro).slice(0, 200));
    return null;
  } finally {
    clearTimeout(prazo);
  }
}
