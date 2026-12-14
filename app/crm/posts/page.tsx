import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CrmShell } from "@/components/CrmShell";
import { Drawer } from "@/components/Drawer";
import { formatTimestamp, isAuthenticated } from "@/lib/crm";
import { listarFila, type PostIg } from "@/lib/ig-fila";
import {
  excluirPost,
  pausarPost,
  publicarAgora,
  retomarPost,
  salvarAgenda,
} from "./actions";

export const metadata: Metadata = {
  title: "Posts do Instagram",
  robots: { index: false, follow: false, nocache: true },
};

/** ISO (UTC) → valor do input datetime-local, no fuso de Brasília. */
function paraCampoLocal(iso: string | null): string {
  if (!iso) return "";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "";
  return new Date(data.getTime() - 3 * 3600 * 1000).toISOString().slice(0, 16);
}

export default async function PostsPage() {
  if (!(await isAuthenticated())) redirect("/crm");

  const { programados, publicados } = await listarFila();
  const pendentes = programados.filter((post) => post.status === "pendente").length;
  const proximo = programados.find((post) => post.status === "pendente" && post.agendarPara);

  return (
    <CrmShell
      title="Posts do Instagram"
      subtitle="A fila do @modulointeriores. O robô publica um item por rodada, seg a sex às 11h e às 18h, sempre o mais antigo que já passou da hora."
    >
      <div className="crm-stats">
        <div className="crm-stat">
          <span>programados</span>
          <strong>{pendentes}</strong>
        </div>
        <div className="crm-stat">
          <span>pausados</span>
          <strong>{programados.length - pendentes}</strong>
        </div>
        <div className="crm-stat">
          <span>próximo</span>
          <strong>{proximo ? formatTimestamp(proximo.agendarPara) : "—"}</strong>
        </div>
      </div>

      <section className="crm-panel" aria-labelledby="fila-title">
        <div className="crm-list-head">
          <h2 id="fila-title">Fila</h2>
          <span className="crm-list-count">
            {programados.length} {programados.length === 1 ? "post" : "posts"}
          </span>
        </div>

        {programados.length === 0 ? (
          <div className="crm-empty">
            <h2>Nada na fila</h2>
            <p>Quando houver post novo, ele aparece aqui para você datar, pausar ou adiantar.</p>
          </div>
        ) : (
          <ul className="crm-clients">
            {programados.map((post) => (
              <PostRow key={post.id} post={post} />
            ))}
          </ul>
        )}
      </section>

      {publicados.length > 0 ? (
        <section className="crm-panel" aria-labelledby="publicados-title">
          <div className="crm-list-head">
            <h2 id="publicados-title">Últimos publicados</h2>
            <span className="crm-list-count">{publicados.length}</span>
          </div>
          <ul className="crm-clients">
            {publicados.map((post) => (
              <li key={post.id} className="crm-client">
                <div className="crm-post">
                  {post.slides[0] ? (
                    <img className="crm-post-thumb" src={post.slides[0]} alt="" loading="lazy" />
                  ) : (
                    <span className="crm-post-thumb" aria-hidden="true" />
                  )}
                  <div>
                    <div className="crm-client-head">
                      <h3>{post.titulo}</h3>
                      <span className="crm-muted">{formatTimestamp(post.publicadoEm)}</span>
                    </div>
                    <p className="crm-muted crm-post-meta">
                      {post.tipo === "carrossel" ? `Carrossel · ${post.slides.length} imagens` : "Post único"}
                      {post.permalink ? (
                        <>
                          {" · "}
                          <a href={post.permalink} target="_blank" rel="noopener noreferrer">
                            ver no Instagram
                          </a>
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </CrmShell>
  );
}

function PostRow({ post }: { post: PostIg }) {
  const pausado = post.status === "pausado";
  const quando = post.agendarPara
    ? formatTimestamp(post.agendarPara)
    : "sem data — sai no próximo horário livre";

  return (
    <li className="crm-client">
      <div className="crm-post">
        {post.slides[0] ? (
          <img className="crm-post-thumb" src={post.slides[0]} alt="" loading="lazy" />
        ) : (
          <span className="crm-post-thumb" aria-hidden="true" />
        )}

        <div>
          <div className="crm-client-head">
            <h3>{post.titulo}</h3>
            <span className="crm-badge" data-status={pausado ? "pausado" : "programado"}>
              {pausado ? "Pausado" : "Programado"}
            </span>
          </div>

          <p className="crm-muted crm-post-meta">
            {post.tipo === "carrossel" ? `Carrossel · ${post.slides.length} imagens` : "Post único"}
            {" · "}
            {quando}
          </p>

          {post.erro ? (
            <p className="crm-alert" role="alert">
              Última tentativa falhou: {post.erro}
            </p>
          ) : null}

          <div className="crm-client-actions">
            <Drawer
              trigger="link"
              triggerLabel="Programar"
              title={`Programar: ${post.titulo}`}
              formId={`form-agenda-${post.id}`}
              submitLabel="Salvar data"
            >
              <form id={`form-agenda-${post.id}`} action={salvarAgenda} className="crm-form">
                <input type="hidden" name="id" value={post.id} />
                <div className="field-group">
                  <label htmlFor={`quando-${post.id}`}>Dia e hora (Brasília)</label>
                  <input
                    id={`quando-${post.id}`}
                    name="quando"
                    type="datetime-local"
                    defaultValue={paraCampoLocal(post.agendarPara)}
                  />
                  <p className="crm-hint">
                    O robô publica assim que a hora passar, na rodada das 11h ou das 18h.
                  </p>
                </div>
              </form>
            </Drawer>

            <form action={publicarAgora}>
              <input type="hidden" name="id" value={post.id} />
              <button className="crm-sheet-trigger" type="submit">
                Publicar agora
              </button>
            </form>

            <form action={pausado ? retomarPost : pausarPost}>
              <input type="hidden" name="id" value={post.id} />
              <button className="crm-sheet-trigger" type="submit">
                {pausado ? "Retomar" : "Pausar"}
              </button>
            </form>

            <form action={excluirPost}>
              <input type="hidden" name="id" value={post.id} />
              <button className="crm-sheet-trigger crm-post-remove" type="submit">
                Excluir
              </button>
            </form>
          </div>
        </div>
      </div>
    </li>
  );
}
