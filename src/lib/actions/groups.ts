"use server";

import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { groupMembers, groups, MAX_GROUPS, secretSanta, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { drawSecretSanta } from "@/lib/secretSanta";
import { groupIdsOf, pruneOrphanReservations } from "@/lib/access";
import { makeCode } from "@/lib/inviteCode";
import { APPEARANCE_COOKIE, APPEARANCE_MAX_AGE, isValidAppearance, parseAppearance } from "@/lib/appearance";
import type { FormState } from "./auth";

/** Com menos de 3 pessoas o sorteio não tem segredo (com 2, cada um sabe quem tirou o outro). */
const MIN_DRAW = 3;

const LIMIT_ERROR = `Você já participa de ${MAX_GROUPS} grupos. Saia de um para entrar em outro.`;

async function uniqueCode(name: string) {
  for (let i = 0; i < 20; i++) {
    // após várias colisões com as letras do nome, passa a sortear as letras
    const code = makeCode(name, i >= 10);
    const [hit] = await db.select({ id: groups.id }).from(groups).where(eq(groups.inviteCode, code)).limit(1);
    if (!hit) return code;
  }
  throw new Error("Não foi possível gerar um código de convite.");
}

async function requireOwner(groupId: string) {
  const user = await requireUser();
  const [group] = await db.select().from(groups).where(eq(groups.id, groupId)).limit(1);
  if (!group || group.ownerId !== user.id) throw new Error("Apenas o criador do grupo pode fazer isso.");
  return { user, group };
}

export async function createGroup(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim().slice(0, 60);
  if (name.length < 2) return { error: "Dê um nome ao grupo." };
  if ((await groupIdsOf(user.id)).length >= MAX_GROUPS) return { error: LIMIT_ERROR };

  const id = crypto.randomUUID();
  await db.batch([
    db.insert(groups).values({ id, name, inviteCode: await uniqueCode(name), ownerId: user.id }),
    db.insert(groupMembers).values({ groupId: id, userId: user.id }),
  ]);
  revalidatePath("/groups");
  redirect(`/groups/${id}`);
}

export async function joinGroup(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  if (!code) return { error: "Informe o código de convite." };

  const mine = await groupIdsOf(user.id);
  if (mine.length >= MAX_GROUPS) return { error: LIMIT_ERROR };

  const [group] = await db.select().from(groups).where(eq(groups.inviteCode, code)).limit(1);
  if (!group) return { error: "Código inválido ou expirado." };
  if (mine.includes(group.id)) redirect(`/groups/${group.id}`);

  await db.batch([
    db.insert(groupMembers).values({ groupId: group.id, userId: user.id }),
    db.delete(secretSanta).where(eq(secretSanta.groupId, group.id)), // novo membro: o sorteio precisa ser refeito
  ]);
  revalidatePath("/groups");
  redirect(`/groups/${group.id}`);
}

export async function regenerateCode(groupId: string) {
  const { group } = await requireOwner(groupId);
  await db.update(groups).set({ inviteCode: await uniqueCode(group.name) }).where(eq(groups.id, groupId));
  revalidatePath(`/groups/${groupId}`);
}

export async function removeMember(groupId: string, userId: string) {
  const { user } = await requireOwner(groupId);
  if (userId === user.id) throw new Error("O criador não pode se remover; delete o grupo.");
  await db.batch([
    db.delete(groupMembers).where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId))),
    db.delete(secretSanta).where(eq(secretSanta.groupId, groupId)), // sorteio deixa de valer
    pruneOrphanReservations(), // reservas sem grupo em comum deixam de valer
  ]);
  revalidatePath(`/groups`, "layout");
}

export async function deleteGroup(groupId: string) {
  await requireOwner(groupId);
  await db.batch([
    db.delete(secretSanta).where(eq(secretSanta.groupId, groupId)),
    db.delete(groupMembers).where(eq(groupMembers.groupId, groupId)),
    db.delete(groups).where(eq(groups.id, groupId)),
    pruneOrphanReservations(),
  ]);
  revalidatePath("/groups");
  redirect("/groups");
}

export async function leaveGroup(groupId: string) {
  const user = await requireUser();
  const [group] = await db.select().from(groups).where(eq(groups.id, groupId)).limit(1);
  if (!group) redirect("/groups");
  if (group.ownerId === user.id) throw new Error("O criador não pode sair; delete o grupo.");
  // quem não é membro não pode apagar o sorteio do grupo
  if (!(await groupIdsOf(user.id)).includes(groupId)) redirect("/groups");
  await db.batch([
    db.delete(groupMembers).where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, user.id))),
    db.delete(secretSanta).where(eq(secretSanta.groupId, groupId)), // sorteio deixa de valer
    pruneOrphanReservations(),
  ]);
  revalidatePath("/groups", "layout");
  redirect("/groups");
}

export async function drawSecretSantaAction(groupId: string, _: FormState): Promise<FormState & { ok?: string }> {
  const { group } = await requireOwner(groupId);

  const members = await db
    .select({ id: groupMembers.userId })
    .from(groupMembers)
    .where(eq(groupMembers.groupId, group.id));
  if (members.length < MIN_DRAW) return { error: `O sorteio precisa de pelo menos ${MIN_DRAW} pessoas.` };

  const pairs = drawSecretSanta(members);
  await db.batch([
    db.delete(secretSanta).where(eq(secretSanta.groupId, group.id)),
    ...pairs.map((p) =>
      db.insert(secretSanta).values({ groupId: group.id, giverId: p.giver.id, receiverId: p.receiver.id }),
    ),
  ]);
  revalidatePath(`/groups/${group.id}`);
  return { ok: "Sorteio realizado! Cada membro já pode ver quem tirou." };
}

export async function endSecretSantaAction(groupId: string, _: FormState): Promise<FormState & { ok?: string }> {
  await requireOwner(groupId);
  await db.delete(secretSanta).where(eq(secretSanta.groupId, groupId));
  revalidatePath(`/groups/${groupId}`);
  return { ok: "Sorteio encerrado." };
}

/**
 * Aparência do card do grupo só para quem escolheu, guardada num cookie do aparelho.
 * `value` null volta à cor padrão. O cookie não é segredo (sem httpOnly), mas é validado ao ler e ao gravar.
 */
export async function setGroupAppearance(groupId: string, value: string | null) {
  const user = await requireUser();
  const mine = new Set(await groupIdsOf(user.id));
  if (!mine.has(groupId)) throw new Error("Você não participa deste grupo.");
  if (value !== null && !isValidAppearance(value)) throw new Error("Aparência inválida.");

  const jar = await cookies();
  const map = parseAppearance(jar.get(APPEARANCE_COOKIE)?.value);
  // grupos de que a pessoa já saiu não precisam continuar no cookie
  for (const id of Object.keys(map)) if (!mine.has(id)) delete map[id];
  if (value === null) delete map[groupId];
  else map[groupId] = value;

  jar.set(APPEARANCE_COOKIE, JSON.stringify(map), {
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: APPEARANCE_MAX_AGE,
  });
  revalidatePath("/groups");
}
