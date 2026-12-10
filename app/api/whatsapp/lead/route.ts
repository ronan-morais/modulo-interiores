import { NextResponse } from "next/server";

import { createLead, garantirClienteDoLead } from "@/lib/crm";
import { ensureSchema } from "@/lib/db";
import { quoteOptions } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/whatsapp/lead — registra no CRM um contato vindo do WhatsApp.
 *
 * Usado pelo perfil Hermes `atendimento` (número business) depois que o
 * agente qualifica o pedido na conversa. Mesmo contrato do Instagram Direct:
 * grava em `orcamentos` com origem `whatsapp` e cria/vincula o cliente.
 *
 * Authorization: Bearer <LEADS_API_TOKEN>
 * Body: { nome, whatsapp, cidade?, bairro?, tipo_imovel?, prazo?, ambientes?,
 *         detalhes?, servicos?: [{ id?, titulo?, area? }] }
 */
function token(): string | undefined {
  return process.env.LEADS_API_TOKEN ?? process.env.LEADS_API_KEY;
}

function authorized(request: Request): boolean {
  const expected = token();
  if (!expected) return false;
  const header = request.headers.get("authorization") ?? "";
  return header.replace(/^Bearer\s+/i, "").trim() === expected;
}

function texto(valor: unknown, max: number): string {
  if (typeof valor !== "string") return "";
  return valor.trim().slice(0, max);
}

function inteiro(valor: unknown, min: number, max: number): number | null {
  if (valor === null || valor === undefined || valor === "") return null;
  const n = typeof valor === "number" ? valor : Number(String(valor).replace(",", "."));
  if (!Number.isFinite(n)) return null;
  const r = Math.round(n);
  return r >= min && r <= max ? r : null;
}

function normalizar(valor: string): string {
  return valor
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

type ServicoEntrada = { id?: unknown; titulo?: unknown; servico?: unknown; area?: unknown };

function resolverServico(entrada: ServicoEntrada): { id: string; titulo: string; area: number | null } | null {
  const bruto = texto(entrada.id, 80) || texto(entrada.titulo, 120) || texto(entrada.servico, 120);
  const alvo = normalizar(bruto);
  if (!alvo) return null;

  let achado = quoteOptions.find((option) => option.id === bruto);
  if (!achado) achado = quoteOptions.find((option) => normalizar(option.title) === alvo);
  if (!achado) {
    achado = quoteOptions.find((option) => {
      const titulo = normalizar(option.title);
      return titulo.includes(alvo) || alvo.includes(titulo);
    });
  }

  const area = inteiro(entrada.area, 1, 100_000);
  if (achado) return { id: achado.id, titulo: achado.title, area };
  // Serviço fora do catálogo: mantém o que o cliente falou, com id derivado.
  return { id: alvo.replace(/ /g, "-").slice(0, 60), titulo: bruto.slice(0, 120), area };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get("ping") === "1") {
    return NextResponse.json({ ok: true, token: Boolean(token()) });
  }
  return NextResponse.json({ error: "use POST" }, { status: 405 });
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "json invalido" }, { status: 400 });
  }

  const nome = texto(payload.nome, 120) || "Contato WhatsApp";
  const whatsapp = texto(payload.whatsapp, 40) || null;

  const servicosBrutos = Array.isArray(payload.servicos) ? payload.servicos : [];
  const servicos = servicosBrutos
    .filter((item): item is ServicoEntrada => Boolean(item) && typeof item === "object")
    .slice(0, 8)
    .map(resolverServico)
    .filter((item): item is { id: string; titulo: string; area: number | null } => Boolean(item));

  if (servicos.length === 0) {
    const unico = resolverServico({ titulo: payload.servico });
    if (unico) servicos.push(unico);
  }

  const detalhes = [
    texto(payload.detalhes, 1800),
    texto(payload.observacoes, 400),
  ]
    .filter(Boolean)
    .join("\n");

  try {
    await ensureSchema();
    const leadId = await createLead({
      nome,
      whatsapp: whatsapp ?? "",
      email: texto(payload.email, 160),
      servicos: servicos.length > 0 ? servicos : [{ id: "a-definir", titulo: "A definir", area: null }],
      tipoImovel: texto(payload.tipo_imovel, 40) || "Residencial",
      areaM2: inteiro(payload.area_m2, 1, 100_000),
      ambientes: inteiro(payload.ambientes, 1, 200),
      cidade: texto(payload.cidade, 80) || "Belo Horizonte",
      bairro: texto(payload.bairro, 80),
      prazo: texto(payload.prazo, 60) || "A definir",
      detalhes,
      notas: texto(payload.notas, 400),
      origem: "whatsapp",
    });

    let clienteId: number | null = null;
    try {
      clienteId = await garantirClienteDoLead(leadId, "WhatsApp");
    } catch (erro) {
      console.error("Falha ao criar cliente do lead WhatsApp", erro);
    }

    return NextResponse.json({ ok: true, lead: leadId, cliente: clienteId }, { status: 201 });
  } catch (erro) {
    console.error("Falha ao salvar lead do WhatsApp", erro);
    return NextResponse.json({ error: "storage_unavailable" }, { status: 503 });
  }
}
