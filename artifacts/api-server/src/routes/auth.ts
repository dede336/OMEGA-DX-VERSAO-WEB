import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db, usersTable } from "@workspace/db";
import { eq, or } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { requireAuth } from "../middlewares/requireAuth.js";
import { getActiveAccountBan } from "../lib/chatPolicy.js";

const router = Router();

function signToken(userId: number, username: string, isAdmin: boolean, role: string, sessionId: string) {
  const secret = process.env["SESSION_SECRET"]!;
  return jwt.sign({ userId, username, isAdmin, role, sessionId }, secret, { expiresIn: "24h" });
}

function isEmailFormat(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function readCountryCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const code = value.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || ["ZZ", "EU", "UN", "XA", "XB"].includes(code)) return null;
  return new Intl.DisplayNames(["en"], { type: "region", fallback: "none" }).of(code) ? code : null;
}

// POST /auth/register
router.post("/register", async (req, res) => {
  const { username, password, email, countryCode } = req.body as { username?: string; password?: string; email?: string; countryCode?: unknown };
  if (!username || !password) {
    res.status(400).json({ error: "username e password são obrigatórios" });
    return;
  }
  if (username.length < 3 || username.length > 20) {
    res.status(400).json({ error: "Username deve ter entre 3 e 20 caracteres" });
    return;
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    res.status(400).json({ error: "Username só pode conter letras, números e _" });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: "Senha deve ter ao menos 6 caracteres" });
    return;
  }
  const normalizedCountry = readCountryCode(countryCode);
  if (!normalizedCountry) {
    res.status(400).json({ error: "Selecione seu país para criar a conta" });
    return;
  }
  const EXEMPT_USERNAMES = ["dede336"];
  const isExempt = EXEMPT_USERNAMES.includes(username.toLowerCase());

  const normalizedEmail = email?.trim().toLowerCase() || null;
  if (!normalizedEmail && !isExempt) {
    res.status(400).json({ error: "E-mail é obrigatório para criar uma conta" });
    return;
  }
  if (normalizedEmail) {
    if (!isEmailFormat(normalizedEmail)) {
      res.status(400).json({ error: "E-mail inválido" });
      return;
    }
    const existingEmail = await db.select().from(usersTable).where(eq(usersTable.email, normalizedEmail)).limit(1);
    if (existingEmail.length > 0) {
      res.status(409).json({ error: "E-mail já está em uso" });
      return;
    }
  }
  const existing = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "Username já está em uso" });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const isAdminAccount = username === "dede336";
  const [user] = await db
    .insert(usersTable)
    .values({ username, email: normalizedEmail, countryCode: normalizedCountry, passwordHash, role: "user", isAdmin: isAdminAccount })
    .returning();
  const sessionId = randomUUID();
  await db.update(usersTable).set({ activeSessionId: sessionId, updatedAt: new Date() }).where(eq(usersTable.id, user.id));
  const token = signToken(user.id, user.username, user.isAdmin, user.role, sessionId);
  res.status(201).json({ token, user: { id: user.id, username: user.username, email: user.email, countryCode: user.countryCode, isAdmin: user.isAdmin, role: user.role, createdAt: user.createdAt } });
});

// POST /auth/login
router.post("/login", async (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (!username || !password) {
    res.status(400).json({ error: "usuário/e-mail e senha são obrigatórios" });
    return;
  }
  const isEmail = isEmailFormat(username.trim());
  const lookup = isEmail
    ? eq(usersTable.email, username.trim().toLowerCase())
    : eq(usersTable.username, username.trim());
  const [user] = await db.select().from(usersTable).where(lookup).limit(1);
  if (!user) {
    res.status(401).json({ error: "Usuário ou senha inválidos" });
    return;
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Usuário ou senha inválidos" });
    return;
  }
  const ban = await getActiveAccountBan(user.id);
  if (ban) {
    res.status(403).json({
      code: "ACCOUNT_BANNED",
      error: `Sua conta está temporariamente suspensa. Motivo: ${ban.reason}. Liberação prevista para ${ban.expiresAt.toLocaleString("pt-BR")}.`,
      title: "Uma pausa para proteger o Mundo Digital",
      message: `Sua conta está temporariamente suspensa para preservar um espaço respeitoso e seguro para todos. Motivo: ${ban.reason}`,
      expiresAt: ban.expiresAt.toISOString(),
    });
    return;
  }
  const sessionId = randomUUID();
  await db.update(usersTable).set({ activeSessionId: sessionId, updatedAt: new Date() }).where(eq(usersTable.id, user.id));
  const token = signToken(user.id, user.username, user.isAdmin, user.role, sessionId);
  res.json({ token, user: { id: user.id, username: user.username, email: user.email, countryCode: user.countryCode, isAdmin: user.isAdmin, role: user.role, createdAt: user.createdAt } });
});

// POST /auth/change-password
router.post("/change-password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body as {
    currentPassword?: string;
    newPassword?: string;
  };

  if (typeof currentPassword !== "string" || typeof newPassword !== "string" || !currentPassword || !newPassword) {
    res.status(400).json({ error: "Informe a senha atual e a nova senha" });
    return;
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: "A nova senha deve ter ao menos 6 caracteres" });
    return;
  }
  if (currentPassword === newPassword) {
    res.status(400).json({ error: "A nova senha deve ser diferente da senha atual" });
    return;
  }

  const [user] = await db
    .select({ id: usersTable.id, passwordHash: usersTable.passwordHash })
    .from(usersTable)
    .where(eq(usersTable.id, req.auth!.userId))
    .limit(1);

  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    res.status(400).json({ error: "A senha atual está incorreta" });
    return;
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  const newSessionId = randomUUID();
  await db
    .update(usersTable)
    .set({ passwordHash, activeSessionId: newSessionId, updatedAt: new Date() })
    .where(eq(usersTable.id, user.id));

  const [updatedUser] = await db.select().from(usersTable).where(eq(usersTable.id, user.id)).limit(1);
  const token = signToken(updatedUser.id, updatedUser.username, updatedUser.isAdmin, updatedUser.role, newSessionId);
  res.json({
    message: "Senha alterada com sucesso",
    token,
    user: { id: updatedUser.id, username: updatedUser.username, email: updatedUser.email, countryCode: updatedUser.countryCode, isAdmin: updatedUser.isAdmin, role: updatedUser.role, createdAt: updatedUser.createdAt },
  });
});

// POST /auth/logout — invalidates the current server-side session immediately
router.post("/logout", requireAuth, async (req, res) => {
  await db.update(usersTable)
    .set({ activeSessionId: null, updatedAt: new Date() })
    .where(eq(usersTable.id, req.auth!.userId));
  res.json({ success: true });
});

// GET /auth/me
router.get("/me", requireAuth, async (req, res) => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.auth!.userId)).limit(1);
  if (!user) {
    res.status(401).json({ error: "Usuário não encontrado" });
    return;
  }
  res.json({ id: user.id, username: user.username, email: user.email, countryCode: user.countryCode, isAdmin: user.isAdmin, role: user.role, createdAt: user.createdAt });
});

router.patch("/country", requireAuth, async (req, res) => {
  const countryCode = readCountryCode(req.body?.countryCode);
  if (!countryCode) {
    res.status(400).json({ error: "Selecione um país válido" });
    return;
  }
  await db.update(usersTable).set({ countryCode, updatedAt: new Date() })
    .where(eq(usersTable.id, req.auth!.userId));
  res.json({ countryCode });
});

export default router;
