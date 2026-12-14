"use client";

import { useEffect, useState } from "react";
import {
  excluirPost,
  pausarPost,
  publicarAgora,
  retomarPost,
  salvarAgenda,
  salvarTexto,
} from "@/app/crm/posts/actions";
import type { PostIg } from "@/lib/ig-fila";

const dataHora = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

/** ISO → valor do input datetime-local em horário de Brasília. */
function paraCampo(iso: string | null): string {
  if (!iso) return "";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "";
  return new Date(data.getTime() - 3 * 3600 * 1000).toISOString().slice(0, 16);
}

function quando(iso: string | null): string {
  if (!iso) return "sem data — publica na próxima rodada";
  const data = new Date(iso);
  return Number.isNaN(data.getTime()) ? iso : dataHora.format(data);
}

const rotuloStatus: Record<string, string> = {
  pendente: "Programado",
  pausado: "Pausado",
  publicado: "Publicado",
  arquivado: "Arquivado",
};

export function PostFicha({ post }: { post: PostIg }) {
  const [aberto, setAberto] = useState(false);
  const [zoom, setZoom] = useState<string | null>(null);
  const publicado = post.status === "publicado" || post.status === "arquivado";
  const capa = post.slides[0] ?? post.stories[0] ?? null;

  useEffect(() => {
    if (!aberto) return;
    document.body.style.overflow = "hidden";
    const esc = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (zoom) setZoom(null);
      else setAberto(false);
    };
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [aberto, zoom]);

  return (
    <li className="crm-post">
      <button
        type="button"
        className="crm-post-trigger"
        onClick={() => setAberto(true)}
        aria-label={`Abrir detalhes de ${post.titulo}`}
      >
        {capa ? (
          <img className="crm-post-thumb" src={capa} alt="" loading="lazy" />
        ) : (
          <span className="crm-post-thumb" aria-hidden="true" />
        )}
        <span className="crm-post-info">
          <span className="crm-post-title">{post.titulo}</span>
          <span className="crm-post-meta">
            {post.tipo === "carrossel"
              ? `Carrossel · ${post.slides.length} imagens`
              : post.tipo === "story"
                ? "Story"
                : post.tipo}
            {" · "}
            {publicado ? quando(post.publicadoEm) : quando(post.agendarPara)}
          </span>
          {post.erro ? <span className="crm-post-erro">{post.erro}</span> : null}
        </span>
        <span className="crm-badge" data-status={post.status}>
          {rotuloStatus[post.status] ?? post.status}
        </span>
      </button>

      {aberto ? (
        <div className="crm-sheet">
          <div
            className="crm-sheet-backdrop"
            aria-hidden="true"
            onClick={() => setAberto(false)}
          />
          <div
            className="crm-sheet-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`Detalhes de ${post.titulo}`}
          >
            <span className="crm-sheet-handle" aria-hidden="true" />
            <header className="crm-sheet-head">
              <h2>Detalhes do post</h2>
              <button
                className="crm-sheet-close"
                type="button"
                onClick={() => setAberto(false)}
                aria-label="Fechar"
              >
                ×
              </button>
            </header>

            <div className="crm-sheet-body">
              <p className="crm-post-meta">
                {rotuloStatus[post.status] ?? post.status}
                {" · "}
                {publicado ? quando(post.publicadoEm) : quando(post.agendarPara)}
              </p>

              {post.permalink ? (
                <p className="crm-link">
                  <a href={post.permalink} target="_blank" rel="noopener noreferrer">
                    Ver no Instagram ↗
                  </a>
                </p>
              ) : null}

              <form id={`texto-${post.id}`} action={salvarTexto} className="crm-form">
                <input type="hidden" name="id" value={post.id} />
                <div className="field-group">
                  <label className="field-label" htmlFor={`titulo-${post.id}`}>
                    Título
                  </label>
                  <input
                    className="input"
                    id={`titulo-${post.id}`}
                    name="titulo"
                    defaultValue={post.titulo}
                    maxLength={160}
                    required
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor={`legenda-${post.id}`}>
                    Legenda
                  </label>
                  <textarea
                    className="textarea"
                    id={`legenda-${post.id}`}
                    name="legenda"
                    rows={12}
                    defaultValue={post.legenda}
                  />
                  <p className="crm-hint">
                    {post.legenda.length} caracteres. A legenda vai como está aqui.
                  </p>
                </div>
                <div className="crm-post-acoes">
                  <button type="submit" className="btn btn-dark btn-md">
                    Salvar texto
                  </button>
                </div>
              </form>

              <section className="crm-post-gallery" aria-label="Imagens do post">
                <h3>Imagens ({post.slides.length})</h3>
                <ul className="crm-post-slides">
                  {post.slides.map((url, indice) => (
                    <li key={url}>
                      <button
                        type="button"
                        className="crm-post-slide"
                        onClick={() => setZoom(url)}
                        aria-label={`Ampliar imagem ${indice + 1}`}
                      >
                        <img src={url} alt={`Imagem ${indice + 1}`} loading="lazy" />
                        <span aria-hidden="true">{indice + 1}</span>
                      </button>
                    </li>
                  ))}
                </ul>

                {post.stories.length > 0 ? (
                  <>
                    <h3>Story</h3>
                    <ul className="crm-post-slides">
                      {post.stories.map((url) => (
                        <li key={url}>
                          <button
                            type="button"
                            className="crm-post-slide crm-post-slide-story"
                            onClick={() => setZoom(url)}
                            aria-label="Ampliar story"
                          >
                            <img src={url} alt="Story" loading="lazy" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </section>

              {!publicado ? (
                <>
                  <form id={`agenda-${post.id}`} action={salvarAgenda} className="crm-form">
                    <input type="hidden" name="id" value={post.id} />
                    <div className="field-group">
                      <label className="field-label" htmlFor={`quando-${post.id}`}>
                        Publicar em (horário de Brasília)
                      </label>
                      <input
                        className="input"
                        id={`quando-${post.id}`}
                        name="quando"
                        type="datetime-local"
                        defaultValue={paraCampo(post.agendarPara)}
                      />
                      <p className="crm-hint">
                        O cron roda de segunda a sexta, 11h e 18h. Se a data já passou, sai na
                        próxima rodada.
                      </p>
                    </div>
                    <div className="crm-post-acoes">
                      <button type="submit" className="btn btn-outline btn-md">
                        Salvar data
                      </button>
                    </div>
                  </form>

                  <div className="crm-post-acoes">
                    <form action={publicarAgora}>
                      <input type="hidden" name="id" value={post.id} />
                      <button type="submit" className="btn btn-outline btn-md">
                        Publicar agora
                      </button>
                    </form>
                    <form action={post.status === "pausado" ? retomarPost : pausarPost}>
                      <input type="hidden" name="id" value={post.id} />
                      <button type="submit" className="btn btn-outline btn-md">
                        {post.status === "pausado" ? "Retomar" : "Pausar"}
                      </button>
                    </form>
                    <form action={excluirPost}>
                      <input type="hidden" name="id" value={post.id} />
                      <button type="submit" className="btn btn-outline btn-md crm-post-remove">
                        Excluir
                      </button>
                    </form>
                  </div>
                </>
              ) : null}
            </div>

            <footer className="crm-sheet-foot">
              <button
                className="btn btn-outline btn-md"
                type="button"
                onClick={() => setAberto(false)}
              >
                Fechar
              </button>
            </footer>
          </div>
        </div>
      ) : null}

      {zoom ? (
        <div className="crm-post-zoom" role="dialog" aria-modal="true" aria-label="Imagem ampliada">
          <button
            type="button"
            className="crm-post-zoom-backdrop"
            onClick={() => setZoom(null)}
            aria-label="Fechar imagem"
          />
          <img src={zoom} alt="Imagem ampliada" />
          <button
            type="button"
            className="crm-post-zoom-close"
            onClick={() => setZoom(null)}
            aria-label="Fechar imagem"
          >
            ×
          </button>
        </div>
      ) : null}
    </li>
  );
}
