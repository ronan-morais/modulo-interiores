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

const SISTEMA = `Atendimento do Direct da Módulo Interiores (obra a seco em BH: drywall, forros, pisos, móveis sob medida e manutenção).

Responda em no máximo 2 frases curtas e 1 pergunta; português do Brasil, direto.
Nunca informe preço, prazo fechado, desconto ou link.
Nunca saia do assunto da conversa: se o cliente mudar de tema, traga de volta em uma frase ("sobre a obra, me confirma...").
Nunca repita uma pergunta que você já fez. Se o cliente reclamar de repetição, peça desculpa em 5 palavras e siga.
O campo "Etapa" é o único dado que falta: pergunte SÓ sobre ele, uma vez.
Se o cliente já respondeu a Etapa (mesmo com número solto ou "é"/"sim"), NÃO pergunte de novo — registre em dados e avance.
Não use markdown.

Devolva só JSON: {"resposta":"...","dados":{}} com os campos que o cliente informou, quando houver: servico ("Parede de drywall"|"Móveis de drywall"|"Forro de PVC"|"Forro modular"|"Forro em gesso"|"Piso modular"|"Piso vinílico"|"Manutenção e reparo"), area (número m²), tipo ("Residencial"|"Comercial"), ambientes (número), cidade, bairro, prazo, nome, whatsapp.`;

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

  const confirmados = Object.entries(estado.dados)
    .filter(([, valor]) => valor !== undefined && valor !== null && valor !== "")
    .map(([campo, valor]) => `${campo}=${valor}`)
    .join(", ");
  const contexto = [
    `Etapa (campo pendente): ${estado.etapa || "inicio"}`,
    confirmados ? `Já temos: ${confirmados}` : "Nada coletado ainda.",
    historico.recebidos.length ? `Cliente disse: ${historico.recebidos.slice(-2).join(" | ")}` : "",
    historico.respostas.length
      ? `Sua última mensagem (NÃO repita isto): ${historico.respostas[historico.respostas.length - 1].slice(0, 200)}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const controle = new AbortController();
  const prazo = setTimeout(() => controle.abort(), 8000);
  try {
    const resposta = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${chave}` },
      signal: controle.signal,
      body: JSON.stringify({
        model: modelo,
        temperature: 0.2,
        max_tokens: 120,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SISTEMA },
          { role: "user", content: `${contexto}\n\nMensagem do cliente: """${texto.slice(0, 400)}"""` },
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
    const fala = typeof cru.resposta === "string" ? cru.resposta.trim().slice(0, 320) : "";
    if (!fala) return null;
    if (/r\$|https?:\/\/|www\./i.test(fala)) {
      console.error("[ig-ia] resposta com preco/link descartada");
      return null;
    }

    return { resposta: fala, dados: limparDados(cru.dados) };
  } catch (erro) {
    console.error("[ig-ia] falhou", String(erro).slice(0, 200));
    return null;
  } finally {
    clearTimeout(prazo);
  }
}
