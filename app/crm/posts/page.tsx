import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CrmShell } from "@/components/CrmShell";
import { PostFicha } from "@/components/PostFicha";
import { formatTimestamp, isAuthenticated } from "@/lib/crm";
import { listarFila } from "@/lib/ig-fila";

export const metadata: Metadata = {
  title: "Posts do Instagram",
  robots: { index: false, follow: false, nocache: true },
};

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
              <PostFicha key={post.id} post={post} />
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
              <PostFicha key={post.id} post={post} />
            ))}
          </ul>
        </section>
      ) : null}
    </CrmShell>
  );
}
