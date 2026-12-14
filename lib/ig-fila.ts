import { getDb } from "@/lib/db";

/**
 * Fila do Instagram (@modulointeriores): o que ainda vai ao ar, o que já foi e
 * o que está pausado. O cron do servidor publica UM item por rodada: o pendente
 * mais antigo cuja hora já chegou. O CRM só mexe no banco.
 */
let pronto: Promise<void> | undefined;

export type StatusPost = "pendente" | "pausado" | "publicado" | "arquivado";

export type PostIg = {
  id: number;
  slug: string;
  titulo: string;
  tipo: string;
  legenda: string;
  slides: string[];
  stories: string[];
  status: StatusPost;
  agendarPara: string | null;
  publicadoEm: string | null;
  permalink: string | null;
  erro: string | null;
  criadoEm: string;
};

export async function ensureIgFila(): Promise<void> {
  if (!pronto) {
    pronto = (async () => {
      await getDb().execute(`CREATE TABLE IF NOT EXISTS ig_fila (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE,
        titulo TEXT NOT NULL,
        tipo TEXT NOT NULL DEFAULT 'carrossel',
        legenda TEXT NOT NULL DEFAULT '',
        slides TEXT NOT NULL DEFAULT '[]',
        stories TEXT NOT NULL DEFAULT '[]',
        status TEXT NOT NULL DEFAULT 'pendente',
        agendar_para TEXT,
        publicado_em TEXT,
        permalink TEXT,
        erro TEXT,
        nota TEXT,
        criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      )`);
    })();
  }
  await pronto;
}

function lerLista(valor: unknown): string[] {
  if (typeof valor !== "string" || !valor) return [];
  try {
    const dado = JSON.parse(valor);
    return Array.isArray(dado) ? dado.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function mapear(linha: Record<string, unknown>): PostIg {
  return {
    id: Number(linha.id),
    slug: String(linha.slug ?? ""),
    titulo: String(linha.titulo ?? ""),
    tipo: String(linha.tipo ?? "carrossel"),
    legenda: String(linha.legenda ?? ""),
    slides: lerLista(linha.slides),
    stories: lerLista(linha.stories),
    status: (String(linha.status ?? "pendente") as StatusPost),
    agendarPara: (linha.agendar_para as string | null) ?? null,
    publicadoEm: (linha.publicado_em as string | null) ?? null,
    permalink: (linha.permalink as string | null) ?? null,
    erro: (linha.erro as string | null) ?? null,
    criadoEm: String(linha.criado_em ?? ""),
  };
}

export async function listarFila(): Promise<{ programados: PostIg[]; publicados: PostIg[] }> {
  await ensureIgFila();
  const db = getDb();
  const abertos = await db.execute(
    `SELECT * FROM ig_fila WHERE status IN ('pendente', 'pausado')
      ORDER BY (agendar_para IS NULL), agendar_para ASC, id ASC`,
  );
  const fechados = await db.execute(
    `SELECT * FROM ig_fila WHERE status IN ('publicado', 'arquivado')
      ORDER BY publicado_em DESC, id DESC LIMIT 12`,
  );
  return {
    programados: abertos.rows.map((linha) => mapear(linha as Record<string, unknown>)),
    publicados: fechados.rows.map((linha) => mapear(linha as Record<string, unknown>)),
  };
}

/** O próximo item que o cron deve publicar: pendente e com a hora já vencida. */
export async function proximoDevido(): Promise<PostIg | null> {
  await ensureIgFila();
  const agora = new Date().toISOString();
  const res = await getDb().execute({
    sql: `SELECT * FROM ig_fila
           WHERE status = 'pendente' AND (agendar_para IS NULL OR agendar_para <= ?)
           ORDER BY COALESCE(agendar_para, criado_em) ASC, id ASC LIMIT 1`,
    args: [agora],
  });
  const linha = res.rows[0];
  return linha ? mapear(linha as Record<string, unknown>) : null;
}

export async function importarPost(item: {
  slug?: string | null;
  titulo: string;
  tipo?: string;
  legenda?: string;
  slides?: string[];
  stories?: string[];
  status?: string;
  agendarPara?: string | null;
  publicadoEm?: string | null;
  permalink?: string | null;
}): Promise<number> {
  await ensureIgFila();
  const res = await getDb().execute({
    sql: `INSERT INTO ig_fila (slug, titulo, tipo, legenda, slides, stories, status, agendar_para, publicado_em, permalink)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(slug) DO UPDATE SET
            titulo = excluded.titulo,
            agendar_para = COALESCE(excluded.agendar_para, ig_fila.agendar_para)`,
    args: [
      item.slug ?? null,
      item.titulo,
      item.tipo ?? "carrossel",
      item.legenda ?? "",
      JSON.stringify(item.slides ?? []),
      JSON.stringify(item.stories ?? []),
      item.status ?? "pendente",
      item.agendarPara ?? null,
      item.publicadoEm ?? null,
      item.permalink ?? null,
    ],
  });
  return Number(res.lastInsertRowid ?? 0);
}

export async function atualizarTexto(
  id: number,
  dados: { titulo: string; legenda: string },
): Promise<void> {
  await ensureIgFila();
  await getDb().execute({
    sql: "UPDATE ig_fila SET titulo = ?, legenda = ? WHERE id = ?",
    args: [dados.titulo.slice(0, 160), dados.legenda.slice(0, 2200), id],
  });
}

export async function agendarPost(id: number, quando: string | null): Promise<void> {
  await ensureIgFila();
  await getDb().execute({
    sql: "UPDATE ig_fila SET agendar_para = ?, erro = NULL WHERE id = ?",
    args: [quando, id],
  });
}

export async function definirStatus(id: number, status: StatusPost): Promise<void> {
  await ensureIgFila();
  await getDb().execute({
    sql: "UPDATE ig_fila SET status = ?, erro = NULL WHERE id = ?",
    args: [status, id],
  });
}

export async function removerPost(id: number): Promise<void> {
  await ensureIgFila();
  await getDb().execute({ sql: "DELETE FROM ig_fila WHERE id = ?", args: [id] });
}

export async function marcarPublicado(
  id: number,
  dados: { permalink?: string | null; publicadoEm?: string | null },
): Promise<void> {
  await ensureIgFila();
  await getDb().execute({
    sql: `UPDATE ig_fila
             SET status = 'publicado', permalink = ?, publicado_em = ?, erro = NULL
           WHERE id = ?`,
    args: [dados.permalink ?? null, dados.publicadoEm ?? new Date().toISOString(), id],
  });
}

export async function marcarErro(id: number, erro: string): Promise<void> {
  await ensureIgFila();
  await getDb().execute({
    sql: "UPDATE ig_fila SET erro = ? WHERE id = ?",
    args: [erro.slice(0, 600), id],
  });
}
