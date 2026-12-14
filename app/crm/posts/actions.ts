"use server";

import { revalidatePath } from "next/cache";
import { isAuthenticated } from "@/lib/crm";
import {
  agendarPost,
  atualizarTexto,
  definirStatus,
  removerPost,
} from "@/lib/ig-fila";

/** O campo datetime-local vem sem fuso: o CRM trabalha em horário de Brasília. */
function paraIso(valor: string): string | null {
  const limpo = valor.trim();
  if (!limpo) return null;
  const data = new Date(`${limpo}:00-03:00`);
  if (Number.isNaN(data.getTime())) return null;
  return data.toISOString();
}

async function exigirSessao() {
  if (!(await isAuthenticated())) throw new Error("Sem sessão.");
}

async function idDoCampo(formData: FormData): Promise<number | null> {
  const id = Number(formData.get("id"));
  return Number.isFinite(id) && id > 0 ? id : null;
}

export async function salvarTexto(formData: FormData): Promise<void> {
  await exigirSessao();
  const id = await idDoCampo(formData);
  if (!id) return;
  const titulo = String(formData.get("titulo") ?? "").trim();
  const legenda = String(formData.get("legenda") ?? "").trim();
  if (!titulo) return;
  await atualizarTexto(id, { titulo, legenda });
  revalidatePath("/crm/posts");
}

export async function salvarAgenda(formData: FormData): Promise<void> {
  await exigirSessao();
  const id = await idDoCampo(formData);
  if (!id) return;
  const quando = paraIso(String(formData.get("quando") ?? ""));
  await agendarPost(id, quando);
  await definirStatus(id, "pendente");
  revalidatePath("/crm/posts");
}

export async function publicarAgora(formData: FormData): Promise<void> {
  await exigirSessao();
  const id = await idDoCampo(formData);
  if (!id) return;
  await agendarPost(id, new Date().toISOString());
  await definirStatus(id, "pendente");
  revalidatePath("/crm/posts");
}

export async function pausarPost(formData: FormData): Promise<void> {
  await exigirSessao();
  const id = await idDoCampo(formData);
  if (!id) return;
  await definirStatus(id, "pausado");
  revalidatePath("/crm/posts");
}

export async function retomarPost(formData: FormData): Promise<void> {
  await exigirSessao();
  const id = await idDoCampo(formData);
  if (!id) return;
  await definirStatus(id, "pendente");
  revalidatePath("/crm/posts");
}

export async function excluirPost(formData: FormData): Promise<void> {
  await exigirSessao();
  const id = await idDoCampo(formData);
  if (!id) return;
  await removerPost(id);
  revalidatePath("/crm/posts");
}
