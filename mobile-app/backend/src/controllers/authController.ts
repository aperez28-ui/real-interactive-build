import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { query } from "../db.js";

export function signUp(req: Request, res: Response) {
  const { email, password, name } = req.body as {
    email?: string;
    password?: string;
    name?: string;
  };

  if (!email || !password || !name) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  (async () => {
    const existing = await query<{ id: string }>("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ error: "User already exists" });
    }

    const id = randomUUID();
    const passwordHash = await bcrypt.hash(password, 10);
    await query(
      "INSERT INTO users (id, email, name, password_hash) VALUES ($1, $2, $3, $4)",
      [id, email, name, passwordHash]
    );

    const token = jwt.sign({ sub: id, email }, process.env.JWT_SECRET || "dev-secret", {
      expiresIn: "7d",
    });

    return res.json({ token, user: { id, email, name } });
  })().catch(() => res.status(500).json({ error: "Sign up failed" }));
}

export function login(req: Request, res: Response) {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    return res.status(400).json({ error: "Missing credentials" });
  }

  (async () => {
    const rows = await query<{ id: string; email: string; name: string; password_hash: string }>(
      "SELECT id, email, name, password_hash FROM users WHERE email = $1",
      [email]
    );
    const user = rows[0];
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ sub: user.id, email }, process.env.JWT_SECRET || "dev-secret", {
      expiresIn: "7d",
    });

    return res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  })().catch(() => res.status(500).json({ error: "Login failed" }));
}
