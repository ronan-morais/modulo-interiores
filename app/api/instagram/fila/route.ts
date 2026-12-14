import { NextResponse } from "next/server";
import {
  agendarPost,
  importarPost,
  listarFila,
  marcarErro,
  marcarPublicado,
  proximoDevido,
} from "@/lib/ig-fila";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(request: Request): boolean {
  const token = process.env.LEADS_API_TOKEN ?? process.env.LEADS_API_KEY;
  if (!token) return false;
  const header = request.headers.get("authorization") ?? "";
  return header.replace(/^Bearer\s+/i, "").trim() === token;
}

/** Próximo post que venceu: é o que o cron precisa publicar agora. */
export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  if (url.searchParams.get("todos") === "1") {
    return NextResponse.json(await listarFila());
  }

  const post = await proximoDevido();
  return NextResponse.json({ post });
}

/**
 * O cron avisa o que aconteceu com o post.
 * POST { id, acao: "publicado" | "erro" | "agendar", permalink?, publicadoEm?, erro?, quando? }
 */
export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "json invalido" }, { status: 400 });
  }

  const acao = String(body.acao ?? "").trim();
  const id = Number(body.id);

  if (acao === "importar") {
    const itens = Array.isArray(body.itens) ? body.itens : [];
    let total = 0;
    for (const bruto of itens) {
      const item = bruto as Record<string, unknown>;
      const titulo = String(item.titulo ?? "").trim();
      if (!titulo) continue;
      await importarPost({
        slug: item.slug ? String(item.slug) : null,
        titulo,
        tipo: String(item.tipo ?? "carrossel"),
        legenda: String(item.legenda ?? ""),
        slides: (item.slides as string[]) ?? [],
        stories: (item.stories as string[]) ?? [],
        status: String(item.status ?? "pendente"),
        agendarPara: (item.agendarPara as string | null) ?? null,
        publicadoEm: (item.publicadoEm as string | null) ?? null,
        permalink: (item.permalink as string | null) ?? null,
      });
      total += 1;
    }
    return NextResponse.json({ importados: total });
  }

  if (!Number.isFinite(id) || id <= 0) {
    return NextResponse.json({ error: "id invalido" }, { status: 400 });
  }

  if (acao === "publicado") {
    await marcarPublicado(id, {
      permalink: (body.permalink as string | null) ?? null,
      publicadoEm: (body.publicadoEm as string | null) ?? null,
    });
    return NextResponse.json({ ok: true });
  }

  if (acao === "erro") {
    await marcarErro(id, String(body.erro ?? "erro desconhecido"));
    return NextResponse.json({ ok: true });
  }

  if (acao === "agendar") {
    await agendarPost(id, (body.quando as string | null) ?? null);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "acao desconhecida" }, { status: 400 });
}
