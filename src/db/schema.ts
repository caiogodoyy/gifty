import { sqliteTable, text, integer, primaryKey } from "drizzle-orm/sqlite-core";

const now = () => new Date();

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  shirtSize: text("shirt_size"),
  pantsSize: text("pants_size"),
  shoeSize: text("shoe_size"),
  notes: text("notes"),
  birthDate: text("birth_date"), // opcional, "AAAA-MM-DD"
  avatarEmoji: text("avatar_emoji"), // emoji escolhido; null = inicial do nome
  sessionVersion: integer("session_version").notNull().default(0), // sobe ao trocar senha/e-mail: invalida os JWTs emitidos antes
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(now),
});

export const groups = sqliteTable("groups", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  inviteCode: text("invite_code").notNull().unique(),
  ownerId: text("owner_id").notNull().references(() => users.id),
  appearance: text("appearance"), // card escolhido pelo criador: "cor:<id>" ou "capa:<id>"; null = padrão
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(now),
});

export const groupMembers = sqliteTable(
  "group_members",
  {
    groupId: text("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    joinedAt: integer("joined_at", { mode: "timestamp" }).notNull().$defaultFn(now),
  },
  (t) => ({ pk: primaryKey({ columns: [t.groupId, t.userId] }) }),
);

export const items = sqliteTable("items", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  url: text("url"),
  imageUrl: text("image_url"), // URL externa ou data URL (upload redimensionado no cliente)
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(now),
  priceCents: integer("price_cents"), // valor estimado, opcional, em centavos
});

// Uma reserva por item (itemId é PK). Nunca consultada nas telas do dono do item.
export const reservations = sqliteTable("reservations", {
  itemId: text("item_id").primaryKey().references(() => items.id, { onDelete: "cascade" }),
  reservedBy: text("reserved_by").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(now),
});

export const MAX_GROUPS = 3;

// Sorteio de amigo secreto: um par (quem presenteia -> quem recebe) por membro.
// Telas só consultam a linha do próprio usuário (giverId = usuário logado).
export const secretSanta = sqliteTable(
  "secret_santa",
  {
    groupId: text("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
    giverId: text("giver_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    receiverId: text("receiver_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(now),
  },
  (t) => ({ pk: primaryKey({ columns: [t.groupId, t.giverId] }) }),
);

// Tokens de redefinição de senha. Guarda só o SHA-256 do token enviado por e-mail; uso único e expiram.
export const passwordResets = sqliteTable("password_resets", {
  tokenHash: text("token_hash").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
});

// Troca de e-mail pendente de confirmação. Guarda só o SHA-256 do token enviado ao NOVO e-mail; uso único e expira.
export const emailChanges = sqliteTable("email_changes", {
  tokenHash: text("token_hash").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  newEmail: text("new_email").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
});

// Tentativas de login que falharam, por chave (e-mail ou IP), dentro de uma janela de tempo.
export const loginAttempts = sqliteTable("login_attempts", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: integer("reset_at", { mode: "timestamp" }).notNull(),
});
